import { SCAM_TYPE_INFO } from "./scam-types.data";
import { SCAM_TYPES, type ScamType, type SignalId } from "./signals";
import { phrasePattern } from "./tactics";

// Names the kind of scam when Gemini isn't available, from topic words. It
// only runs once the red flags already say "scam"; it decides which guidance
// fits, never whether something is a scam.

const TOPICS = SCAM_TYPES.filter((type) => SCAM_TYPE_INFO[type].hints.length > 0).map((type) => ({
  type,
  pattern: phrasePattern(SCAM_TYPE_INFO[type].hints),
}));

export function classifyScam(text: string, signals: ReadonlySet<SignalId>): ScamType {
  if (signals.has("remote-access")) return "tech-support";
  const [best] = TOPICS.map(({ type, pattern }) => ({
    type,
    hits: [...text.matchAll(pattern)].length,
  }))
    .filter(({ hits }) => hits > 0)
    .sort((a, b) => b.hits - a.hits);
  if (best) return best.type;
  const phishing = [...signals].some((signal) => signal.startsWith("link-"));
  return phishing || signals.has("credential-request") ? "account-phishing" : "other-scam";
}
