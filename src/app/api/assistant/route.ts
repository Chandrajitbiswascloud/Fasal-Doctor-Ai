import { NextRequest, NextResponse } from "next/server";
import { AssistantRequestSchema } from "@/lib/validations/assistant.schema";
import { assistantService } from "@/services/assistant";
import { assistantRateLimiter, getClientIp } from "@/lib/rate-limiter";
import { createClient } from "@/lib/supabase/server";
import {
  createOrGetAssistantConversation,
  saveAssistantMessage,
  fetchAssistantMessages,
  listUserConversations,
} from "@/services/supabase";
import { logger } from "@/lib/logger";

const MAX_BODY_BYTES = 64 * 1024; // 64 KB

async function getAuthenticatedUser() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    // 1. Client Identifier & Rate Limiting
    const ip = getClientIp(req.headers);
    const rateLimitResult = assistantRateLimiter.check(ip);

    if (!rateLimitResult.isAllowed) {
      return NextResponse.json(
        {
          error:
            "অনুরোধের সীমা অতিক্রম করেছে। অনুগ্রহ করে ১ মিনিট পর পুনরায় চেষ্টা করুন। (Rate limit exceeded. Please wait a minute before sending more queries).",
          code: "RATE_LIMITED",
          resetMs: rateLimitResult.resetMs,
        },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil(rateLimitResult.resetMs / 1000).toString(),
          },
        }
      );
    }

    // 2. Enforce max request size
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "অনুরোধের আকার খুব বড়। (Payload too large)", code: "PAYLOAD_TOO_LARGE" },
        { status: 413 }
      );
    }

    // 3. Body Parsing & Validation
    const rawBody = await req.json();
    const validated = AssistantRequestSchema.safeParse(rawBody);

    if (!validated.success) {
      return NextResponse.json(
        {
          error:
            "অবৈধ প্রশ্ন বা তথ্য। বার্তা ১ থেকে ১০০০ অক্ষরের মধ্যে হওয়া আবশ্যক। (Invalid request payload)",
          code: "VALIDATION_ERROR",
          details: validated.error.format(),
        },
        { status: 400 }
      );
    }

    const { message, conversationId, language, diagnosisContext, history } = validated.data;

    // 4. Optional Authentication Check
    const user = await getAuthenticatedUser();
    let activeConversationId = conversationId;

    if (user && (!activeConversationId || activeConversationId.trim() === "")) {
      const snippet = message.slice(0, 30);
      const title = diagnosisContext ? `${diagnosisContext.cropName}: ${snippet}...` : `${snippet}...`;
      const conv = await createOrGetAssistantConversation(user.id, title, language);
      if (conv) {
        activeConversationId = conv.id;
      }
    }

    // 5. Generate AI Response with Agricultural Grounding
    const assistantResult = await assistantService.generateAssistantResponse({
      message,
      conversationId: activeConversationId,
      language,
      diagnosisContext,
      history,
    });

    // 6. Asynchronous persistence for authenticated users
    if (user && activeConversationId) {
      saveAssistantMessage(activeConversationId, "user", message).catch((err) =>
        logger.warn("Async user message save warning", { service: "api/assistant" }, err)
      );
      saveAssistantMessage(activeConversationId, "assistant", assistantResult.message).catch((err) =>
        logger.warn("Async assistant message save warning", { service: "api/assistant" }, err)
      );
    }

    return NextResponse.json(assistantResult, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err: unknown) {
    logger.error("Assistant API unhandled exception", { service: "api/assistant" }, err);
    return NextResponse.json(
      {
        error: "কৃষি সাথী সার্ভারের সাথে যোগাযোগে সমস্যা হয়েছে। কিছুক্ষণ পর পুনরায় চেষ্টা করুন।",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");
    const list = searchParams.get("list");

    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    if (list === "true") {
      const conversations = await listUserConversations(user.id);
      return NextResponse.json({ conversations }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    if (conversationId) {
      // Verify conversation belongs to the authenticated user via RLS-scoped server client
      const supabase = await createClient();
      const { data: conv } = await supabase
        .from("assistant_conversations")
        .select("id")
        .eq("id", conversationId)
        .eq("user_id", user.id)
        .single();

      if (!conv) {
        return NextResponse.json(
          { error: "Conversation not found", code: "NOT_FOUND" },
          { status: 404 }
        );
      }

      const messages = await fetchAssistantMessages(conversationId);
      return NextResponse.json({ messages }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    return NextResponse.json(
      { error: "conversationId query parameter is required", code: "BAD_REQUEST" },
      { status: 400 }
    );
  } catch (err: unknown) {
    logger.error("Assistant GET error", { service: "api/assistant" }, err);
    return NextResponse.json(
      { error: "Failed to retrieve conversation records", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
