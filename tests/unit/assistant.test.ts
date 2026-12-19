import { describe, it, expect, beforeEach } from "vitest";
import { AssistantRequestSchema } from "@/lib/validations/assistant.schema";
import { AgriculturalAssistantService } from "@/services/assistant";
import { assistantRateLimiter } from "@/lib/rate-limiter";
import { AssistantDiagnosisContext } from "@/types/assistant";

describe("Phase 9: Conversational Agricultural Assistant (Krishi Sathi)", () => {
  let service: AgriculturalAssistantService;

  beforeEach(() => {
    service = new AgriculturalAssistantService();
    assistantRateLimiter.reset();
  });

  describe("1. Input Validation & Request Schema (AssistantRequestSchema)", () => {
    it("should validate a correct agricultural query payload", () => {
      const payload = {
        message: "আলুর নাবি ধসা রোগে কোন ওষুধ দেব?",
        language: "bn",
        conversationId: "a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d",
      };

      const result = AssistantRequestSchema.safeParse(payload);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).toBe("আলুর নাবি ধসা রোগে কোন ওষুধ দেব?");
        expect(result.data.language).toBe("bn");
      }
    });

    it("should reject empty or whitespace-only messages", () => {
      const payload = {
        message: "   ",
        language: "bn",
      };

      const result = AssistantRequestSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it("should reject excessively long messages (>1000 chars)", () => {
      const payload = {
        message: "ক".repeat(1001),
        language: "bn",
      };

      const result = AssistantRequestSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it("should reject invalid language codes", () => {
      const payload = {
        message: "Hello",
        language: "fr",
      };

      const result = AssistantRequestSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it("should validate optional diagnosis context properly", () => {
      const payload = {
        message: "এই ওষুধটি স্প্রে করার নিয়ম কী?",
        language: "bn",
        diagnosisContext: {
          cropName: "Potato (আলু)",
          diseaseName: "Late Blight (নাবি ধসা)",
          pathogenType: "fungal",
          severity: "high",
          confidence: 94,
          chemicalTreatments: [
            {
              title: "Metalaxyl 8% + Mancozeb 64% WP",
              dosage: "2.5 g / L water",
              waitingPeriodDays: 14,
            },
          ],
        },
      };

      const result = AssistantRequestSchema.safeParse(payload);
      expect(result.success).toBe(true);
    });
  });

  describe("2. Context Handling & System Prompt Construction", () => {
    const mockContext: AssistantDiagnosisContext = {
      cropName: "Potato (আলু)",
      scientificName: "Solanum tuberosum",
      diseaseName: "Late Blight (নাবি ধসা)",
      pathogenType: "fungal",
      severity: "high",
      confidence: 92,
      symptoms: ["Water-soaked brown lesions on leaves", "White cottony mold on undersides"],
      chemicalTreatments: [
        {
          title: "Mancozeb 75% WP",
          dosage: "2.5 g / L water",
          waitingPeriodDays: 7,
        },
      ],
      organicTreatments: [
        {
          title: "Trichoderma viride",
          dosage: "5 g / L water",
        },
      ],
      immediateActions: ["Stop sprinkler irrigation", "Rogue out infected plants"],
    };

    it("should incorporate diagnosis context into the system prompt", () => {
      const prompt = service.buildSystemPrompt("bn", mockContext);

      expect(prompt).toContain("Potato (আলু)");
      expect(prompt).toContain("Late Blight (নাবি ধসা)");
      expect(prompt).toContain("Mancozeb 75% WP");
      expect(prompt).toContain("Trichoderma viride");
      expect(prompt).toContain("Stop sprinkler irrigation");
      expect(prompt).toContain("BCKV");
    });

    it("should format multi-turn conversation history with a sliding window", () => {
      const history = [
        { role: "user" as const, content: "আমার গাছে দাগ হয়েছে" },
        { role: "assistant" as const, content: "কী ধরণের দাগ লক্ষ্য করছেন?" },
        { role: "user" as const, content: "বাদামি রঙের জলছাপ দাগ" },
      ];

      const formatted = service.formatConversationForGemini(
        "System Prompt Context",
        history,
        "কোন ওষুধ স্প্রে করব?"
      );

      expect(formatted.length).toBeGreaterThan(3);
      // Last turn is the current user message wrapped in prompt-injection delimiters
      expect(formatted[formatted.length - 1].parts[0].text).toContain("<user_message>");
      expect(formatted[formatted.length - 1].parts[0].text).toContain("কোন ওষুধ স্প্রে করব?");
    });
  });

  describe("3. Conversational Assistant Response Grounding & Safety", () => {
    const mockContext: AssistantDiagnosisContext = {
      cropName: "Potato (আলু)",
      diseaseName: "Late Blight (নাবি ধসা)",
      chemicalTreatments: [
        {
          title: "Metalaxyl 8% + Mancozeb 64% WP",
          dosage: "2.5 g / L water",
          waitingPeriodDays: 14,
        },
      ],
      organicTreatments: [
        {
          title: "Trichoderma viride",
          dosage: "5 g / L water",
        },
      ],
    };

    it("should answer dosage follow-up question using verified BCKV calculations", async () => {
      const response = await service.generateAssistantResponse({
        message: "১৬ লিটারের ন্যাপস্যাক ড্রামে কতটুকু ওষুধ গুলব?",
        language: "bn",
        diagnosisContext: mockContext,
      });

      expect(response.message).toContain("১৬ লিটার");
      expect(response.message).toContain("৪০ গ্রাম"); // 2.5 g/L * 16L = 40g
      expect(response.isGroundedWithDiagnosis).toBe(true);
      expect(response.sources.length).toBeGreaterThan(0);
      expect(response.disclaimer).toBeDefined();
    });

    it("should answer spray weather suitability questions accurately", async () => {
      const response = await service.generateAssistantResponse({
        message: "আজ কি জমিতে ছত্রাকনাশক স্প্রে করার সঠিক আবহাওয়া?",
        language: "bn",
        diagnosisContext: mockContext,
      });

      expect(response.message).toContain("শিশির");
      expect(response.message).toContain("বৃষ্টি");
      expect(response.isGroundedWithDiagnosis).toBe(true);
    });

    it("should enforce statutory safety warnings and protective gear notes", async () => {
      const response = await service.generateAssistantResponse({
        message: "How much Mancozeb should I apply?",
        language: "en",
        diagnosisContext: mockContext,
      });

      expect(response.message).toMatch(/safety|mask|gloves|pre-harvest/i);
    });

    it("should handle general queries when no diagnosis context is provided", async () => {
      const response = await service.generateAssistantResponse({
        message: "ধানের ভালো ফলনের জন্য সারের সঠিক নিয়ম কী?",
        language: "bn",
      });

      expect(response.isGroundedWithDiagnosis).toBe(false);
      expect(response.message).toContain("বিধানচন্দ্র কৃষি বিশ্ববিদ্যালয়");
      expect(response.sources.length).toBeGreaterThan(0);
    });

    it("should support Hindi localized agricultural responses", async () => {
      const response = await service.generateAssistantResponse({
        message: "दवा की कितनी मात्रा 16 लीटर पानी में घोलें?",
        language: "hi",
        diagnosisContext: mockContext,
      });

      expect(response.language).toBe("hi");
      expect(response.message).toContain("16 लीटर");
      expect(response.message).toContain("ग्राम");
    });
  });

  describe("4. Rate Limiting Protection (assistantRateLimiter)", () => {
    it("should allow requests under the defined limit", () => {
      const clientIp = "192.168.1.100";
      const check = assistantRateLimiter.check(clientIp, 5, 60000);

      expect(check.isAllowed).toBe(true);
      expect(check.remaining).toBe(4);
    });

    it("should block requests when rate limit is exceeded", () => {
      const clientIp = "192.168.1.101";
      const maxLimit = 3;

      // Exhaust limit
      assistantRateLimiter.check(clientIp, maxLimit, 60000);
      assistantRateLimiter.check(clientIp, maxLimit, 60000);
      assistantRateLimiter.check(clientIp, maxLimit, 60000);

      // 4th request must be rejected
      const blockedCheck = assistantRateLimiter.check(clientIp, maxLimit, 60000);
      expect(blockedCheck.isAllowed).toBe(false);
      expect(blockedCheck.remaining).toBe(0);
      expect(blockedCheck.resetMs).toBeGreaterThan(0);
    });

    it("should reset rate limits properly", () => {
      const clientIp = "192.168.1.102";
      assistantRateLimiter.check(clientIp, 1, 60000);

      assistantRateLimiter.reset(clientIp);

      const checkAfterReset = assistantRateLimiter.check(clientIp, 1, 60000);
      expect(checkAfterReset.isAllowed).toBe(true);
    });
  });
});

