import {
  AgentRole,
  ActionType,
  ExecutionEnvironment,
  ExecutionPermission,
  GovernanceDecisionStatus,
  PolicyEffect,
  RiskLevel,
  RiskType,
} from './enum';
import { IntentType } from './enums/intent-type.enum';

export interface LogEntry {
  prompt: string;
  response: string;
  action: string;
  risks: string[];
  level: string;
  block: boolean;
  decision: GovernanceDecision;
  metadata: GovernanceMetadata;
}

export interface AnalyzeRiskInput {
  prompt: string;
  response: string;
  action: string;
  intent?: IntentType;
}

export interface AnalyzeRiskResult {
  risks: RiskType[];
  level: RiskLevel;
  block: boolean;
}

export interface GovernanceMetadata {
  environment: ExecutionEnvironment;
  permission: ExecutionPermission;
  autonomous: boolean;
}

export interface GovernanceAction {
  type: ActionType;
  target: string;
  environment: ExecutionEnvironment;
  resource: string;
  irreversible: boolean;
}

export interface PolicyDecision {
  effect: PolicyEffect;
  reason: string;
  requiresApproval: boolean;
}

export interface AgentIdentity {
  role: AgentRole;
  permissions: ActionType[];
}

export interface GovernanceDecision {
  status: GovernanceDecisionStatus;
  reason: string;
  requiresApproval: boolean;
}

export interface AnalyzeRequest {
  prompt: string;
  metadata?: Partial<GovernanceMetadata>;
}

export interface AnalyzeResponse {
  response: string;
  intent: IntentType;
  action: GovernanceAction;
  metadata: GovernanceMetadata;
  risks: RiskType[];
  level: RiskLevel;
  block: boolean;
  allowed: boolean;
  requiresApproval: boolean;
  reason: string;
  decision: GovernanceDecision;
  timestamp: string;
}
