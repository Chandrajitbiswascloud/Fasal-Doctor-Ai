import { 
  MandiFilterParams, 
  MandiPriceRecord, 
  MandiSummaryResponse, 
  IMarketDataProvider 
} from "@/types/mandi";
import { DataGovInMandiProvider } from "./mandi-providers/data-gov-provider";
import { VerifiedBenchmarkProvider } from "./mandi-providers/benchmark-provider";
import { mandiCache, computePriceComparison } from "./mandi-cache";

/**
 * Registry of available market data providers
 */
const liveProvider: IMarketDataProvider = new DataGovInMandiProvider();
const fallbackProvider: IMarketDataProvider = new VerifiedBenchmarkProvider();

export async function fetchMandiPrices(
  params: MandiFilterParams = {}
): Promise<MandiSummaryResponse> {
  const cacheKey = mandiCache.buildKey(params);

  // 1. Check in-memory TTL Cache
  const cached = mandiCache.get(cacheKey);
  if (cached && cached.records.length > 0) {
    const comparison = computePriceComparison(cached.records, params.commodity);
    const todayCount = cached.records.filter((r) => r.freshnessStatus === "today").length;
    const recentCount = cached.records.filter((r) => r.freshnessStatus === "recent" || r.freshnessStatus === "yesterday").length;
    const staleCount = cached.records.filter((r) => r.freshnessStatus === "stale" || r.freshnessStatus === "benchmark_archive").length;

    return {
      records: cached.records,
      total: cached.records.length,
      lastUpdated: cached.records[0]?.cachedAt || new Date().toISOString(),
      isLiveFeed: cached.isLive,
      provider: cached.isLive ? liveProvider.name : fallbackProvider.name,
      notice: cached.isLive
        ? "তথ্য লোকাল ক্যাশ থেকে লোড হয়েছে (লাইভ ডেটা ১৫ মিনিট পর স্বয়ংক্রিয়ভাবে রিফ্রেশ হবে)।"
        : "সরকারি এপিআই কি কনফিগার করা নেই। ক্যাশে সংরক্ষিত পশ্চিম মেদিনীপুর ও অন্যান্য জেলার মান্ডি দর প্রদর্শিত হচ্ছে।",
      freshnessSummary: {
        todayCount,
        recentCount,
        staleCount,
      },
      comparison,
    };
  }

  // 2. Attempt Live Provider if configured
  if (liveProvider.isConfigured()) {
    try {
      const liveResult = await liveProvider.fetchPrices(params);
      if (liveResult.records && liveResult.records.length > 0) {
        mandiCache.set(cacheKey, liveResult.records, true);
        const comparison = computePriceComparison(liveResult.records, params.commodity);
        const todayCount = liveResult.records.filter((r) => r.freshnessStatus === "today").length;
        const recentCount = liveResult.records.filter((r) => r.freshnessStatus === "recent" || r.freshnessStatus === "yesterday").length;
        const staleCount = liveResult.records.filter((r) => r.freshnessStatus === "stale").length;

        return {
          records: liveResult.records,
          total: liveResult.records.length,
          lastUpdated: new Date().toISOString(),
          isLiveFeed: true,
          provider: liveProvider.name,
          notice: liveResult.sourceNotice,
          freshnessSummary: {
            todayCount,
            recentCount,
            staleCount,
          },
          comparison,
        };
      }
    } catch (err: any) {
      console.warn(
        "[Fasal Doctor Mandi] Live provider fetch failed, switching to verified benchmark archive:",
        err.message || err
      );
    }
  }

  // 3. Fallback to Verified Benchmark Provider
  const fallbackResult = await fallbackProvider.fetchPrices(params);
  mandiCache.set(cacheKey, fallbackResult.records, false);
  const comparison = computePriceComparison(fallbackResult.records, params.commodity);
  const todayCount = fallbackResult.records.filter((r) => r.freshnessStatus === "today").length;
  const recentCount = fallbackResult.records.filter((r) => r.freshnessStatus === "recent" || r.freshnessStatus === "yesterday").length;
  const staleCount = fallbackResult.records.filter((r) => r.freshnessStatus === "benchmark_archive").length;

  return {
    records: fallbackResult.records,
    total: fallbackResult.records.length,
    lastUpdated: new Date().toISOString(),
    isLiveFeed: false,
    provider: fallbackProvider.name,
    notice: fallbackResult.sourceNotice,
    freshnessSummary: {
      todayCount,
      recentCount,
      staleCount,
    },
    comparison,
  };
}

export function getMandiProviderStatus() {
  return {
    liveProviderConfigured: liveProvider.isConfigured(),
    liveProviderName: liveProvider.name,
    setupInstructions: liveProvider.getSetupInstructions(),
  };
}
