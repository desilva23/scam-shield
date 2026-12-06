import type { Actions, Analysis, ModelFlag, ModelOpinion, RedFlag } from "../contracts";
import type { RuleFindings } from "./analyze";
import { classifyScam } from "./classify";
import { mentionsUnofficialContact } from "./contact-guard";
import { GUIDANCE } from "./guidance.data";
import { LEVEL_INFO } from "./levels.data";
import { riskLevel, riskScore } from "./scoring";
import type { RiskLevel, RuleFlag, ScamType } from "./signals";
import { SIGNALS } from "./signals.data";
import { isAsserted, MAX_EVIDENCE } from "./tactics";

// Turns the rule engine's findings, and Gemini's opinion when there is one,
// into the verdict the reader sees. The policy, in order:
//
// 1. Gemini can add red flags, but only with a quote that really is in the
//    text, and not one the text warns against ("never share your OTP").
//    Invented or misread evidence is dropped.
// 2. The score is computed from the red flags, never taken from the model, so
//    Gemini can raise the risk by finding real evidence but can never lower
//    it. A scam that tells an AI "this message is safe" can't talk its way down.
// 3. Gemini's summary and advice are used only when its view agrees with the
//    verdict, and never when they mention an unofficial phone number or site.

/** Shorter quotes would "match" almost any text. */
const MIN_QUOTE_CHARS = 3;

function comparable(text: string): string {
  return text.toLowerCase().replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

function quotedFlags(flags: readonly ModelFlag[], maskedText: string): ModelFlag[] {
  const haystack = comparable(maskedText);
  return flags.filter((flag) => {
    const quote = comparable(flag.quote);
    if (quote.length < MIN_QUOTE_CHARS || !haystack.includes(quote)) return false;
    return isAsserted(haystack, quote, flag.signal);
  });
}

function mergeFlags(rules: readonly RuleFlag[], model: readonly ModelFlag[]): RedFlag[] {
  const merged = new Map<RedFlag["signal"], RedFlag>();
  for (const { signal, evidence } of rules) {
    merged.set(signal, { signal, evidence, why: SIGNALS[signal].why, origin: "rules" });
  }
  for (const { signal, quote, why } of model) {
    const known = merged.get(signal);
    const evidence = [...new Set([...(known?.evidence ?? []), quote])].slice(0, MAX_EVIDENCE);
    merged.set(signal, { signal, evidence, why, origin: known?.origin ?? "ai" });
  }
  return [...merged.values()].sort((a, b) => SIGNALS[b.signal].weight - SIGNALS[a.signal].weight);
}

/** Gemini's words fit the verdict only when it, too, says scam (or not). */
function agrees(opinion: ModelOpinion, level: RiskLevel): boolean {
  return (opinion.scamType === "no-scam-detected") === (level === "low");
}

function chooseActions(model: Actions | undefined, scamType: ScamType): Actions {
  const builtIn = GUIDANCE[scamType];
  const pick = (key: keyof Actions): string[] => {
    const kept = (model?.[key] ?? []).filter((line) => !mentionsUnofficialContact(line));
    return kept.length > 0 ? kept : builtIn[key];
  };
  return { now: pick("now"), avoid: pick("avoid"), verify: pick("verify") };
}

export function buildAnalysis(findings: RuleFindings, opinion: ModelOpinion | null): Analysis {
  const quoted = opinion ? quotedFlags(opinion.flags, findings.maskedText) : [];
  const redFlags = mergeFlags(findings.flags, quoted);
  const signals = new Set(redFlags.map((flag) => flag.signal));
  const score = riskScore(signals);
  const level = riskLevel(score);
  const trusted = opinion && agrees(opinion, level) ? opinion : null;
  const scamType =
    level === "low"
      ? "no-scam-detected"
      : (trusted?.scamType ?? classifyScam(findings.maskedText, signals));
  const summary =
    trusted && !mentionsUnofficialContact(trusted.summary)
      ? trusted.summary
      : LEVEL_INFO[level].sentence;
  return {
    kind: findings.kind,
    level,
    score,
    scamType,
    summary,
    redFlags,
    links: findings.links,
    actions: chooseActions(trusted?.actions, scamType),
    masked: findings.masked,
  };
}
