import { describe, it, expect } from "vitest";
import { fetchMandiPrices, getMandiProviderStatus } from "@/services/mandi";
import { evaluateFreshness, normalizeDate } from "@/services/mandi-providers/utils";
import { mandiCache, computePriceComparison } from "@/services/mandi-cache";
import { MandiPriceRecord } from "@/types/mandi";

describe("Phase 7: Real Agricultural Mandi Price Integration Tests", () => {
  describe("Date Normalization & Data Freshness Evaluation", () => {
    it("normalizes slash-separated DD/MM/YYYY dates to ISO YYYY-MM-DD", () => {
      const normalized = normalizeDate("20/11/2026");
      expect(normalized).toBe("2026-11-20");
    });

    it("evaluates current calendar date as 'today'", () => {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const freshness = evaluateFreshness(today);
      expect(freshness).toBe("today");
    });

    it("evaluates date 1 day ago as 'yesterday'", () => {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      const yesterday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const freshness = evaluateFreshness(yesterday);
      expect(freshness).toBe("yesterday");
    });

    it("evaluates date 10 days ago as 'stale'", () => {
      const oldDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const freshness = evaluateFreshness(oldDate);
      expect(freshness).toBe("stale");
    });
  });

  describe("Price Comparison & Market Spread Analysis", () => {
    const mockMultiMarketRecords: MandiPriceRecord[] = [
      {
        id: "mkt-1",
        state: "West Bengal",
        district: "Hooghly",
        market: "Sheoraphuli",
        commodity: "Potato",
        variety: "Jyoti",
        grade: "FAQ",
        arrivalDate: "2026-11-20",
        minPrice: 1500,
        maxPrice: 1650,
        modalPrice: 1600,
        pricePerKg: 16.0,
        isLive: true,
        source: "Agmarknet",
        freshnessStatus: "today",
      },
      {
        id: "mkt-2",
        state: "West Bengal",
        district: "Bankura",
        market: "Kotulpur",
        commodity: "Potato",
        variety: "Jyoti",
        grade: "FAQ",
        arrivalDate: "2026-11-20",
        minPrice: 1400,
        maxPrice: 1500,
        modalPrice: 1450,
        pricePerKg: 14.5,
        isLive: true,
        source: "Agmarknet",
        freshnessStatus: "today",
      },
      {
        id: "mkt-3",
        state: "West Bengal",
        district: "Burdwan",
        market: "Memari",
        commodity: "Potato",
        variety: "Jyoti",
        grade: "FAQ",
        arrivalDate: "2026-11-20",
        minPrice: 1480,
        maxPrice: 1580,
        modalPrice: 1520,
        pricePerKg: 15.2,
        isLive: true,
        source: "Agmarknet",
        freshnessStatus: "today",
      },
    ];

    it("computes highest, lowest, average price and spread correctly", () => {
      const comparison = computePriceComparison(mockMultiMarketRecords, "Potato");
      expect(comparison).toBeDefined();
      if (comparison) {
        expect(comparison.marketsCount).toBe(3);
        expect(comparison.highestMarket.market).toBe("Sheoraphuli");
        expect(comparison.highestMarket.modalPrice).toBe(1600);
        expect(comparison.lowestMarket.market).toBe("Kotulpur");
        expect(comparison.lowestMarket.modalPrice).toBe(1450);
        expect(comparison.priceSpread).toBe(150); // 1600 - 1450
        expect(comparison.averageModalPrice).toBe(1523); // (1600 + 1450 + 1520) / 3 = 1523.33 -> 1523
      }
    });
  });

  describe("In-Memory TTL Cache Manager", () => {
    it("stores and retrieves cached mandi price records with fromCache tag", () => {
      const cacheKey = "west-bengal:hooghly:potato:all";
      const sampleRecords: MandiPriceRecord[] = [
        {
          id: "cache-test-1",
          state: "West Bengal",
          district: "Hooghly",
          market: "Sheoraphuli",
          commodity: "Potato",
          variety: "Jyoti",
          grade: "FAQ",
          arrivalDate: "2026-11-20",
          minPrice: 1450,
          maxPrice: 1620,
          modalPrice: 1540,
          pricePerKg: 15.4,
          isLive: false,
          source: "Benchmark",
          freshnessStatus: "benchmark_archive",
        },
      ];

      mandiCache.set(cacheKey, sampleRecords, false);
      const retrieved = mandiCache.get(cacheKey);

      expect(retrieved).toBeDefined();
      expect(retrieved?.records.length).toBe(1);
      expect(retrieved?.records[0].fromCache).toBe(true);
      expect(retrieved?.records[0].cachedAt).toBeDefined();
    });
  });

  describe("Provider Abstraction & Fallback Compliance (Rules 9 & 19)", () => {
    it("returns verified benchmark records without fabricating live prices when API key is missing", async () => {
      const response = await fetchMandiPrices({ state: "West Bengal" });
      expect(response).toBeDefined();
      expect(response.records.length).toBeGreaterThan(0);
      expect(response.isLiveFeed).toBe(false);
      expect(response.provider).toContain("Benchmark");
      expect(response.records[0].freshnessStatus).toBe("benchmark_archive");
    });

    it("filters benchmark records by district", async () => {
      const response = await fetchMandiPrices({ district: "Hooghly" });
      expect(response.records.length).toBeGreaterThan(0);
      response.records.forEach((r) => {
        expect(r.district.toLowerCase()).toContain("hooghly");
      });
    });

    it("filters benchmark records by commodity", async () => {
      const response = await fetchMandiPrices({ commodity: "Potato" });
      expect(response.records.length).toBeGreaterThan(0);
      response.records.forEach((r) => {
        expect(r.commodity.toLowerCase()).toContain("potato");
      });
    });

    it("reports provider status and setup instructions", () => {
      const status = getMandiProviderStatus();
      expect(status.setupInstructions).toContain("data.gov.in");
      expect(typeof status.liveProviderConfigured).toBe("boolean");
    });
  });
});
