import { SupportedLocale } from "@/lib/i18n/types";

export interface AssistantDiagnosisContext {
  cropName: string;
  scientificName?: string;
  diseaseName: string;
  pathogenType?: "fungal" | "bacterial" | "viral" | "pest" | "deficiency" | "healthy";
  severity?: "low" | "moderate" | "high" | "critical";
  confidence?: number;
  symptoms?: string[];
  organicTreatments?: Array<{
    title: string;
    dosage?: string;
  }>;
  chemicalTreatments?: Array<{
    title: string;
    dosage?: string;
    waitingPeriodDays?: number;
  }>;
  immediateActions?: string[];
  sprayAdvisoryRecommendation?: "safe" | "caution" | "do_not_spray";
}

export interface AssistantHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantRequestPayload {
  message: string;
  conversationId?: string;
  language?: SupportedLocale;
  diagnosisContext?: AssistantDiagnosisContext;
  history?: AssistantHistoryTurn[];
}

export interface AssistantResponsePayload {
  message: string;
  conversationId: string;
  language: SupportedLocale;
  sources: string[];
  disclaimer: string;
  isGroundedWithDiagnosis: boolean;
  timestamp: string;
}

export interface AssistantConversationSummary {
  id: string;
  title: string;
  language: SupportedLocale;
  createdAt: string;
  updatedAt: string;
  lastMessageSnippet?: string;
}

