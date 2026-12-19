import { IMarketDataProvider, MandiFilterParams, MandiPriceRecord } from "@/types/mandi";
import { evaluateFreshness, normalizeDate } from "./utils";

/**
 * Live Market Data Provider using Open Government Data (OGD) Platform India & Agmarknet
 * Resource: Current Daily Price of Various Commodities from Various Markets (Mandi)
 * API Endpoint: https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070
 */
export class DataGovInMandiProvider implements IMarketDataProvider {
  public readonly id = "data-gov-in";
  public readonly name = "Agmarknet via Data.gov.in Live API";
  private readonly defaultEndpoint = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
  private readonly requestTimeoutMs = 10000; // 10 seconds timeout

  public isConfigured(): boolean {
    const key = process.env.DATA_GOV_IN_API_KEY;
    return Boolean(
      key &&
      key.trim().length > 0 &&
      key !== "your-data-gov-in-api-key-optional" &&
      key !== "YOUR_DATA_GOV_IN_API_KEY_HERE"
    );
  }

  public getSetupInstructions(): string {
    return (
      "Register at https://data.gov.in to obtain a free API key. " +
      "Request access to the Agmarknet Mandi Daily Prices dataset (Resource ID: 9ef84268-d588-465a-a308-a864a43d0070). " +
      "Add DATA_GOV_IN_API_KEY=your_key_here to .env.local."
    );
  }

  public async fetchPrices(params: MandiFilterParams): Promise<{
    records: MandiPriceRecord[];
    isLive: boolean;
    sourceNotice: string;
  }> {
    const apiKey = process.env.DATA_GOV_IN_API_KEY;

    if (!this.isConfigured() || !apiKey) {
      throw new Error("Data.gov.in API key is not configured");
    }

    const state = params.state || "West Bengal";
    const queryParams = new URLSearchParams({
      "api-key": apiKey.trim(),
      format: "json",
      limit: String(params.limit || 50),
    });

    if (state && state !== "All States" && state !== "সমস্ত রাজ্য") {
      queryParams.set("filters[state]", state);
    }
    if (params.district && params.district.trim() !== "") {
      queryParams.set("filters[district]", params.district.trim());
    }
    if (params.commodity && params.commodity.trim() !== "") {
      queryParams.set("filters[commodity]", params.commodity.trim());
    }
    if (params.market && params.market.trim() !== "") {
      queryParams.set("filters[market]", params.market.trim());
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.requestTimeoutMs);

    try {
      const response = await fetch(`${this.defaultEndpoint}?${queryParams.toString()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Data.gov.in API responded with HTTP status ${response.status}`);
      }

      const json = await response.json();
      const rawRecords: any[] = json.records || [];

      if (!Array.isArray(rawRecords) || rawRecords.length === 0) {
        return {
          records: [],
          isLive: true,
          sourceNotice: "No APMC trading records found matching the requested filters from Agmarknet today.",
        };
      }

      const records: MandiPriceRecord[] = rawRecords.map((r: any, idx: number) => {
        const rawModal = Number(r.modal_price) || 0;
        const rawMin = Number(r.min_price) || rawModal;
        const rawMax = Number(r.max_price) || rawModal;
        const arrivalDate = normalizeDate(r.arrival_date || new Date().toISOString().split("T")[0]);
        const freshness = evaluateFreshness(r.arrival_date || arrivalDate);

        return {
          id: `datagov-${idx}-${(r.market || "mkt").toLowerCase().replace(/\s+/g, "-")}`,
          state: r.state || state,
          district: r.district || "",
          market: r.market || "",
          commodity: r.commodity || "",
          variety: r.variety || "Common",
          grade: r.grade || "FAQ",
          arrivalDate,
          minPrice: rawMin,
          maxPrice: rawMax,
          modalPrice: rawModal,
          pricePerKg: Number((rawModal / 100).toFixed(2)),
          isLive: true,
          source: "Agmarknet via Data.gov.in Live APMC API",
          freshnessStatus: freshness,
          fromCache: false,
        };
      });

      return {
        records,
        isLive: true,
        sourceNotice: `Real-time APMC Mandi feeds retrieved live from Agmarknet / Ministry of Agriculture, Govt. of India.`,
      };
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        throw new Error("Data.gov.in API request timed out after 10 seconds");
      }
      throw err;
    }
  }
}

