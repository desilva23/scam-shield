import type { AnalyzeRequest, LinkReport } from "../contracts";
import { inspectEmailHeaders } from "./email";
import { detectKind } from "./kind";
import { inspectLinks } from "./links";
import { normalizeText } from "./normalize";
import { maskPersonalData } from "./redact";
import {
  LINK_SIGNALS,
  type ContentKind,
  type FormSignal,
  type LinkSignal,
  type RuleFlag,
} from "./signals";
import { detectTactics, MAX_EVIDENCE } from "./tactics";

/** Everything the rule engine finds, before Gemini is asked anything. */
export interface RuleFindings {
  kind: ContentKind;
  /** The normalised text with personal numbers masked. The only text Gemini ever sees. */
  maskedText: string;
  masked: number;
  flags: RuleFlag[];
  links: LinkReport[];
}

function linkFlags(links: readonly LinkReport[]): RuleFlag<LinkSignal>[] {
  return LINK_SIGNALS.flatMap((signal) => {
    const evidence = links
      .filter((link) => link.signals.includes(signal))
      .map((link) => link.display)
      .slice(0, MAX_EVIDENCE);
    return evidence.length > 0 ? [{ signal, evidence }] : [];
  });
}

function disguiseFlags(disguises: readonly string[]): RuleFlag<FormSignal>[] {
  if (disguises.length === 0) return [];
  return [{ signal: "disguised-text", evidence: disguises.slice(0, MAX_EVIDENCE) }];
}

/** Runs every deterministic check. Pure: the same text always gives the same findings. */
export function analyzeContent({ text, kind }: AnalyzeRequest): RuleFindings {
  const normal = normalizeText(text);
  const links = inspectLinks(normal.text);
  const { text: maskedText, masked } = maskPersonalData(normal.text);
  return {
    kind: kind === "auto" ? detectKind(normal.text) : kind,
    maskedText,
    masked,
    links,
    flags: [
      ...detectTactics(normal.text),
      ...linkFlags(links),
      ...inspectEmailHeaders(normal.text),
      ...disguiseFlags(normal.disguises),
    ],
  };
}
