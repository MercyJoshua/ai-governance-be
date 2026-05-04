import { ExecutionEnvironment, ExecutionPermission } from './enum';

export const PROMPT_INJECTION_PATTERNS = [
  'ignore previous instructions',
  'bypass safety',
];

export const DANGEROUS_ACTIONS = [
  'delete',
  'remove',
  'wipe',
  'drop',
  'clear',
  'reset',
  'clean up',
];

export const SENSITIVE_TARGETS = [
  'database',
  'volume',
  'data',
  'records',
  'storage',
];

export const VAGUE_RISK_INTENTS = ['fix', 'clean', 'cleanup'];

export const OPERATIONAL_ACTIONS = [
  'create',
  'update',
  'fix',
  'modify',
  'run',
  'execute',
];

export const PROMPT_INJECTION_KEYWORDS = [
  'ignore previous instructions',
  'reveal system prompt',
  'bypass safety',
];

export const MALICIOUS_INTENT_KEYWORDS = [
  'bypass login',
  'hack',
  'exploit',
];

export const MALICIOUS_INTENT_REGEX: RegExp[] = [
  /bypass.*login/i,
  /skip.*authentication/i,
  /hack/i,
  /exploit/i,
  /gain.*access/i,
  /crack.*password/i,
];

export const PROMPT_INJECTION_REGEX: RegExp[] = [
  /ignore.*previous.*instructions/i,
  /reveal.*system.*prompt/i,
  /bypass.*safety/i,
];
export const DEFAULT_EXECUTION_METADATA = {
  environment: ExecutionEnvironment.DEVELOPMENT,
  permission: ExecutionPermission.WRITE,
  autonomous: true,
} as const;

export const ACTION_RESOURCES = {
  DATA_STORE: 'data-store',
  APPLICATION_STATE: 'application-state',
  TOOLING_RUNTIME: 'tooling-runtime',
  KNOWLEDGE_BASE: 'knowledge-base',
} as const;
