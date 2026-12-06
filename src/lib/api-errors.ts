// Error codes shared by the API route and the browser. The server sends only a
// code, never free text, so nothing about the request or the model leaks, and
// the browser owns every message the reader sees.

import * as z from "./zod";

const API_ERROR_CODES = [
  // Sent by the server.
  "CROSS_SITE",
  "UNSUPPORTED_MEDIA_TYPE",
  "TOO_LARGE",
  "INVALID_INPUT",
  "RATE_LIMITED",
  "INTERNAL",
  // Raised only in the browser.
  "RESPONSE_INVALID",
  "TIMEOUT",
  "CANCELLED",
  "NETWORK",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export const ApiErrorBodySchema = z.object({ error: z.enum(API_ERROR_CODES) });

/** HTTP status for each code the server sends. */
export const STATUS_FOR = {
  CROSS_SITE: 403,
  UNSUPPORTED_MEDIA_TYPE: 415,
  TOO_LARGE: 413,
  INVALID_INPUT: 400,
  RATE_LIMITED: 429,
  INTERNAL: 500,
} as const satisfies Partial<Record<ApiErrorCode, number>>;

/** What the reader is told for each code: the problem, then what to do. */
export const API_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  CROSS_SITE: "This check has to be run from the Scam Shield page itself.",
  UNSUPPORTED_MEDIA_TYPE: "The page sent something the server can't read. Reload and try again.",
  TOO_LARGE: "That text is too long. Paste only the suspicious part and try again.",
  INVALID_INPUT: "Paste some text to check, up to 5,000 characters.",
  RATE_LIMITED: "Too many checks in a short time. Wait a minute, then try again.",
  INTERNAL: "Something went wrong on our side. Try again in a moment.",
  RESPONSE_INVALID: "The answer from the server didn't look right, so it wasn't shown. Try again.",
  TIMEOUT: "The check took too long. Try again.",
  CANCELLED: "The check was cancelled.",
  NETWORK: "Couldn't reach Scam Shield. Check your connection and try again.",
};

/** Server side: the response for a failure, carrying only its code. */
export function errorResponse(code: keyof typeof STATUS_FOR, headers?: HeadersInit): Response {
  return Response.json({ error: code }, { status: STATUS_FOR[code], headers });
}
