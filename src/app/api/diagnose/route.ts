import { NextRequest, NextResponse } from "next/server";
import { DiagnosisRequestSchema } from "@/lib/validations/diagnosis.schema";
import { diagnoseCropLeaf } from "@/services/gemini";
import { validateImagePayload } from "@/services/image-validation";
import { saveDiagnosisToSupabase } from "@/services/supabase";
import { createClient } from "@/lib/supabase/server";
import { diagnoseRateLimiter, getClientIp } from "@/lib/rate-limiter";
import { toApiErrorResponse } from "@/lib/errors";
import { logger } from "@/lib/logger";

const MAX_REQUEST_BYTES = 14 * 1024 * 1024; // 14 MB (accounts for base64 + JSON envelope around 10 MB image)

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    // 1. Rate limiting
    const ip = getClientIp(req.headers);
    const rateLimit = diagnoseRateLimiter.check(ip);
    if (!rateLimit.isAllowed) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message:
              "অনুরোধের সীমা অতিক্রম করেছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন। (Rate limit exceeded.)",
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateLimit.resetMs / 1000).toString(),
          },
        }
      );
    }

    // 2. Enforce max HTTP body size before parsing
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (contentLength > MAX_REQUEST_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PAYLOAD_TOO_LARGE",
            message: "ছবির আকার অনুমোদিত সীমার (10 MB) বেশি। (Payload too large.)",
          },
        },
        { status: 413 }
      );
    }

    const rawBody = await req.json();

    // 3. Validate request structure with Zod
    const validated = DiagnosisRequestSchema.parse(rawBody);
    const { image, mimeType, cropHint, language } = validated;

    // 4. Validate image payload (magic bytes, size bounds, MIME match)
    const imageValidation = validateImagePayload(image, mimeType);
    if (!imageValidation.isValid || !imageValidation.pureBase64) {
      logger.warn("Crop diagnosis rejected due to invalid image payload", {
        service: "api/diagnose",
        reason: imageValidation.error,
        mimeType,
      });
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_IMAGE_PAYLOAD",
            message: imageValidation.error || "Invalid image payload",
          },
        },
        { status: 400 }
      );
    }

    // 5. Derive user strictly from server-side Supabase session (never trust x-user-id header)
    let userId: string | undefined;
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id;
    } catch {
      userId = undefined;
    }

    const guestSessionId = req.headers.get("x-guest-session-id")?.slice(0, 100) || undefined;

    logger.info("Initiating crop leaf diagnosis", {
      service: "api/diagnose",
      cropHint,
      language,
      isGuest: !userId,
      hasSession: Boolean(guestSessionId),
    });

    // 6. Execute AI Diagnosis via Gemini Vision Engine (pure base64 without data URL prefix)
    const result = await diagnoseCropLeaf(
      imageValidation.pureBase64,
      imageValidation.mimeType || mimeType,
      cropHint,
      language
    );

    // 7. Asynchronously persist diagnosis record to Supabase (non-blocking)
    saveDiagnosisToSupabase(result, userId, guestSessionId).catch((err) =>
      logger.warn("Async Supabase diagnosis logging notice", { service: "api/diagnose" }, err)
    );

    const durationMs = Date.now() - startTime;
    logger.info("Crop diagnosis completed", {
      service: "api/diagnose",
      severity: result.condition.severity,
      confidence: result.condition.confidence,
      isLiveVerified: Boolean(result.isLiveVerified),
      durationMs,
    });

    return NextResponse.json(
      {
        ...result,
        isSampleData: !result.isLiveVerified,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error: unknown) {
    logger.error("Diagnosis route exception caught", { service: "api/diagnose", durationMs: Date.now() - startTime }, error);
    return toApiErrorResponse(error);
  }
}
