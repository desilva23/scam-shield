import { BRANDS } from "./brands.data";
import { PHRASES } from "./phrases.data";
import { TEXT_SIGNALS, type RuleFlag, type TextSignal } from "./signals";

/** Quotes kept per red flag; more add nothing for the reader. */
export const MAX_EVIDENCE = 3;

/** How far back to look for a negation in the same clause. */
const LOOKBACK_CHARS = 40;
/** English negation, earlier in the clause: "we will never ask you to share your OTP". */
const NEGATION_BEFORE = /\b(?:not|never|don't|dont|no one|nobody)\b/i;
/** Hindi negation, right after the phrase: "OTP share mat karo". */
const NEGATION_AFTER = /^\s(?:mat|na|nahi|nahin)\b/i;
/** Everything up to the last clause break, so only the phrase's own clause is read. */
const EARLIER_CLAUSES = /^.*[.!?;,\n]/s;
/**
 * Secrecy phrases are negative commands already ("don't tell anyone"), so a
 * "not" before them doesn't turn them into a warning.
 */
const ALWAYS_COUNTED: ReadonlySet<TextSignal> = new Set(["secrecy"]);

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasesFor(signal: TextSignal): readonly string[] {
  if (signal !== "impersonation") return PHRASES[signal];
  return [...PHRASES.impersonation, ...BRANDS.map((brand) => brand.name.toLowerCase())];
}

/**
 * Whether a quote really says what a tactic claims: true unless the quote is
 * itself a warning ("never share your OTP") or every place it appears is
 * warned against. Used to check red flags reported by Gemini, which can
 * mistake a genuine bank's warning for a request.
 */
export function isAsserted(text: string, quote: string, signal: TextSignal): boolean {
  if (ALWAYS_COUNTED.has(signal)) return true;
  if (NEGATION_BEFORE.test(quote)) return false;
  const lowerText = text.toLowerCase();
  const lowerQuote = quote.toLowerCase();
  let start = lowerText.indexOf(lowerQuote);
  while (start !== -1) {
    if (!isNegated(text, start, start + quote.length)) return true;
    start = lowerText.indexOf(lowerQuote, start + 1);
  }
  return false;
}

/** One pattern matching any of the phrases as whole words, ignoring case. */
export function phrasePattern(phrases: readonly string[]): RegExp {
  return new RegExp(`\\b(?:${phrases.map(escapeRegExp).join("|")})\\b`, "gi");
}

const MATCHERS = TEXT_SIGNALS.map((signal) => ({
  signal,
  pattern: phrasePattern(phrasesFor(signal)),
}));

/** True when the phrase is being warned against rather than asked for. */
function isNegated(text: string, start: number, end: number): boolean {
  const before = text.slice(Math.max(0, start - LOOKBACK_CHARS), start);
  const clause = before.replace(EARLIER_CLAUSES, "");
  return NEGATION_BEFORE.test(clause) || NEGATION_AFTER.test(text.slice(end, end + 8));
}

function findPhrases(text: string, pattern: RegExp, checkNegation: boolean): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(pattern)) {
    const quote = match[0];
    const seen = found.some((item) => item.toLowerCase() === quote.toLowerCase());
    const negated = checkNegation && isNegated(text, match.index, match.index + quote.length);
    if (!seen && !negated) found.push(quote);
    if (found.length === MAX_EVIDENCE) break;
  }
  return found;
}

/** The manipulation tactics the text uses, each with the exact words that show it. */
export function detectTactics(text: string): RuleFlag<TextSignal>[] {
  return MATCHERS.flatMap(({ signal, pattern }) => {
    const evidence = findPhrases(text, pattern, !ALWAYS_COUNTED.has(signal));
    return evidence.length > 0 ? [{ signal, evidence }] : [];
  });
}
