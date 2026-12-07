import {
  REVIEW_TYPES,
  SUPPORTED_LANGUAGES,
  type ReviewRequestPayload,
  type ReviewType,
  type SupportedLanguage,
} from "@/types/review";

export const MAX_CODE_LENGTH = 15_000;
export const MAX_CONTEXT_LENGTH = 2_000;

export interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: ReviewRequestPayload;
}

export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return (
    typeof value === "string" &&
    (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
  );
}

export function isValidReviewType(value: unknown): value is ReviewType {
  return (
    typeof value === "string" &&
    (REVIEW_TYPES as readonly string[]).includes(value)
  );
}

export function validateReviewRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid request payload." };
  }

  const payload = body as Record<string, unknown>;
  const { code, language, reviewType, context } = payload;

  if (typeof code !== "string" || code.trim().length === 0) {
    return {
      valid: false,
      error: "Source code cannot be empty. Please paste or write some code to review.",
    };
  }

  if (code.length > MAX_CODE_LENGTH) {
    return {
      valid: false,
      error: `Source code exceeds the maximum limit of ${MAX_CODE_LENGTH.toLocaleString()} characters (currently ${code.length.toLocaleString()}).`,
    };
  }

  if (!isSupportedLanguage(language)) {
    return {
      valid: false,
      error: `Unsupported programming language. Supported languages: ${SUPPORTED_LANGUAGES.join(", ")}.`,
    };
  }

  if (!isValidReviewType(reviewType)) {
    return {
      valid: false,
      error: `Invalid review type. Valid types: ${REVIEW_TYPES.join(", ")}.`,
    };
  }

  let sanitizedContext = "";
  if (context !== undefined && context !== null) {
    if (typeof context !== "string") {
      return { valid: false, error: "Additional context must be a string." };
    }
    if (context.length > MAX_CONTEXT_LENGTH) {
      return {
        valid: false,
        error: `Additional context exceeds ${MAX_CONTEXT_LENGTH.toLocaleString()} characters.`,
      };
    }
    sanitizedContext = context.trim();
  }

  return {
    valid: true,
    data: {
      code,
      language,
      reviewType,
      context: sanitizedContext || undefined,
    },
  };
}
