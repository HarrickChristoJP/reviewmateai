import { NextRequest, NextResponse } from "next/server";
import {
  buildUserPrompt,
  getGeminiClient,
  REVIEW_SYSTEM_PROMPT,
} from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateReviewRequest } from "@/lib/validation";

export const runtime = "nodejs";

function getClientIdentifier(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "local-client";
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);

  if (raw === "MISSING_API_KEY") {
    return {
      status: 503,
      message:
        "Gemini API key is not configured on the server. Please set GEMINI_API_KEY in your environment variables.",
    };
  }

  const lower = raw.toLowerCase();
  if (lower.includes("api key") || lower.includes("unauthorized") || lower.includes("401") || lower.includes("403")) {
    return {
      status: 401,
      message:
        "The configured Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY.",
    };
  }

  if (lower.includes("429") || lower.includes("quota") || lower.includes("rate limit") || lower.includes("resource_exhausted")) {
    return {
      status: 429,
      message:
        "AI service rate limit or quota exceeded. Please wait a moment and try again.",
    };
  }

  return {
    status: 502,
    message:
      "Failed to generate code review from the AI service. Please try again shortly.",
  };
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIdentifier(req);
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSeconds ?? 60} seconds before submitting another review.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds ?? 60),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = validateReviewRequest(body);
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error ?? "Invalid request." },
        { status: 400 }
      );
    }

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const mapped = mapGeminiError(err);
      return NextResponse.json(
        { error: mapped.message },
        { status: mapped.status }
      );
    }

    const userPrompt = buildUserPrompt(validation.data);
    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    let responseStream;
    try {
      responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: REVIEW_SYSTEM_PROMPT,
          temperature: 0.2,
          abortSignal: req.signal,
        },
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return NextResponse.json(
        { error: mapped.message },
        { status: mapped.status }
      );
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            if (req.signal.aborted) {
              break;
            }
            const text = chunk.text;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (streamErr) {
          if (req.signal.aborted) {
            controller.close();
            return;
          }
          const mapped = mapGeminiError(streamErr);
          controller.enqueue(
            encoder.encode(`\n\n[REVIEWMATE_ERROR]: ${mapped.message}`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected server error occurred while processing your request." },
      { status: 500 }
    );
  }
}
