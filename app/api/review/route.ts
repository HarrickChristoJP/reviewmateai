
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

  return req.headers.get("x-real-ip") ?? "unknown-client";
}

function getErrorDetails(error: unknown): {
  message: string;
  status?: number;
  code: string;
} {
  const details =
    typeof error === "object" && error !== null
      ? (error as Record<string, unknown>)
      : {};

  const message =
    error instanceof Error
      ? error.message
      : typeof details.message === "string"
        ? details.message
        : String(error);

  const status =
    typeof details.status === "number"
      ? details.status
      : typeof details.statusCode === "number"
        ? details.statusCode
        : undefined;

  const code =
    typeof details.code === "string"
      ? details.code
      : "";

  return { message, status, code };
}

function logServerError(
  stage: string,
  error: unknown,
  requestId: string
) {
  const details = getErrorDetails(error);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  const safeMessage = apiKey
    ? details.message.split(apiKey).join("[REDACTED]")
    : details.message;

  console.error(`[ReviewMate] ${stage} failed:`, {
    requestId,
    name: error instanceof Error ? error.name : "UnknownError",
    message: safeMessage,
    status: details.status,
    code: details.code,
  });
}

function mapGeminiError(error: unknown): {
  status: number;
  message: string;
} {
  const details = getErrorDetails(error);
  const lower = details.message.toLowerCase();
  const code = details.code.toLowerCase();

  if (details.message === "MISSING_API_KEY") {
    return {
      status: 503,
      message: "Gemini API key is not configured on the server.",
    };
  }

  if (
    details.status === 429 ||
    code.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit") ||
    lower.includes("resource_exhausted")
  ) {
    return {
      status: 429,
      message: "Gemini API quota or rate limit exceeded. Please try again later.",
    };
  }

  if (details.status === 503) {
    return {
      status: 503,
      message: "Gemini is temporarily unavailable. Please try again shortly.",
    };
  }

  if (
    details.status === 401 ||
    details.status === 403 ||
    lower.includes("api key not valid") ||
    lower.includes("unauthorized") ||
    lower.includes("permission denied")
  ) {
    return {
      status: 502,
      message: "Gemini authentication failed. Please verify the server API key and permissions.",
    };
  }

  if (
    details.status === 404 ||
    lower.includes("model not found") ||
    lower.includes("not supported for generatecontent")
  ) {
    return {
      status: 502,
      message: "The configured Gemini model is unavailable. Please check GEMINI_MODEL.",
    };
  }

  return {
    status: 502,
    message: "Failed to generate code review from Gemini. Please try again shortly.",
  };
}

export async function POST(req: NextRequest) {
  const requestId =
    req.headers.get("x-vercel-id") ?? "unknown-request";

  try {
    // 1. Check rate limit
    const clientIp = getClientIdentifier(req);
    const rate = checkRateLimit(clientIp);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${
            rate.retryAfterSeconds ?? 60
          } seconds before trying again.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds ?? 60),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // 2. Parse request body
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    // 3. Validate request
    const validation = validateReviewRequest(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error ?? "Invalid request." },
        { status: 400 }
      );
    }

    // 4. Initialize Gemini client
    let ai;

    try {
      ai = getGeminiClient();
    } catch (error) {
      const mapped = mapGeminiError(error);
      logServerError("Gemini initialization", error, requestId);

      return NextResponse.json(
        { error: mapped.message },
        { status: mapped.status }
      );
    }

    // 5. Prepare prompt and model
    const userPrompt = buildUserPrompt(validation.data);

    const modelName =
      process.env.GEMINI_MODEL?.trim() ||
      "gemini-3.5-flash-lite";

    // 6. Handle request cancellation
    const abortController = new AbortController();

    const handleRequestAbort = () => {
      abortController.abort();
    };

    req.signal.addEventListener(
      "abort",
      handleRequestAbort,
      { once: true }
    );

    if (req.signal.aborted) {
      abortController.abort();
    }

    // 7. Generate Gemini response
    let responseStream;

    try {
      console.info("[ReviewMate] Starting Gemini request:", {
        requestId,
        model: modelName,
      });

      responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: REVIEW_SYSTEM_PROMPT,
          abortSignal: abortController.signal,
        },
      });
    } catch (error) {
      req.signal.removeEventListener(
        "abort",
        handleRequestAbort
      );

      logServerError("Gemini generation", error, requestId);

      const mapped = mapGeminiError(error);

      return NextResponse.json(
        { error: mapped.message },
        {
          status: mapped.status,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // 8. Stream the response to frontend
    const encoder = new TextEncoder();
    let cancelled = false;

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            if (
              cancelled ||
              abortController.signal.aborted
            ) {
              break;
            }

            const text = chunk.text;

            if (text) {
              controller.enqueue(
                encoder.encode(text)
              );
            }
          }

          if (!cancelled) {
            controller.close();
          }
        } catch (error) {
          if (
            cancelled ||
            abortController.signal.aborted
          ) {
            return;
          }

          logServerError(
            "Gemini streaming",
            error,
            requestId
          );

          const mapped = mapGeminiError(error);

          try {
            controller.enqueue(
              encoder.encode(
                `\n\n[REVIEWMATE_ERROR]: ${mapped.message}`
              )
            );

            controller.close();
          } catch {
            // The client may have disconnected.
          }
        } finally {
          req.signal.removeEventListener(
            "abort",
            handleRequestAbort
          );
        }
      },

      cancel() {
        cancelled = true;
        abortController.abort();

        req.signal.removeEventListener(
          "abort",
          handleRequestAbort
        );
      },
    });

    // 9. Return streaming response
    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    logServerError("Review API", error, requestId);

    return NextResponse.json(
      {
        error: "An unexpected server error occurred while processing your request.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
