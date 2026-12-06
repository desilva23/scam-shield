import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { geminiKey, geminiModels } from "../server/config";
import { AiProviderError, AiResponseError, AiUnavailableError } from "./errors";

// The one place the app talks to Google Gemini, through Google's official
// SDK. It asks for JSON that follows a schema, and turns the SDK's failures
// into the app's own error types, whose messages are safe to log. A model
// that is out of quota or unavailable passes the request to the next one.

export interface GeminiRequest {
  system: string;
  prompt: string;
  /** The JSON Schema the reply must follow. */
  jsonSchema: object;
  /** One deadline for the whole request, however many models it takes. */
  signal: AbortSignal;
}

/** Room for a full assessment; thinking tokens count against it too. */
const MAX_OUTPUT_TOKENS = 3072;
/** Low, so the same message gets much the same explanation each time. */
const TEMPERATURE = 0.2;
const MAX_LOGGED_CHARS = 200;
/** Out of quota, overloaded or not found: worth asking the next model. Anything else isn't. */
const PASS_ON_STATUSES = new Set([404, 429, 500, 503]);

async function generate(client: GoogleGenAI, model: string, request: GeminiRequest) {
  const { system, prompt, jsonSchema, signal } = request;
  try {
    const response = await client.models.generateContent({
      model,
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
    if (!response.text) throw new AiResponseError(`${model} returned no text`);
    return response.text;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const message = `${model} ${String(error.status)}: ${error.message}`;
    throw new AiProviderError(message.slice(0, MAX_LOGGED_CHARS), error.status);
  }
}

async function firstAnswer(
  client: GoogleGenAI,
  [model, ...rest]: readonly [string, ...string[]],
  request: GeminiRequest,
): Promise<string> {
  try {
    return await generate(client, model, request);
  } catch (error) {
    const [next, ...later] = rest;
    const passOn = error instanceof AiProviderError && PASS_ON_STATUSES.has(error.status);
    if (next === undefined || !passOn) throw error;
    return firstAnswer(client, [next, ...later], request);
  }
}

export async function geminiJson(request: GeminiRequest): Promise<string> {
  const apiKey = geminiKey();
  if (!apiKey) throw new AiUnavailableError("GEMINI_API_KEY is not set");
  return firstAnswer(new GoogleGenAI({ apiKey }), geminiModels(), request);
}
