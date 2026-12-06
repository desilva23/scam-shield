import "server-only";

// The only module that reads the environment. One rule for every variable: a
// blank or whitespace value counts as unset, so an empty field in a dashboard
// can't switch a feature off or hide a value set under another name.

type Env = Record<string, string | undefined>;

/** A set, non-blank variable, or null. */
function setting(env: Env, name: string): string | null {
  const value = env[name]?.trim();
  // Not `?? null`: that would keep "".
  if (!value) return null;
  return value;
}

/** Google's current fast model; GEMINI_MODEL overrides it without a code change. */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";
/** Asked when the main model is out of quota or unavailable. Each model has its own quota. */
export const FALLBACK_GEMINI_MODEL = "gemini-3.5-flash-lite";

/** The Gemini key, when AI explanations are switched on for this server. */
export function geminiKey(env: Env = process.env): string | null {
  return setting(env, "GEMINI_API_KEY");
}

/** The models to try, in order: GEMINI_MODEL (or the default), then the fallback. */
export function geminiModels(env: Env = process.env): readonly [string, ...string[]] {
  const primary = setting(env, "GEMINI_MODEL") ?? DEFAULT_GEMINI_MODEL;
  return primary === FALLBACK_GEMINI_MODEL ? [primary] : [primary, FALLBACK_GEMINI_MODEL];
}

export interface RedisCredentials {
  url: string;
  token: string;
}

/**
 * Upstash Redis's REST URL and token, when both are set. Vercel's Upstash
 * integration names them KV_REST_API_URL and KV_REST_API_TOKEN; Upstash's own
 * console uses the UPSTASH_ names.
 */
export function redisCredentials(env: Env = process.env): RedisCredentials | null {
  const url = setting(env, "UPSTASH_REDIS_REST_URL") ?? setting(env, "KV_REST_API_URL");
  const token = setting(env, "UPSTASH_REDIS_REST_TOKEN") ?? setting(env, "KV_REST_API_TOKEN");
  return url && token ? { url, token } : null;
}

/** TRUSTED_PROXY_HOPS as a whole number of at least 1; anything else means 1, right for Vercel. */
export function trustedProxyHops(env: Env = process.env): number {
  const hops = Number(setting(env, "TRUSTED_PROXY_HOPS") ?? 1);
  return Number.isInteger(hops) ? Math.max(1, hops) : 1;
}
