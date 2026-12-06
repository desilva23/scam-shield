// People paste messages that contain their own card numbers, Aadhaar, PAN or
// a one-time code. None of that is needed to judge a scam, so it is masked
// before any text leaves for Gemini. The masks are labelled, so the model
// still knows that, say, a card number was asked for.

interface Mask {
  pattern: RegExp;
  replace: (match: string) => string;
}

/** 13 to 19 digits, optionally grouped by spaces or hyphens. */
const CARD_NUMBER = /\b(?:\d[ -]?){12,18}\d\b/g;
/** 12 digits in groups of four. Aadhaar numbers never start with 0 or 1. */
const AADHAAR = /\b[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}\b/g;
const PAN = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
/** A 4–8 digit number shortly after "OTP", "code" or "PIN". */
const CODE_AFTER_WORD = /\b(?:otp|code|pin)\b\D{0,20}?\d{4,8}\b/gi;
/** "482913 is your OTP". */
const CODE_BEFORE_WORD = /\b\d{4,8}(?=\s+is\s+your\b)/gi;

/** The Luhn checksum every payment card number satisfies. */
function passesLuhn(candidate: string): boolean {
  const digits = Array.from(candidate.replace(/\D/g, ""), Number).reverse();
  const sum = digits.reduce((total, digit, index) => {
    const value = index % 2 === 1 ? digit * 2 : digit;
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  return sum % 10 === 0;
}

const MASKS: readonly Mask[] = [
  { pattern: CARD_NUMBER, replace: (match) => (passesLuhn(match) ? "[card number]" : match) },
  { pattern: AADHAAR, replace: () => "[Aadhaar number]" },
  { pattern: PAN, replace: () => "[PAN]" },
  { pattern: CODE_AFTER_WORD, replace: (match) => match.replace(/\d{4,8}$/, "[code]") },
  { pattern: CODE_BEFORE_WORD, replace: () => "[code]" },
];

export interface MaskedText {
  text: string;
  /** How many personal numbers were masked. */
  masked: number;
}

export function maskPersonalData(text: string): MaskedText {
  let masked = 0;
  const result = MASKS.reduce(
    (current, { pattern, replace }) =>
      current.replace(pattern, (match) => {
        const replacement = replace(match);
        if (replacement !== match) masked++;
        return replacement;
      }),
    text,
  );
  return { text: result, masked };
}
