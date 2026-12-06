// Splits the pasted text into plain and highlighted runs, so the reader sees
// exactly which words raised each red flag. Matching ignores case. Evidence
// that isn't a quote (a defanged link, a header) simply isn't highlighted.

export interface Segment {
  /** Where the run starts in the text; unique, so it doubles as a React key. */
  start: number;
  text: string;
  marked: boolean;
}

/** Evidence as it would appear in the text: links are shown defanged (`[.]`) but pasted plain. */
function searchable(quote: string): string {
  return quote.replaceAll("[.]", ".").toLowerCase();
}

interface Range {
  start: number;
  end: number;
}

function rangesOf(haystack: string, needle: string): Range[] {
  const ranges: Range[] = [];
  if (!needle) return ranges;
  let start = haystack.indexOf(needle);
  while (start !== -1) {
    ranges.push({ start, end: start + needle.length });
    start = haystack.indexOf(needle, start + needle.length);
  }
  return ranges;
}

function mergeOverlaps(ranges: readonly Range[]): Range[] {
  const merged: Range[] = [];
  for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

export function highlight(text: string, quotes: readonly string[]): Segment[] {
  const lower = text.toLowerCase();
  // A few characters change length when lower-cased ("İ"), which would shift
  // every position after them; such text is shown without highlights.
  if (lower.length !== text.length) return [{ start: 0, text, marked: false }];
  const ranges = mergeOverlaps(quotes.flatMap((quote) => rangesOf(lower, searchable(quote))));
  const segments: Segment[] = [];
  let cursor = 0;
  for (const { start, end } of ranges) {
    if (start > cursor)
      segments.push({ start: cursor, text: text.slice(cursor, start), marked: false });
    segments.push({ start, text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length)
    segments.push({ start: cursor, text: text.slice(cursor), marked: false });
  return segments;
}

/**
 * The numbers (1-based, in list order) of the red flags whose evidence appears
 * in a highlighted run, so the run can carry the same numbers as the list.
 */
export function flagNumbersIn(
  run: string,
  evidenceByFlag: readonly (readonly string[])[],
): number[] {
  const lower = run.toLowerCase();
  return evidenceByFlag.flatMap((evidence, index) =>
    evidence.some((quote) => quote && lower.includes(searchable(quote))) ? [index + 1] : [],
  );
}
