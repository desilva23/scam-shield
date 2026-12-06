import { geminiKey } from "@/lib/server/config";
import { jsonResponse } from "@/lib/server/request";

/** GET /api/health: whether the app is up and Gemini is configured, without spending a model call. */
export function GET(): Response {
  return jsonResponse({ ok: true, ai: geminiKey() ? "gemini" : null });
}
