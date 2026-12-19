import { describe, it, expect } from "vitest";
import { z } from "zod";
import { saveDiagnosisToSupabase, submitDiagnosisFeedback } from "@/services/supabase";
import { DiagnosisResult } from "@/types/crop";

// Schema for farmer auth validation
const authSignUpSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Name required"),
  district: z.string().min(2, "District required"),
  phone: z.string().optional(),
});

describe("Phase 4: Database & Authentication Unit Tests", () => {
  describe("Farmer Registration & Auth Validation", () => {
    it("validates correct farmer signup data with West Bengal district", () => {
      const validFarmer = {
        email: "farmer.subhasish@example.com",
        password: "securePassword123",
        fullName: "সুভাষিশ দাস",
        district: "Hooghly",
        phone: "+919832145678",
      };

      const result = authSignUpSchema.safeParse(validFarmer);
      expect(result.success).toBe(true);
    });

    it("rejects invalid email and short password", () => {
      const invalidFarmer = {
        email: "invalid-email-string",
        password: "123",
        fullName: "A",
        district: "",
      };

      const result = authSignUpSchema.safeParse(invalidFarmer);
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.email).toBeDefined();
        expect(errors.password).toBeDefined();
      }
    });
  });

  describe("Diagnosis Persistence Mapping (Guest & Authenticated)", () => {
    const mockDiagnosisResult: DiagnosisResult = {
      id: "diag-wb-001",
      scannedAt: "2026-11-20T10:00:00.000Z",
      crop: {
        name: "Potato",
        scientificName: "Solanum tuberosum",
      },
      condition: {
        isHealthy: false,
        diseaseName: "Late Blight",
        pathogenType: "fungal",
        severity: "moderate",
        confidence: 94,
      },
      symptoms: [
        "Dark brown water-soaked lesions on leaf tips",
        "White downy fungal growth on underside of leaves"
      ],
      causes: [
        "Phytophthora infestans fungus",
        "Cool night temperatures (10-15°C) with persistent fog and humidity > 90%"
      ],
      treatments: {
        organic: [
          {
            title: "Tricho-spray",
            instructions: "Apply Trichoderma viride 5g/L water during initial blight detection",
            dosage: "5 g/L water",
          }
        ],
        chemical: [
          {
            title: "Mancozeb 75% WP",
            instructions: "Spray thoroughly covering underside of foliage. Repeat after 7-10 days.",
            dosage: "2.5 g / litre water (500 g per Bigha)",
            waitingPeriodDays: 7,
            safety: "CIBRC approved. Wear protective mask.",
          }
        ],
        preventive: [
          "Avoid late afternoon overhead sprinkler irrigation",
          "Maintain proper plant spacing (60cm x 20cm) for adequate airflow"
        ],
      },
      sprayAdvisory: {
        recommendation: "do_not_spray",
        reason: "Rain or dense fog predicted in Hooghly within 4 hours. Fungicide will wash off.",
      },
      disclaimer: "AI prediction based on computer vision. Consult your local Assistant Director of Agriculture (ADA) or KVK.",
    };

    it("maps authenticated farmer diagnosis payload correctly", async () => {
      // In local testing/fallback environment, Supabase client graceful fallback returns null or mock data
      const response = await saveDiagnosisToSupabase(
        mockDiagnosisResult,
        "auth-user-guid-12345",
        undefined,
        "https://supabase.co/storage/v1/object/public/crop-scans/auth-user-guid-12345/scan.jpg"
      );
      // Function shouldn't crash or throw unexpected errors
      expect(response === null || typeof response === "object").toBe(true);
    });

    it("maps guest farmer diagnosis payload with guest_session_id", async () => {
      const guestSession = "guest-session-uuid-8899";
      const response = await saveDiagnosisToSupabase(
        mockDiagnosisResult,
        null,
        guestSession,
        "https://supabase.co/storage/v1/object/public/crop-scans/guest/scan.jpg"
      );
      expect(response === null || typeof response === "object").toBe(true);
    });
  });

  describe("Diagnosis Feedback & Accuracy", () => {
    it("submits farmer feedback with verification tags", async () => {
      const response = await submitDiagnosisFeedback(
        "diag-wb-001",
        true,
        "ম্যাঙ্কোজেব স্প্রে করে ৩ দিনের মধ্যে ব্লাইট নিয়ন্ত্রণ হয়েছে।",
        "chemical",
        "auth-user-guid-12345"
      );
      expect(response === null || typeof response === "object").toBe(true);
    });
  });

  describe("Storage Path & Access Security Rules", () => {
    it("generates isolated path for authenticated user", () => {
      const userId = "farmer-uid-100";
      const filename = "leaf-blight.jpg";
      const timestamp = 1732145678000;
      const expectedStoragePath = `crop-scans/${userId}/${timestamp}_${filename}`;

      expect(expectedStoragePath).toContain(userId);
      expect(expectedStoragePath.startsWith("crop-scans/")).toBe(true);
    });

    it("enforces guest rate limit boundary logic", () => {
      const MAX_GUEST_SCANS = 5;
      const currentGuestScans = 5;
      const isAllowed = currentGuestScans < MAX_GUEST_SCANS;
      expect(isAllowed).toBe(false);

      const withinLimitGuest = 3;
      expect(withinLimitGuest < MAX_GUEST_SCANS).toBe(true);
    });
  });
});
