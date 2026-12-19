import { MandiPriceRecord, PriceComparisonSummary } from "@/types/mandi";

interface CacheEntry {
  records: MandiPriceRecord[];
  timestamp: number;
  isLive: boolean;
  ttlMs: number;
}

/**
 * In-memory Market Price Cache with TTL support
 */
class MandiCacheManager {
  private cache = new Map<string, CacheEntry>();
  private defaultLiveTtlMs = 15 * 60 * 1000; // 15 minutes for live feeds
  private defaultBenchmarkTtlMs = 6 * 60 * 60 * 1000; // 6 hours for benchmark

  public buildKey(params: {
    state?: string;
    district?: string;
    commodity?: string;
    market?: string;
  }): string {
    return [
      params.state || "all",
      params.district || "all",
      params.commodity || "all",
      params.market || "all",
    ]
      .map((s) => s.toLowerCase().trim())
      .join(":");
  }

  public get(key: string): { records: MandiPriceRecord[]; isLive: boolean } | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttlMs) {
      this.cache.delete(key);
      return null;
    }

    // Mark retrieved items with cache indicators
    const cachedRecords = entry.records.map((r) => ({
      ...r,
      fromCache: true,
      cachedAt: new Date(entry.timestamp).toISOString(),
    }));

    return { records: cachedRecords, isLive: entry.isLive };
  }

  public set(key: string, records: MandiPriceRecord[], isLive: boolean): void {
    const ttlMs = isLive ? this.defaultLiveTtlMs : this.defaultBenchmarkTtlMs;
    this.cache.set(key, {
      records,
      timestamp: Date.now(),
      isLive,
      ttlMs,
    });
  }

  public clear(): void {
    this.cache.clear();
  }
}

export const mandiCache = new MandiCacheManager();

/**
 * Computes comparative pricing statistics across multiple mandis
 */
export function computePriceComparison(
  records: MandiPriceRecord[],
  targetCommodity?: string
): PriceComparisonSummary | undefined {
  if (!records || records.length <= 1) return undefined;

  let pool = records;
  if (targetCommodity && targetCommodity.trim() !== "") {
    const filtered = records.filter((r) =>
      r.commodity.toLowerCase().includes(targetCommodity.toLowerCase().trim())
    );
    if (filtered.length > 1) {
      pool = filtered;
    }
  }

  if (pool.length <= 1) return undefined;

  let highest = pool[0];
  let lowest = pool[0];
  let totalModal = 0;

  for (const r of pool) {
    totalModal += r.modalPrice;
    if (r.modalPrice > highest.modalPrice) highest = r;
    if (r.modalPrice < lowest.modalPrice) lowest = r;
  }

  const averageModalPrice = Math.round(totalModal / pool.length);
  const priceSpread = highest.modalPrice - lowest.modalPrice;

  return {
    commodity: pool[0].commodity,
    marketsCount: pool.length,
    highestMarket: {
      market: highest.market,
      district: highest.district,
      modalPrice: highest.modalPrice,
      pricePerKg: highest.pricePerKg,
    },
    lowestMarket: {
      market: lowest.market,
      district: lowest.district,
      modalPrice: lowest.modalPrice,
      pricePerKg: lowest.pricePerKg,
    },
    averageModalPrice,
    priceSpread,
  };
}

