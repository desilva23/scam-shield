// Scammers disguise text so filters miss it: invisible characters inside
// words, letters in "styled" Unicode fonts (𝐒𝐁𝐈), and look-alike letters
// borrowed from other alphabets (Cyrillic "а" in "pаypal"). Normalising undoes
// the first two so the rules can read the words, and records all three,
// because disguising text is itself a red flag.

/** Zero-width characters, word joiners, the byte-order mark, soft hyphens and direction overrides. */
const INVISIBLE = /[­​-‏‪-‮⁠-⁤⁦-⁩﻿]/gu;
/** Mathematical alphanumeric symbols and full-width forms, which NFKC turns back into plain letters. */
const STYLED = /[\u{1D400}-\u{1D7FF}！-～]/gu;
const GREEK_OR_CYRILLIC = /[Ͱ-ϿЀ-ӿ]/u;
const LATIN = /[a-z]/i;
const MAX_WORD_CHARS = 40;
const CURLY_SINGLE = /[‘’‚‛]/gu;
const CURLY_DOUBLE = /[“”„‟]/gu;

export interface NormalizedText {
  /** The text with disguises removed, ready for the rules. Line breaks are kept. */
  text: string;
  /** What was disguised, in words a reader understands. Empty when nothing was. */
  disguises: string[];
}

function count(text: string, pattern: RegExp): number {
  return [...text.matchAll(pattern)].length;
}

function mixedScriptWords(text: string): string[] {
  return text
    .split(/\s+/)
    .filter((word) => LATIN.test(word) && GREEK_OR_CYRILLIC.test(word))
    .slice(0, 3);
}

function describeDisguises(raw: string, visible: string): string[] {
  const invisible = count(raw, INVISIBLE);
  const styled = count(visible, STYLED);
  const disguises = mixedScriptWords(visible).map(
    (word) => `Mixed alphabets in "${clip(word, MAX_WORD_CHARS)}"`,
  );
  if (invisible > 0) disguises.push(`${invisible} invisible character(s) hidden in the text`);
  if (styled > 0) disguises.push(`${styled} letter(s) written in a styled font to dodge filters`);
  return disguises;
}

/** Shortens text for display, marking the cut. */
export function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function normalizeText(raw: string): NormalizedText {
  const visible = raw.replace(INVISIBLE, "");
  const text = visible
    .normalize("NFKC")
    .replace(CURLY_SINGLE, "'")
    .replace(CURLY_DOUBLE, '"')
    .replace(/[ \t]+/g, " ")
    .trim();
  return { text, disguises: describeDisguises(raw, visible) };
}
