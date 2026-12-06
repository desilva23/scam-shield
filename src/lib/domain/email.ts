import { BRANDS, type Brand } from "./brands.data";
import { isOfficialFor, registrableDomain } from "./domains";
import { clip } from "./normalize";
import type { FormSignal, RuleFlag } from "./signals";

// Checks the headers of a pasted email. A display name is free text anyone can
// type, so "SBI Alerts" means nothing; the address's domain is what the
// sender actually controls.

/** Headers sit at the top; reading further would mistake body text for a header. */
const HEADER_LINES = 30;
const MAX_EVIDENCE_CHARS = 150;

interface Sender {
  /** The header's value as written, shown as evidence. */
  line: string;
  /** The display name, for example "SBI Alerts". */
  name: string;
  domain: string;
}

function header(text: string, name: string): string | undefined {
  const prefix = `${name}:`;
  const line = text
    .split("\n")
    .slice(0, HEADER_LINES)
    .map((entry) => entry.trim())
    .find((entry) => entry.toLowerCase().startsWith(prefix));
  return line?.slice(prefix.length).trim();
}

function sender(text: string, headerName: string): Sender | null {
  const line = header(text, headerName) ?? "";
  const address = line.split(/[\s<>"']+/).find((part) => part.includes("@")) ?? "";
  const domain = address.slice(address.lastIndexOf("@") + 1).toLowerCase();
  if (!domain.includes(".")) return null;
  const name = line
    .slice(0, line.indexOf(address))
    .replace(/[<>"']/g, " ")
    .trim();
  return { line, name, domain };
}

function brandNamed(name: string): Brand | undefined {
  const lower = name.toLowerCase();
  const words = lower.split(/[^a-z0-9]+/);
  return BRANDS.find(
    (brand) =>
      lower.includes(brand.name.toLowerCase()) ||
      brand.keywords.some((keyword) => words.includes(keyword)),
  );
}

function senderMismatch(from: Sender): RuleFlag<FormSignal>[] {
  const brand = brandNamed(from.name);
  if (!brand || isOfficialFor(brand, registrableDomain(from.domain))) return [];
  return [
    { signal: "sender-mismatch", evidence: [clip(`From: ${from.line}`, MAX_EVIDENCE_CHARS)] },
  ];
}

function replyToMismatch(from: Sender, text: string): RuleFlag<FormSignal>[] {
  const replyTo = sender(text, "reply-to");
  if (!replyTo || registrableDomain(replyTo.domain) === registrableDomain(from.domain)) return [];
  return [
    {
      signal: "reply-to-mismatch",
      evidence: [clip(`Reply-To: ${replyTo.line}`, MAX_EVIDENCE_CHARS)],
    },
  ];
}

/** Red flags in the From and Reply-To headers, when the text starts with them. */
export function inspectEmailHeaders(text: string): RuleFlag<FormSignal>[] {
  const from = sender(text, "from");
  return from ? [...senderMismatch(from), ...replyToMismatch(from, text)] : [];
}

/** Whether the text starts like a pasted email. */
export function hasEmailHeaders(text: string): boolean {
  return ["from", "subject", "reply-to"].some((name) => header(text, name) !== undefined);
}
