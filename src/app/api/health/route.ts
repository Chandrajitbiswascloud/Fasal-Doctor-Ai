import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { healthRateLimiter, getClientIp } from "@/lib/rate-limiter";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req.headers);
  const rateLimit = healthRateLimiter.check(ip);
  if (!rateLimit.isAllowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": Math.ceil(rateLimit.resetMs / 1000).toString() } }
    );
  }

  const startTime = Date.now();
  const checks: Record<string, { status: "ok" | "warning" | "error"; message?: string }> = {};

  // 1. AI Service Configuration Check
  const geminiKey = process.env.GEMINI_API_KEY;
  const hasGeminiKey =
    Boolean(geminiKey) &&
    geminiKey !== "YOUR_GEMINI_API_KEY_HERE" &&
    geminiKey !== "your-gemini-api-key-here" &&
    geminiKey !== "mock-key";

  checks.ai_engine = {
    status: hasGeminiKey ? "ok" : "warning",
    message: hasGeminiKey
      ? "Live AI diagnosis configured"
      : "Unconfigured — serving labeled sample/reference data",
  };

  // 2. Supabase Database Connectivity Check
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const hasSupabaseUrl =
    Boolean(supabaseUrl) &&
    !supabaseUrl?.includes("your-project.supabase.co") &&
    !supabaseUrl?.includes("YOUR_SUPABASE_PROJECT_URL_HERE");

  if (!hasSupabaseUrl) {
    checks.database = {
      status: "warning",
      message: "Database URL unconfigured — operating in local fallback mode",
    };
  } else {
    try {
      const supabase = await createClient();
      const { error } = await supabase.from("crops").select("id").limit(1);
      checks.database = error
        ? { status: "warning", message: "Database connectivity check returned a warning" }
        : { status: "ok", message: "Connected to database" };
    } catch {
      checks.database = {
        status: "warning",
        message: "Database connection unavailable",
      };
    }
  }

  // 3. Mandi Market Provider Check
  const dataGovKey = process.env.DATA_GOV_IN_API_KEY;
  const hasDataGovKey =
    Boolean(dataGovKey) &&
    dataGovKey !== "YOUR_DATA_GOV_IN_API_KEY_HERE" &&
    dataGovKey !== "your-data-gov-in-api-key-optional";

  checks.market_provider = {
    status: "ok",
    message: hasDataGovKey
      ? "Live market provider configured"
      : "Operating with labeled benchmark APMC provider",
  };

  const isHealthy = Object.values(checks).every((c) => c.status !== "error");
  const responseTimeMs = Date.now() - startTime;

  const payload = {
    status: isHealthy ? "healthy" : "degraded",
    app: "Fasal Doctor",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    responseTimeMs,
    checks,
  };

  logger.info("Health check executed", {
    service: "health-check",
    status: payload.status,
    durationMs: responseTimeMs,
  });

  return NextResponse.json(payload, {
    status: isHealthy ? 200 : 503,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
