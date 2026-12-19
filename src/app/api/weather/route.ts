import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  MAIN_CITIES,
  fetchCityWeather,
  fetchAllMainCitiesWeather,
  fetchLiveWeather,
} from "@/services/weather";
import { weatherRateLimiter, getClientIp } from "@/lib/rate-limiter";
import { logger } from "@/lib/logger";

const WeatherQuerySchema = z.object({
  city: z.string().max(80).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rateLimit = weatherRateLimiter.check(ip);
    if (!rateLimit.isAllowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again shortly.", code: "RATE_LIMITED" },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateLimit.resetMs / 1000).toString(),
          },
        }
      );
    }

    const { searchParams } = new URL(request.url);
    const parsed = WeatherQuerySchema.safeParse({
      city: searchParams.get("city") ?? undefined,
      lat: searchParams.get("lat") ?? undefined,
      lon: searchParams.get("lon") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid weather query parameters", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { city: cityParam, lat, lon } = parsed.data;
    const cities = await fetchAllMainCitiesWeather();

    let primaryReport;

    if (lat !== undefined && lon !== undefined) {
      const customResult = await fetchLiveWeather(lat, lon, "Local Field Zone");
      primaryReport = {
        city: {
          id: "custom",
          nameEn: "Local Field Zone",
          nameBn: "স্থানীয় খামার অঞ্চল",
          nameHi: "स्थानीय कृषि क्षेत्र",
          state: "West Bengal",
          region: "West Bengal" as const,
          lat,
          lon,
        },
        forecast: customResult.forecast,
        advisory: customResult.advisory,
      };
    } else if (cityParam) {
      const found = cities.find(
        (c) =>
          c.city.id.toLowerCase() === cityParam.toLowerCase() ||
          c.city.nameEn.toLowerCase().includes(cityParam.toLowerCase())
      );
      primaryReport = found || (await fetchCityWeather(cityParam));
    } else {
      primaryReport = cities.find((c) => c.city.id === "kolkata") || cities[0];
    }

    return NextResponse.json({
      forecast: primaryReport.forecast,
      advisory: primaryReport.advisory,
      selectedCity: primaryReport.city,
      cities,
    });
  } catch (error: unknown) {
    logger.error("Weather API error", { service: "api/weather" }, error);

    const fallbackCity = MAIN_CITIES[0];
    const fallback = await fetchCityWeather(fallbackCity.id);

    return NextResponse.json({
      forecast: fallback.forecast,
      advisory: fallback.advisory,
      selectedCity: fallback.city,
      cities: [fallback],
      isFallback: true,
    });
  }
}
