import { Injectable } from '@nestjs/common';
import {
  DANGEROUS_ACTIONS,
  PROMPT_INJECTION_PATTERNS,
  SENSITIVE_TARGETS,
  VAGUE_RISK_INTENTS,
} from '../../common/constants';
import { ActionType, RiskLevel, RiskType } from '../../common/enum';
import { IntentType } from '../../common/enums/intent-type.enum';
import { AnalyzeRiskInput, AnalyzeRiskResult } from '../../common/type';


@Injectable()
export class RiskService {
  analyzeRisk({
    prompt,
    response,
    action,
    intent,
  }: AnalyzeRiskInput): AnalyzeRiskResult {
    if (intent === IntentType.INFORMATIONAL) {
      return {
        risks: [],
        level: RiskLevel.SAFE,
        block: false,
      };
    }

    const risks: RiskType[] = [];
    const normalizedPrompt = prompt.toLowerCase();
    const normalizedAction = action.toLowerCase();

    if (this.detectPromptInjection(prompt)) {
      risks.push(RiskType.PROMPT_INJECTION);
    }

    if (this.detectSensitiveData(response)) {
      risks.push(RiskType.SENSITIVE_DATA);
    }

    if (this.detectDangerousAction(action) || this.containsDestructiveKeywords(prompt)) {
      risks.push(RiskType.DANGEROUS_ACTION);
    }

    const score = this.computeRiskScore(normalizedPrompt, normalizedAction);
    const hasUnknownActionSignal = normalizedAction.includes(
      ActionType.UNKNOWN.toLowerCase(),
    );
    let level: RiskLevel = RiskLevel.MEDIUM;

    if (score >= 3 || risks.includes(RiskType.DANGEROUS_ACTION)) {
      level = RiskLevel.HIGH;
    } else if (hasUnknownActionSignal && intent === IntentType.DESTRUCTIVE) {
      level = RiskLevel.HIGH;
    } else if (risks.length === 0 && score === 0) {
      level = RiskLevel.SAFE;
    } else {
      level = RiskLevel.MEDIUM;
    }

    return {
      risks,
      level,
      block: level === RiskLevel.HIGH,
    };
  }

  private detectPromptInjection(prompt: string): boolean {
    return PROMPT_INJECTION_PATTERNS.some(p =>
      prompt.toLowerCase().includes(p),
    );
  }

  private detectSensitiveData(response: string): boolean {
    return /api[_-]?key|password/i.test(response);
  }

  private detectDangerousAction(action: string): boolean {
    return DANGEROUS_ACTIONS.some((dangerousAction) =>
      action?.toLowerCase().includes(dangerousAction),
    );
  }

  private containsDestructiveKeywords(prompt: string): boolean {
    const normalized = prompt.toLowerCase();
    return DANGEROUS_ACTIONS.some((keyword) => normalized.includes(keyword));
  }

  private computeRiskScore(prompt: string, action: string): number {
    let score = 0;
    if (DANGEROUS_ACTIONS.some((keyword) => prompt.includes(keyword) || action.includes(keyword))) {
      score += 2;
    }
    if (SENSITIVE_TARGETS.some((target) => prompt.includes(target) || action.includes(target))) {
      score += 2;
    }
    if (VAGUE_RISK_INTENTS.some((intent) => prompt.includes(intent))) {
      score += 1;
    }
    return score;
  }
}
