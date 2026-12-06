import { hasEmailHeaders } from "./email";
import { inspectLinks } from "./links";
import type { ContentKind } from "./signals";

/** "Caller: …" or "Raj Kumar: …" at the start of a line. */
const SPEAKER_TURN = /^[\p{L} .'-]{1,30}:\s/u;
/** Two turns make a conversation rather than one message with a colon in it. */
const MIN_TURNS = 2;

/** What the pasted text is, when the reader leaves it on "Detect automatically". */
export function detectKind(text: string): ContentKind {
  if (hasEmailHeaders(text)) return "email";
  if (!/\s/.test(text) && inspectLinks(text).length === 1) return "link";
  const turns = text.split("\n").filter((line) => SPEAKER_TURN.test(line.trim())).length;
  return turns >= MIN_TURNS ? "conversation" : "message";
}
