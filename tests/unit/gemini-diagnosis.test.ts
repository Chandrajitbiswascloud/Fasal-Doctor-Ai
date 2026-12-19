import { describe, it, expect } from "vitest";
import { validateImagePayload } from "@/services/image-validation";
import { 
  DiagnosisResultSchema, 
  DiagnosisRequestSchema, 
  AlternativeDiagnosisSchema 
} from "@/lib/validations/diagnosis.schema";
import { diagnoseCropLeaf } from "@/services/gemini";

describe("Phase 5: Gemini AI Crop Diagnosis Engine Tests", () => {
  describe("Image Payload Validation Service", () => {
    // 1x1 Transparent PNG in base64 padded to > 1KB
    const validPngHeader = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    // Create base64 string > 1024 bytes by padding valid base64 payload
    const validPaddedPng = "data:image/png;base64," + validPngHeader + "A".repeat(1500);

    it("validates well-formed PNG image exceeding 1KB", () => {
      const result = validateImagePayload(validPaddedPng, "image/png");
      expect(result.isValid).toBe(true);
      expect(result.mimeType).toBe("image/png");
      expect(result.sizeBytes).toBeGreaterThan(1024);
    });

    it("rejects image smaller than 1KB threshold", () => {
      const tinyBase64 = "data:image/png;base64," + validPngHeader;
      const result = validateImagePayload(tinyBase64, "image/png");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("১ কিলোবাইট");
    });

    it("rejects unsupported MIME types like GIF or PDF", () => {
      const gifData = "data:image/gif;base64," + "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" + "A".repeat(1500);
      const result = validateImagePayload(gifData, "image/gif");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("অসমর্থিত চিত্র ফাইল");
    });

    it("rejects empty or non-string image data", () => {
      const result = validateImagePayload("");
      expect(result.isValid).toBe(false);
    });
  });

  describe("Structured Response Zod Schema & Validation", () => {
    const fullMockResponse = {
      id: "scan-test-101",
      crop: {
        name: "আলু (Potato)",
        scientificName: "Solanum tuberosum",
        variety: "Kufri Jyoti",
      },
      condition: {
        isHealthy: false,
        diseaseName: "নাবি ধসা (Late Blight)",
        scientificName: "Phytophthora infestans",
        pathogenType: "fungal",
        severity: "critical",
        confidence: 93.5,
      },
      differentialDiagnoses: [
        {
          diseaseName: "আগাম ধসা (Early Blight)",
          scientificName: "Alternaria solani",
          probability: 12,
          distinctionFactor: "পাতায় এককেন্দ্রিক বলয় দাগ থাকে",
        },
      ],
      explanation: "পাতার ডগায় জলছাপ ভেজা কালচে দাগ এবং পাতার নিচে ছত্রাকের সাদা স্পোর দৃশ্যমান।",
      immediateActions: [
        "মাঠে অবিলম্বে সেচ বন্ধ রাখুন",
        "আক্রান্ত পাতা তুলে পুড়িয়ে ফেলুন",
      ],
      symptoms: ["বাদামি জলছাপ দাগ", "পাতার নিচে সাদা ছত্রাক"],
      causes: ["Phytophthora infestans ছত্রাক", "উচ্চ আর্দ্রতা ও ঘন কুয়াশা"],
      treatments: {
        organic: [
          {
            title: "ট্রাইকোডার্মা ভিরিডি",
            instructions: "প্রতি লিটার জলে ৫ গ্রাম গুলে স্প্রে করুন",
            dosage: "৫ গ্রাম / লিটার জল",
            safety: "সম্পূর্ণ পরিবেশবান্ধব",
            waitingPeriodDays: 0,
          },
        ],
        chemical: [
          {
            title: "ম্যানকোজেব ৭৫% ডব্লিউপি",
            instructions: "প্রতি লিটার জলে ২.৫ গ্রাম গুলে কুয়াশা কাটার পর স্প্রে করুন",
            dosage: "২.৫ গ্রাম / লিটার জল",
            safety: "মুখে মাস্ক ব্যবহার করুন",
            waitingPeriodDays: 14,
          },
        ],
        preventive: ["সুষম সার প্রয়োগ করুন", "পরিমিত দূরত্বে চারা রোপণ করুন"],
      },
      safetyInformation: [
        "বাতাসের অনুকূলে স্প্রে করুন",
        "কীটনাশকের খালি বোতল মাটিতে পুঁতে ফেলুন",
      ],
      additionalInfoNeeded: {
        isAdequate: true,
        message: "ছবির মান রোগ নির্ণয়ের জন্য উপযুক্ত।",
        requestedPhotos: [],
        followUpQuestions: ["লক্ষণ কতদিন আগে শুরু হয়েছিল?"],
      },
      sprayAdvisory: {
        recommendation: "safe",
        reason: "বাতাস মৃদু এবং আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা নেই।",
      },
      disclaimer: "এটি এআই-ভিত্তিক রোগ নির্ণয়। চূড়ান্ত নিশ্চিতকরণের জন্য স্থানীয় KVK বা ADA অফিসে যোগাযোগ করুন।",
      scannedAt: new Date().toISOString(),
      isLiveVerified: true,
    };

    it("parses full scientific diagnosis response cleanly", () => {
      const parsed = DiagnosisResultSchema.safeParse(fullMockResponse);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.crop.variety).toBe("Kufri Jyoti");
        expect(parsed.data.differentialDiagnoses?.length).toBe(1);
        expect(parsed.data.immediateActions?.length).toBe(2);
        expect(parsed.data.treatments.chemical[0].waitingPeriodDays).toBe(14);
      }
    });

    it("validates low-confidence response requiring additional photos", () => {
      const lowConfidenceResponse = {
        ...fullMockResponse,
        condition: {
          ...fullMockResponse.condition,
          confidence: 45.0, // Low confidence
        },
        additionalInfoNeeded: {
          isAdequate: false,
          message: "ছবিটি অস্পষ্ট হওয়ায় নির্ভুলতা ৪৫%। স্পষ্ট ছবি প্রয়োজন।",
          requestedPhotos: ["পাতার নিচের অংশের স্পষ্ট ছবি", "পুরো গাছের ছবি"],
          followUpQuestions: ["গাছের নিচের পাতাগুলো কি হলুদ হয়েছে?"],
        },
      };

      const parsed = DiagnosisResultSchema.safeParse(lowConfidenceResponse);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.condition.confidence).toBeLessThan(60);
        expect(parsed.data.additionalInfoNeeded?.isAdequate).toBe(false);
        expect(parsed.data.additionalInfoNeeded?.requestedPhotos?.length).toBe(2);
      }
    });

    it("enforces differential diagnosis structure", () => {
      const diffItem = {
        diseaseName: "ব্যাকটেরিয়াল ব্লাইট",
        probability: 25,
        distinctionFactor: "জলছাপ দাগে ব্যাকটেরিয়াল পুঁজ বের হয়",
      };
      const result = AlternativeDiagnosisSchema.safeParse(diffItem);
      expect(result.success).toBe(true);
    });
  });

  describe("Gemini Diagnosis Engine Server Integration", () => {
    it("handles missing API key by returning verified reference sample with explicit notice", async () => {
      // In default test environment without live key
      const mockBase64 = "data:image/png;base64," + "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      const result = await diagnoseCropLeaf(mockBase64, "image/png", "Potato", "bn");

      expect(result).toBeDefined();
      expect(result.isLiveVerified).toBe(false);
      expect(result.crop.name).toContain("Potato");
      expect(result.treatments.chemical.length).toBeGreaterThan(0);
      expect(result.treatments.organic.length).toBeGreaterThan(0);
      expect(result.disclaimer).toBeDefined();
      expect(result.disclaimer).toContain("এপিআই কি");
    });

    it("enforces chemical pesticide safety rules (dosage & waiting interval)", async () => {
      const mockBase64 = "data:image/png;base64," + "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      const result = await diagnoseCropLeaf(mockBase64, "image/png", "Potato", "bn");

      const chemicalTreatment = result.treatments.chemical[0];
      expect(chemicalTreatment.dosage).toBeDefined();
      expect(chemicalTreatment.dosage.length).toBeGreaterThan(0);
      expect(typeof chemicalTreatment.waitingPeriodDays).toBe("number");
    });
  });
});

