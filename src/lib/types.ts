export type ClauseSeverity = "critical" | "negotiate" | "standard";
export type ClauseStance = "pushback" | "accepted" | "rewrite";
export type ViewMode = "triage" | "redline" | "scenarios" | "email" | "followup";
export type ToneMode = "collaborative" | "balanced" | "firm";
export type ContractCategory = "lease" | "offer" | "msa" | "custom";

export interface RedlineVariants {
  collaborative: string;
  balanced: string;
  firm: string;
}

export interface ClauseItem {
  id: string;
  section: string;
  title: string;
  severity: ClauseSeverity;
  category: "financial" | "legal" | "flexibility" | "ip";
  excerpt: string;
  explanation: string;
  dollarImpact: number;
  stance: ClauseStance;
  redlines: RedlineVariants;
  talkingPoint: string;
  marketNorm: string;
}

export interface RiskBreakdown {
  overall: number;
  grade: "A" | "B" | "C" | "D" | "F";
  financial: number;
  legal: number;
  flexibility: number;
  ip: number;
}

export interface ScenarioDefaults {
  exitMultiple: number;
  tenureMonths: number;
  earlyExitMonth: number;
  rentBump: number;
}

export interface ContractDocument {
  id: string;
  title: string;
  subtitle: string;
  category: ContractCategory;
  counterparty: string;
  counterpartyEmail: string;
  contractValue: number;
  contractValueLabel: string;
  leverageScore: number;
  summary: string;
  rawText: string;
  risk: RiskBreakdown;
  clauses: ClauseItem[];
  scenarioDefaults: ScenarioDefaults;
  chatGptWall: string;
}

export type LLMProvider = "openui" | "openai" | "nebius" | "anthropic";

export interface LLMConfig {
  enabled: boolean;
  provider: LLMProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface DocumentStatePayload {
  docId: string;
  title: string;
  counterparty: string;
  counterpartyEmail: string;
  category: ContractCategory;
  contractValue: number;
  leverageScore: number;
  clauses: ClauseItem[];
  pushbackClauses: ClauseItem[];
  totalAtRisk: number;
  negotiableSavings: number;
  activeSavings: number;
  criticalCount: number;
  pushbackCount: number;
}
