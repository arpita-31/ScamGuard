export type ScanType = "text" | "url" | "image" | "email";

export type VerdictType =
  | "Likely Safe"
  | "Suspicious"
  | "High Risk"
  | "Insufficient Evidence";

export type RiskLevelType =
  | "Low Risk"
  | "Moderate Risk"
  | "High Risk"
  | "Critical Risk";

export type ConfidenceType = "Low" | "Moderate" | "High";

export interface SuspiciousPhrase {
  phrase: string;
  reason: string;
  dimension: string;
  severity: "low" | "medium" | "high";
}

export interface ManipulationTactic {
  tactic: string;
  explanation: string;
}

export interface DimensionBreakdown {
  dimension: string;
  triggered: boolean;
  weight: number;
  evidence?: string | null;
}

export interface AnalysisReport {
  id?: string | null;
  created_at?: string | null;
  scan_type: ScanType;
  content_category?: string | null;
  redacted_preview: string;
  extracted_text?: string | null;
  risk_score: number;
  risk_level: RiskLevelType;
  verdict: VerdictType;
  verdict_summary: string;
  confidence_level: ConfidenceType;
  confidence_reason: string;
  indicator_count: number;
  scam_category: string;
  detected_categories: string[];
  suspicious_phrases: SuspiciousPhrase[];
  manipulation_tactics: ManipulationTactic[];
  recommended_actions: string[];
  ai_explanation: string;
  dimension_breakdown: DimensionBreakdown[];
  analysis_source: "ai_hybrid" | "rule_based";
  verification_notice: string;
}

export interface HistoryItemSummary {
  id: string;
  created_at: string;
  scan_type: ScanType;
  content_category?: string | null;
  redacted_preview: string;
  risk_score: number;
  risk_level: RiskLevelType;
  verdict: VerdictType;
  confidence_level: ConfidenceType;
  scam_category: string;
  indicator_count: number;
  analysis_source: "ai_hybrid" | "rule_based";
}

export interface HistoryListResponse {
  items: HistoryItemSummary[];
  total: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  immediate_steps?: string[];
  follow_up_questions?: string[];
  source?: "ai" | "rule_based";
}

export interface AssistantChatResponse {
  reply: string;
  immediate_steps: string[];
  follow_up_questions: string[];
  source: "ai" | "rule_based";
}

export interface HealthResponse {
  status: string;
  app_name: string;
  version: string;
  ai_provider_configured: boolean;
  ocr_available: boolean;
  database_connected: boolean;
}

export type NavPage =
  | "home"
  | "scanner"
  | "history"
  | "assistant"
  | "awareness"
  | "about";
