import { z } from "zod";
import { groq, GROQ_MODEL } from "./client";

// ─── Error types ─────────────────────────────────────────────────────────────

export class LLMValidationError extends Error {
  constructor(
    message: string,
    public readonly zodErrors: z.ZodError,
    public readonly rawResponse: string
  ) {
    super(message);
    this.name = "LLMValidationError";
  }
}

export class LLMNetworkError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "LLMNetworkError";
  }
}

// ─── Options ─────────────────────────────────────────────────────────────────

interface CallLLMOptions {
  /** Number of retry attempts on validation failure (default: 2) */
  retries?: number;
  /** Sampling temperature (default: 0.2 for deterministic JSON) */
  temperature?: number;
}

// ─── Core wrapper ─────────────────────────────────────────────────────────────

/**
 * Calls the Groq LLM with a system+user prompt, parses the response as JSON,
 * validates it against a Zod schema, and retries up to `retries` times on
 * validation failure — injecting the specific Zod error paths into the retry
 * prompt so the model can correct only the failing fields.
 *
 * @throws {LLMValidationError} if schema validation fails after all retries
 * @throws {LLMNetworkError}    if the Groq API call fails
 */
export async function callLLM<T>(
  prompt: { system: string; user: string },
  schema: z.ZodType<T>,
  options: CallLLMOptions = {}
): Promise<T> {
  const { retries = 2, temperature = 0.2 } = options;

  let currentUser = prompt.user;
  let lastZodError: z.ZodError | null = null;
  let lastRaw = "";

  for (let attempt = 0; attempt <= retries; attempt++) {
    // On retry, inject the Zod errors into the user message
    if (attempt > 0 && lastZodError) {
      const errorPaths = lastZodError.errors
        .map((e) => `  - ${e.path.join(".")}: ${e.message}`)
        .join("\n");

      currentUser =
        `Your previous response failed JSON schema validation. ` +
        `Fix ONLY the following fields and return the corrected complete JSON:\n\n` +
        `VALIDATION ERRORS:\n${errorPaths}\n\n` +
        `ORIGINAL REQUEST:\n${prompt.user}`;
    }

    let rawContent = "";
    try {
      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        temperature,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: currentUser },
        ],
      });

      rawContent = completion.choices[0]?.message?.content ?? "";
      lastRaw = rawContent;
    } catch (err) {
      throw new LLMNetworkError(
        `Groq API call failed: ${err instanceof Error ? err.message : String(err)}`,
        err
      );
    }

    // Parse JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      // Treat malformed JSON as a validation failure and retry
      lastZodError = new z.ZodError([
        {
          code: "custom",
          path: ["root"],
          message: `Response was not valid JSON. Raw: ${rawContent.slice(0, 200)}`,
        },
      ]);
      continue;
    }

    // Validate with Zod
    const result = schema.safeParse(parsed);
    if (result.success) {
      return result.data;
    }

    lastZodError = result.error;
  }

  // All retries exhausted
  throw new LLMValidationError(
    `LLM response failed schema validation after ${retries + 1} attempts.`,
    lastZodError!,
    lastRaw
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns a user-friendly error message for display in the UI. */
export function getLLMErrorMessage(err: unknown): string {
  if (err instanceof LLMValidationError) {
    return "The AI returned an unexpected response format. Please try again.";
  }
  if (err instanceof LLMNetworkError) {
    return "Could not reach the AI service. Please check your connection and try again.";
  }
  return "An unexpected error occurred. Please try again.";
}
