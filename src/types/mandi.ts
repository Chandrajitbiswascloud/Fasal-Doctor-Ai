export type DataFreshness = "today" | "yesterday" | "recent" | "stale" | "benchmark_archive";

export interface MandiPriceRecord {
  id: string;
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  arrivalDate: string; // YYYY-MM-DD
  minPrice: number;    // INR per Quintal (100 kg)
  maxPrice: number;    // INR per Quintal
  modalPrice: number;  // INR per Quintal (the most common trading price)
  pricePerKg: number;  // Derived: modalPrice / 100
  isLive: boolean;     // true if fetched from live API, false if verified benchmark/cache
  source: string;      // 'Agmarknet / Data.gov.in Live APMC' or 'Agmarknet Benchmark Archive'
  freshnessStatus: DataFreshness;
  cachedAt?: string;
  fromCache?: boolean;
}

export interface PriceComparisonSummary {
  commodity: string;
  marketsCount: number;
  highestMarket: {
    market: string;
    district: string;
    modalPrice: number;
    pricePerKg: number;
  };
  lowestMarket: {
    market: string;
    district: string;
    modalPrice: number;
    pricePerKg: number;
  };
  averageModalPrice: number;
  priceSpread: number; // highest - lowest
}

export interface MandiFilterParams {
  state?: string;
  district?: string;
  commodity?: string;
  market?: string;
  limit?: number;
}

export interface MandiSummaryResponse {
  records: MandiPriceRecord[];
  total: number;
  lastUpdated: string;
  isLiveFeed: boolean;
  provider: string;
  notice: string;
  freshnessSummary?: {
    todayCount: number;
    recentCount: number;
    staleCount: number;
  };
  comparison?: PriceComparisonSummary;
}

export interface IMarketDataProvider {
  id: string;
  name: string;
  isConfigured(): boolean;
  getSetupInstructions(): string;
  fetchPrices(params: MandiFilterParams): Promise<{
    records: MandiPriceRecord[];
    isLive: boolean;
    sourceNotice: string;
  }>;
}
