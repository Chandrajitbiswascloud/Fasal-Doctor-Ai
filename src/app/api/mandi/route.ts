import { NextRequest, NextResponse } from "next/server";
import { MandiQuerySchema } from "@/lib/validations/mandi.schema";
import { fetchMandiPrices } from "@/services/mandi";
import { mandiRateLimiter, getClientIp } from "@/lib/rate-limiter";
import { toApiErrorResponse } from "@/lib/errors";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rateLimit = mandiRateLimiter.check(ip);
    if (!rateLimit.isAllowed) {
      return NextResponse.json(
        {
          error: "অনুরোধের সীমা অতিক্রম করেছে। কিছুক্ষণ পর চেষ্টা করুন। (Rate limit exceeded.)",
          code: "RATE_LIMITED",
        },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateLimit.resetMs / 1000).toString(),
          },
        }
      );
    }

    const url = new URL(req.url);
    const rawQuery = {
      state: url.searchParams.get("state") || "West Bengal",
      district: url.searchParams.get("district") || undefined,
      commodity: url.searchParams.get("commodity") || undefined,
      market: url.searchParams.get("market") || undefined,
      limit: url.searchParams.get("limit") || 50,
    };

    const { state, district, commodity, market, limit } = MandiQuerySchema.parse(rawQuery);
    const response = await fetchMandiPrices({ state, district, commodity, market, limit });

    return NextResponse.json({
      ...response,
      isBenchmarkData: !response.isLiveFeed,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    logger.error("Mandi API route error", { service: "api/mandi" }, error);
    return toApiErrorResponse(error);
  }
}
