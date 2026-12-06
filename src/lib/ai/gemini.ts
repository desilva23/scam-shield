import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { geminiKey, geminiModel } from "../server/config";
import { AiProviderError, AiResponseError, AiUnavailableError } from "./errors";

// The one place the app talks to Google Gemini, through Google's official
// SDK. It asks for JSON that follows a schema, and turns the SDK's failures
// into the app's own error types, whose messages are safe to log.

export interface GeminiRequest {
  system: string;
  prompt: string;
  /** The JSON Schema the reply must follow. */
  jsonSchema: object;
  signal: AbortSignal;
}

/** Room for a full assessment; thinking tokens count against it too. */
const MAX_OUTPUT_TOKENS = 4096;
/** Low, so the same message gets much the same explanation each time. */
const TEMPERATURE = 0.2;
const MAX_LOGGED_CHARS = 200;

export async function geminiJson({ system, prompt, jsonSchema, signal }: GeminiRequest) {
  const apiKey = geminiKey();
  if (!apiKey) throw new AiUnavailableError("GEMINI_API_KEY is not set");
  try {
    const response = await new GoogleGenAI({ apiKey }).models.generateContent({
      model: geminiModel(),
      contents: prompt,
      config: {
        systemInstruction: system,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        temperature: TEMPERATURE,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        // Judging a message needs a little reasoning, not a long deliberation.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: signal,
      },
    });
    if (!response.text) throw new AiResponseError("Gemini returned no text");
    return response.text;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const message = error.message.slice(0, MAX_LOGGED_CHARS);
    throw new AiProviderError(`Gemini ${String(error.status)}: ${message}`, error.status);
  }
}
