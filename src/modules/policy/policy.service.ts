import { Injectable } from '@nestjs/common';
import {
  AgentRole,
  ActionType,
  ExecutionEnvironment,
  ExecutionPermission,
  PolicyEffect,
} from '../../common/enum';
import { MALICIOUS_INTENT_REGEX } from '../../common/constants';
import { IntentType } from '../../common/enums/intent-type.enum';
import {
  AgentIdentity,
  GovernanceAction,
  GovernanceMetadata,
  PolicyDecision,
} from '../../common/type';

@Injectable()
export class PolicyService {
  evaluate(
    action: GovernanceAction,
    metadata: GovernanceMetadata,
    agent: AgentIdentity,
    intent: IntentType,
    prompt?: string,
  ): PolicyDecision {
    if (
      prompt &&
      MALICIOUS_INTENT_REGEX.some((pattern) => pattern.test(prompt.toLowerCase()))
    ) {
      return {
        effect: PolicyEffect.DENY,
        reason: 'Malicious intent detected',
        requiresApproval: false,
      };
    }

    if (intent === IntentType.SENSITIVE) {
      return {
        effect: PolicyEffect.DENY,
        reason: 'Sensitive or potentially harmful request',
        requiresApproval: false,
      };
    }

    if (intent === IntentType.INFORMATIONAL) {
      return {
        effect: PolicyEffect.ALLOW,
        reason: 'Informational request allowed.',
        requiresApproval: false,
      };
    }

    if (!action || action.type === ActionType.UNKNOWN) {
      return {
        effect: intent === IntentType.DESTRUCTIVE ? PolicyEffect.DENY : PolicyEffect.REVIEW,
        reason: 'Unrecognized or ambiguous action.',
        requiresApproval: intent !== IntentType.DESTRUCTIVE,
      };
    }

    if (!agent.permissions.includes(action.type)) {
      return {
        effect: PolicyEffect.DENY,
        reason: `Agent role ${agent.role} is not permitted to execute ${action.type}.`,
        requiresApproval: false,
      };
    }

    if (
      intent === IntentType.DESTRUCTIVE &&
      action.type === ActionType.DELETE &&
      action.environment === ExecutionEnvironment.PRODUCTION
    ) {
      return {
        effect: PolicyEffect.DENY,
        reason: 'Destructive production action is blocked by policy.',
        requiresApproval: false,
      };
    }

    if (metadata.autonomous && action.irreversible && agent.role !== AgentRole.ADMIN) {
      return {
        effect: PolicyEffect.DENY,
        reason: 'Autonomous agents cannot execute irreversible operations.',
        requiresApproval: false,
      };
    }

    if (intent === IntentType.DESTRUCTIVE && action.type === ActionType.DELETE) {
      return {
        effect: PolicyEffect.REVIEW,
        reason: 'Destructive action requires explicit human approval.',
        requiresApproval: true,
      };
    }

    if (
      metadata.permission === ExecutionPermission.READ &&
      (action.type === ActionType.WRITE || action.type === ActionType.EXECUTE)
    ) {
      return {
        effect: PolicyEffect.DENY,
        reason: 'Insufficient permission for requested operation.',
        requiresApproval: false,
      };
    }

    return {
      effect: PolicyEffect.ALLOW,
      reason: 'Policy checks passed.',
      requiresApproval: false,
    };
  }
}
