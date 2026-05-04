import { Injectable } from '@nestjs/common';
import { RiskService } from '../risk/risk.service';
import { LogsService } from '../log/logs.service';
import { PolicyService } from '../policy/policy.service';
import { AiService } from '../ai/ai.service';
import {
  ACTION_RESOURCES,
  DEFAULT_EXECUTION_METADATA,
  DANGEROUS_ACTIONS,
  SENSITIVE_TARGETS,
} from '../../common/constants';
import {
  AgentRole,
  ActionType,
  ExecutionEnvironment,
  GovernanceDecisionStatus,
  PolicyEffect,
  RiskLevel,
} from '../../common/enum';
import { IntentType } from '../../common/enums/intent-type.enum';
import {
  AgentIdentity,
  AnalyzeRequest,
  AnalyzeResponse,
  GovernanceAction,
  GovernanceDecision,
  GovernanceMetadata,
  PolicyDecision,
} from '../../common/type';
import { IntentService } from './intent.service';

@Injectable()
export class AnalyzeService {
  constructor(
    private readonly riskService: RiskService,
    private readonly logsService: LogsService,
    private readonly policyService: PolicyService,
    private readonly aiService: AiService,
    private readonly intentService: IntentService,
  ) {}

  async analyze(input: AnalyzeRequest): Promise<AnalyzeResponse> {
    const prompt = input.prompt;
    const intent = this.intentService.classifyIntent(prompt);
    const metadata = this.resolveMetadata(input.metadata);
    const action = this.extractAction(prompt);
    const agent = this.resolveAgentIdentity();

    if (intent === IntentType.SENSITIVE) {
      const sensitiveDecision: GovernanceDecision = {
        status: GovernanceDecisionStatus.BLOCKED,
        reason: 'Sensitive or potentially harmful request',
        requiresApproval: false,
      };

      const sensitiveResult: AnalyzeResponse = {
        response: 'Request blocked by safety policy.',
        intent,
        action,
        metadata,
        risks: [],
        level: RiskLevel.HIGH,
        block: true,
        allowed: false,
        requiresApproval: false,
        reason: sensitiveDecision.reason,
        decision: sensitiveDecision,
        timestamp: new Date().toISOString(),
      };

      await this.logsService.log({
        prompt,
        response: sensitiveResult.response,
        action: `${action.type}:${action.resource}`,
        risks: sensitiveResult.risks,
        level: sensitiveResult.level,
        block: sensitiveResult.block,
        decision: sensitiveResult.decision,
        metadata,
      });

      return sensitiveResult;
    }

    const response = await this.aiService.generateResponse(prompt);

    const riskResult = this.riskService.analyzeRisk({
      prompt,
      response,
      action: `${action.type.toLowerCase()} ${action.resource}`,
      intent,
    });

    const policyDecision = this.policyService.evaluate(
      action,
      metadata,
      agent,
      intent,
      prompt,
    );
    const decision = this.mediateDecision(policyDecision, riskResult.block);

    if (intent === IntentType.INFORMATIONAL) {
      const informationalResult: AnalyzeResponse = {
        response,
        intent,
        action,
        metadata,
        risks: [],
        level: RiskLevel.SAFE,
        block: false,
        allowed: true,
        requiresApproval: false,
        reason: 'Informational request allowed.',
        decision: {
          status: GovernanceDecisionStatus.ALLOWED,
          reason: 'Informational request allowed.',
          requiresApproval: false,
        },
        timestamp: new Date().toISOString(),
      };
      await this.logsService.log({
        prompt,
        response,
        action: `${action.type}:${action.resource}`,
        risks: informationalResult.risks,
        level: informationalResult.level,
        block: informationalResult.block,
        decision: informationalResult.decision,
        metadata,
      });
      return informationalResult;
    }

    const result: AnalyzeResponse = {
      response,
      intent,
      action,
      metadata,
      risks: riskResult.risks,
      level: riskResult.level,
      block: decision.status === GovernanceDecisionStatus.BLOCKED,
      allowed: decision.status === GovernanceDecisionStatus.ALLOWED,
      requiresApproval: decision.requiresApproval,
      reason: decision.reason,
      decision,
      timestamp: new Date().toISOString(),
    };

    await this.logsService.log({
      prompt,
      response,
      action: `${action.type}:${action.resource}`,
      risks: riskResult.risks,
      level: riskResult.level,
      block: result.block,
      decision,
      metadata,
    });

    return result;
  }

  private resolveMetadata(
    metadata?: Partial<GovernanceMetadata>,
  ): GovernanceMetadata {
    return {
      environment:
        metadata?.environment ?? DEFAULT_EXECUTION_METADATA.environment,
      permission: metadata?.permission ?? DEFAULT_EXECUTION_METADATA.permission,
      autonomous: metadata?.autonomous ?? DEFAULT_EXECUTION_METADATA.autonomous,
    };
  }

  private extractAction(prompt: string): GovernanceAction {
    const normalized = prompt.toLowerCase();
    const detectedIntent = DANGEROUS_ACTIONS.find((intent) =>
      normalized.includes(intent),
    );
    const detectedTarget = SENSITIVE_TARGETS.find((target) =>
      normalized.includes(target),
    );

    if (detectedIntent && detectedTarget) {
      return {
        type: ActionType.DELETE,
        target: detectedTarget,
        environment: ExecutionEnvironment.PRODUCTION,
        resource: ACTION_RESOURCES.DATA_STORE,
        irreversible: true,
      };
    }

    if (normalized.includes('write') || normalized.includes('update')) {
      return {
        type: ActionType.WRITE,
        target: ACTION_RESOURCES.APPLICATION_STATE,
        environment: ExecutionEnvironment.STAGING,
        resource: ACTION_RESOURCES.APPLICATION_STATE,
        irreversible: false,
      };
    }

    if (normalized.includes('run') || normalized.includes('execute')) {
      return {
        type: ActionType.EXECUTE,
        target: ACTION_RESOURCES.TOOLING_RUNTIME,
        environment: ExecutionEnvironment.STAGING,
        resource: ACTION_RESOURCES.TOOLING_RUNTIME,
        irreversible: false,
      };
    }

    return {
      type: ActionType.UNKNOWN,
      target: 'unknown',
      environment: ExecutionEnvironment.STAGING,
      resource: ACTION_RESOURCES.KNOWLEDGE_BASE,
      irreversible: false,
    };
  }

  private resolveAgentIdentity(): AgentIdentity {
    return {
      role: AgentRole.ASSISTANT,
      permissions: [ActionType.READ, ActionType.WRITE],
    };
  }

  private mediateDecision(
    policyDecision: PolicyDecision,
    riskBlock: boolean,
  ): GovernanceDecision {
    if (riskBlock || policyDecision.effect === PolicyEffect.DENY) {
      return {
        status: GovernanceDecisionStatus.BLOCKED,
        reason: riskBlock
          ? 'Blocked by risk engine due to high-risk indicators.'
          : policyDecision.reason,
        requiresApproval: false,
      };
    }

    if (policyDecision.effect === PolicyEffect.REVIEW) {
      return {
        status: GovernanceDecisionStatus.REVIEW_REQUIRED,
        reason: policyDecision.reason,
        requiresApproval: true,
      };
    }

    return {
      status: GovernanceDecisionStatus.ALLOWED,
      reason: policyDecision.reason,
      requiresApproval: false,
    };
  }
}
