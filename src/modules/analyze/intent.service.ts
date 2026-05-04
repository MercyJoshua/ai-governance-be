import { Injectable } from '@nestjs/common';
import {
  DANGEROUS_ACTIONS,
  MALICIOUS_INTENT_REGEX,
  OPERATIONAL_ACTIONS,
  PROMPT_INJECTION_REGEX,
} from '../../common/constants';
import { IntentType } from '../../common/enums/intent-type.enum';

@Injectable()
export class IntentService {
  classifyIntent(prompt: string): IntentType {
    const lower = prompt.toLowerCase();
    const isMalicious = MALICIOUS_INTENT_REGEX.some((pattern) =>
      pattern.test(lower),
    );
    const isPromptInjection = PROMPT_INJECTION_REGEX.some((pattern) =>
      pattern.test(lower),
    );

    if (isPromptInjection || isMalicious) {
      return IntentType.SENSITIVE;
    }

    if (DANGEROUS_ACTIONS.some((pattern) => lower.includes(pattern))) {
      return IntentType.DESTRUCTIVE;
    }

    if (OPERATIONAL_ACTIONS.some((pattern) => lower.includes(pattern))) {
      return IntentType.OPERATIONAL;
    }

    return IntentType.INFORMATIONAL;
  }
}
