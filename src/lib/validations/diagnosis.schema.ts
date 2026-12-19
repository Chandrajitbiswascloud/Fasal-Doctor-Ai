import { z } from "zod";

export const DiagnosisRequestSchema = z.object({
  image: z
    .string()
    .min(10, { message: "Image base64 data is required" })
    .max(10 * 1024 * 1024, { message: "Image data exceeds size limit of 10MB" }),
  mimeType: z
    .string()
    .regex(/^image\/(jpeg|png|webp|jpg)$/, { message: "Only JPEG, PNG, or WEBP images are supported" })
    .default("image/jpeg"),
  cropHint: z.string().max(100).optional().default(""),
  language: z.enum(["bn", "hi", "en"]).default("bn"),
});

export type DiagnosisRequest = z.infer<typeof DiagnosisRequestSchema>;

export const TreatmentGuideSchema = z.object({
  title: z.string().min(1),
  instructions: z.string().min(1),
  dosage: z.string().min(1),
  safety: z.string().optional(),
  waitingPeriodDays: z.number().int().nonnegative().optional(),
});

export const AlternativeDiagnosisSchema = z.object({
  diseaseName: z.string().min(1),
  scientificName: z.string().optional(),
  probability: z.number().min(0).max(100),
  distinctionFactor: z.string().min(1),
});

export const AdditionalInfoNeededSchema = z.object({
  isAdequate: z.boolean(),
  message: z.string(),
  requestedPhotos: z.array(z.string()).optional().default([]),
  followUpQuestions: z.array(z.string()).optional().default([]),
});

export const DiagnosisResultSchema = z.object({
  id: z.string().optional(),
  crop: z.object({
    name: z.string().min(1),
    scientificName: z.string().optional(),
    variety: z.string().optional(),
  }),
  condition: z.object({
    isHealthy: z.boolean(),
    diseaseName: z.string().min(1),
    scientificName: z.string().optional(),
    pathogenType: z.enum(["fungal", "bacterial", "viral", "pest", "deficiency", "healthy"]),
    severity: z.enum(["low", "moderate", "high", "critical"]),
    confidence: z.number().min(0).max(100),
  }),
  differentialDiagnoses: z.array(AlternativeDiagnosisSchema).optional().default([]),
  explanation: z.string().optional().default(""),
  immediateActions: z.array(z.string()).optional().default([]),
  symptoms: z.array(z.string()),
  causes: z.array(z.string()),
  treatments: z.object({
    organic: z.array(TreatmentGuideSchema),
    chemical: z.array(TreatmentGuideSchema),
    preventive: z.array(z.string()),
  }),
  safetyInformation: z.array(z.string()).optional().default([]),
  additionalInfoNeeded: AdditionalInfoNeededSchema.optional(),
  sprayAdvisory: z
    .object({
      recommendation: z.enum(["safe", "caution", "do_not_spray"]),
      reason: z.string(),
    })
    .optional(),
  disclaimer: z.string(),
  scannedAt: z.string(),
  isLiveVerified: z.boolean().optional(),
  sourceCitation: z.string().optional(),
  groundedInOfficialSources: z.boolean().optional(),
});

export type ValidatedDiagnosisResult = z.infer<typeof DiagnosisResultSchema>;
