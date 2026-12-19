import { z } from "zod";

export const AssistantDiagnosisContextSchema = z.object({
  cropName: z.string().min(1, "Crop name is required").max(100),
  scientificName: z.string().max(100).optional(),
  diseaseName: z.string().min(1, "Disease name is required").max(150),
  pathogenType: z
    .enum(["fungal", "bacterial", "viral", "pest", "deficiency", "healthy"])
    .optional(),
  severity: z.enum(["low", "moderate", "high", "critical"]).optional(),
  confidence: z.number().min(0).max(100).optional(),
  symptoms: z.array(z.string().max(300)).max(15).optional(),
  organicTreatments: z
    .array(
      z.object({
        title: z.string().max(200),
        dosage: z.string().max(100).optional(),
      })
    )
    .max(10)
    .optional(),
  chemicalTreatments: z
    .array(
      z.object({
        title: z.string().max(200),
        dosage: z.string().max(100).optional(),
        waitingPeriodDays: z.number().int().min(0).max(90).optional(),
      })
    )
    .max(10)
    .optional(),
  immediateActions: z.array(z.string().max(300)).max(10).optional(),
  sprayAdvisoryRecommendation: z.enum(["safe", "caution", "do_not_spray"]).optional(),
});

export const AssistantHistoryTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
});

export const AssistantRequestSchema = z.object({
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(1, "Message cannot be empty")
    .max(1000, "Message is too long (maximum 1000 characters)"),
  conversationId: z.string().uuid("Invalid conversation UUID").optional().or(z.literal("")),
  language: z.enum(["bn", "hi", "en"]).default("bn"),
  diagnosisContext: AssistantDiagnosisContextSchema.optional(),
  history: z.array(AssistantHistoryTurnSchema).max(20).optional(),
});

export type AssistantRequestInput = z.infer<typeof AssistantRequestSchema>;

