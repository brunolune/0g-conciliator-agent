// Re-export types from the agent package for SDK consumers
// These are duplicated here so the SDK can be published independently

export interface Proposal {
  id: string;
  author: `0x${string}`;
  title: string;
  description: string;
  category: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ConflictPoint {
  proposalIds: string[];
  dimension: string;
  description: string;
  severity: "low" | "medium" | "high";
}

export interface ErrorFlag {
  proposalId: string;
  field: string;
  issue: string;
  suggestion: string;
}

export interface CompromiseSolution {
  title: string;
  description: string;
  reasoning: string;
  incorporated: Array<{
    proposalId: string;
    whatWasKept: string;
  }>;
  conflicts: ConflictPoint[];
  errors: ErrorFlag[];
  tradeoffs: string[];
}

export interface AnalysisResult {
  conflicts: ConflictPoint[];
  errors: ErrorFlag[];
  themes: string[];
}

export interface ConciliationResult {
  analysis: AnalysisResult;
  compromise: CompromiseSolution;
  storageRoot?: string;
}

export interface AgentConfig {
  zgRpcUrl: string;
  zgStorageEndpoint: string;
  zgServingEndpoint: string;
  privateKey: `0x${string}`;
  model?: string;
  maxProposals?: number;
  autoSubmit?: boolean;
}
