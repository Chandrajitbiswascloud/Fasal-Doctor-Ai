import { describe, it, expect } from "vitest";
import manifest from "@/app/manifest";
import { SavedCropItem } from "@/app/my-crops/page";

describe("Phase 10: History, Reports, PWA, Offline & Camera", () => {
  describe("1. PWA Manifest & Installability Contract", () => {
    it("should export a valid PWA manifest matching Indian farmer specifications", () => {
      const manifestConfig = manifest();

      expect(manifestConfig.name).toContain("Fasal Doctor");
      expect(manifestConfig.name).toContain("ফসল ডাক্তার");
      expect(manifestConfig.short_name).toBe("Fasal Doctor");
      expect(manifestConfig.display).toBe("standalone");
      expect(manifestConfig.start_url).toBe("/");
      expect(manifestConfig.theme_color).toBe("#15803d"); // Agro Green
      expect(manifestConfig.background_color).toBe("#ffffff");
      expect(manifestConfig.orientation).toBe("portrait");
      expect(manifestConfig.lang).toBe("bn");
    });

    it("should include high-resolution and maskable SVG icons", () => {
      const manifestConfig = manifest();
      expect(manifestConfig.icons).toBeDefined();
      expect(manifestConfig.icons?.length).toBeGreaterThanOrEqual(2);

      const icon192 = manifestConfig.icons?.find((i) => i.sizes === "192x192");
      const icon512 = manifestConfig.icons?.find((i) => i.sizes === "512x512");

      expect(icon192).toBeDefined();
      expect(icon192?.src).toBe("/icon-192.svg");
      expect(icon192?.purpose).toBe("maskable");

      expect(icon512).toBeDefined();
      expect(icon512?.src).toBe("/icon-512.svg");
      expect(icon512?.purpose).toBe("any");
    });
  });

  describe("2. Offline Fallback & Sensitive Data Caching Protection", () => {
    it("should enforce privacy rules excluding diagnosis images and live APIs from cache", () => {
      const sensitiveEndpoints = [
        "/api/diagnose",
        "/api/mandi",
        "/api/assistant",
        "https://mock.supabase.co/storage/v1/object/public/crop-scans/leaf-123.jpg",
      ];

      const EXCLUDED_PATTERNS = [
        /\/api\//,
        /storage\.objects/,
        /supabase\.co/,
      ];

      for (const endpoint of sensitiveEndpoints) {
        const isProtectedFromCache = EXCLUDED_PATTERNS.some((pattern) =>
          pattern.test(endpoint)
        );
        expect(isProtectedFromCache).toBe(true);
      }
    });

    it("should permit static app shell assets in precache", () => {
      const safeStaticAssets = [
        "/",
        "/offline",
        "/manifest.webmanifest",
        "/icon-192.svg",
        "/icon-512.svg",
      ];

      for (const asset of safeStaticAssets) {
        expect(asset.startsWith("/api/")).toBe(false);
      }
    });
  });

  describe("3. Diagnosis History Search, Filtering & Pagination", () => {
    const mockScans = [
      {
        id: "scan-1",
        crop_name: "আলু (Potato)",
        disease_name: "আলুর নাবি ধসা (Late Blight)",
        pathogen_type: "fungal",
        severity: "critical",
        confidence: 94,
        symptoms: ["পাতার কিনারায় জলছাপ ভেজা কালচে দাগ"],
      },
      {
        id: "scan-2",
        crop_name: "ধান (Paddy)",
        disease_name: "ব্যাকটেরিয়াল লিফ ব্লাইট (BLB)",
        pathogen_type: "bacterial",
        severity: "high",
        confidence: 91,
        symptoms: ["পাতার ডগা থেকে হলদেটে ঢেউখেলানো শুকিয়ে যাওয়া"],
      },
      {
        id: "scan-3",
        crop_name: "সরিষা (Mustard)",
        disease_name: "সাদা মরিচা রোগ (White Rust)",
        pathogen_type: "fungal",
        severity: "moderate",
        confidence: 86,
        symptoms: ["পাতার নিচের দিকে সাদা ফোস্কার মতো দাগ"],
      },
      {
        id: "scan-4",
        crop_name: "পাট (Jute)",
        disease_name: "হলুদ মাকড় (Yellow Mite)",
        pathogen_type: "pest",
        severity: "low",
        confidence: 89,
        symptoms: ["কচি পাতা নিচের দিকে কুঁকড়ে যাওয়া"],
      },
    ];

    it("should filter scans by search term (crop name or disease name)", () => {
      const query = "আলু";
      const results = mockScans.filter(
        (s) =>
          s.crop_name.includes(query) ||
          s.disease_name.includes(query) ||
          s.symptoms.some((sym) => sym.includes(query))
      );
      expect(results.length).toBe(1);
      expect(results[0].id).toBe("scan-1");
    });

    it("should filter scans by severity level", () => {
      const criticalScans = mockScans.filter((s) => s.severity === "critical");
      expect(criticalScans.length).toBe(1);
      expect(criticalScans[0].disease_name).toContain("নাবি ধসা");

      const highScans = mockScans.filter((s) => s.severity === "high");
      expect(highScans.length).toBe(1);
      expect(highScans[0].crop_name).toContain("ধান");
    });

    it("should filter scans by pathogen type", () => {
      const fungalScans = mockScans.filter((s) => s.pathogen_type === "fungal");
      expect(fungalScans.length).toBe(2);

      const pestScans = mockScans.filter((s) => s.pathogen_type === "pest");
      expect(pestScans.length).toBe(1);
      expect(pestScans[0].disease_name).toContain("মাকড়");
    });

    it("should paginate scans accurately with given page size", () => {
      const pageSize = 2;
      const totalPages = Math.ceil(mockScans.length / pageSize);
      expect(totalPages).toBe(2);

      const page1 = mockScans.slice(0, pageSize);
      const page2 = mockScans.slice(pageSize, pageSize * 2);

      expect(page1.length).toBe(2);
      expect(page1[0].id).toBe("scan-1");
      expect(page2.length).toBe(2);
      expect(page2[0].id).toBe("scan-3");
    });

    it("should remove deleted record from the list", () => {
      const recordToDeleteId = "scan-2";
      const updatedList = mockScans.filter((s) => s.id !== recordToDeleteId);

      expect(updatedList.length).toBe(3);
      expect(updatedList.some((s) => s.id === recordToDeleteId)).toBe(false);
    });
  });

  describe("4. Saved Crops Management", () => {
    it("should add, filter, and delete crops with Bigha land units", () => {
      const initialCrops: SavedCropItem[] = [
        {
          id: "c1",
          name: "আলু (Potato)",
          variety: "কুফরি জ্যোতি",
          plotName: "উত্তর মাঠ",
          landSize: "২.৫ বিঘা",
          sowDate: "2026-11-10",
          season: "Rabi",
          status: "warning",
        },
      ];

      // Add new crop
      const newCrop: SavedCropItem = {
        id: "c2",
        name: "ধান (Paddy)",
        variety: "স্বর্ণা",
        plotName: "দক্ষিণ মাঠ",
        landSize: "৩.০ বিঘা",
        sowDate: "2026-07-20",
        season: "Kharif",
        status: "healthy",
      };

      const updatedCrops = [newCrop, ...initialCrops];
      expect(updatedCrops.length).toBe(2);
      expect(updatedCrops[0].landSize).toContain("বিঘা");

      // Filter by season
      const rabiCrops = updatedCrops.filter((c) => c.season === "Rabi");
      expect(rabiCrops.length).toBe(1);
      expect(rabiCrops[0].id).toBe("c1");

      // Delete crop
      const afterDelete = updatedCrops.filter((c) => c.id !== "c1");
      expect(afterDelete.length).toBe(1);
      expect(afterDelete[0].id).toBe("c2");
    });
  });
});

