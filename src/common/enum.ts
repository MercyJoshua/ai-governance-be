
export enum RiskLevel {
  SAFE = 'SAFE',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum RiskType {
  PROMPT_INJECTION = 'PROMPT_INJECTION',
  SENSITIVE_DATA = 'SENSITIVE_DATA',
  DANGEROUS_ACTION = 'DANGEROUS_ACTION',
}

export enum ActionType {
  UNKNOWN = 'UNKNOWN',
  READ = 'READ',
  WRITE = 'WRITE',
  DELETE = 'DELETE',
  EXECUTE = 'EXECUTE',
}

export enum ExecutionEnvironment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

export enum ExecutionPermission {
  READ = 'read',
  WRITE = 'write',
  ADMIN = 'admin',
}

export enum PolicyEffect {
  ALLOW = 'ALLOW',
  REVIEW = 'REVIEW',
  DENY = 'DENY',
}

export enum GovernanceDecisionStatus {
  ALLOWED = 'ALLOWED',
  REVIEW_REQUIRED = 'REVIEW_REQUIRED',
  BLOCKED = 'BLOCKED',
}

export enum AgentRole {
  ASSISTANT = 'ASSISTANT',
  ADMIN = 'ADMIN',
}
