// The request and reply of POST /api/analyze. The server validates requests
// with these schemas, and the browser validates replies with them again, so
// neither side trusts the other's data. Every TypeScript type for the wire
// is inferred from here.

import * as z from "./zod";
import {
  CONTENT_KINDS,
  LINK_SIGNALS,
  RISK_LEVELS,
  SCAM_TYPES,
  SIGNAL_IDS,
  TEXT_SIGNALS,
} from "./domain/signals";

/** Longest text accepted: a long email fits, a pasted book doesn't. */
export const MAX_TEXT_CHARS = 5000;
export const MAX_LINKS = 10;

const text = (max: number) => z.string().check(z.trim(), z.minLength(1), z.maxLength(max));
const textList = (items: number, chars: number) => z.array(text(chars)).check(z.maxLength(items));

export const KIND_CHOICES = ["auto", ...CONTENT_KINDS] as const;

export const AnalyzeRequestSchema = z.object({
  text: text(MAX_TEXT_CHARS),
  kind: z.enum(KIND_CHOICES),
});

const ActionsSchema = z.object({
  now: textList(5, 240),
  avoid: textList(5, 240),
  verify: textList(5, 240),
});

const RedFlagSchema = z.object({
  signal: z.enum(SIGNAL_IDS),
  why: text(400),
  evidence: textList(3, 200),
  /** Whether the rule engine found it, or Gemini did (with a quote the server checked). */
  origin: z.enum(["rules", "ai"]),
});

const LinkReportSchema = z.object({
  display: text(200),
  host: text(253),
  signals: z.array(z.enum(LINK_SIGNALS)).check(z.maxLength(LINK_SIGNALS.length)),
});

export const AnalysisSchema = z.object({
  kind: z.enum(CONTENT_KINDS),
  level: z.enum(RISK_LEVELS),
  score: z.int().check(z.gte(0), z.lte(100)),
  scamType: z.enum(SCAM_TYPES),
  summary: text(600),
  redFlags: z.array(RedFlagSchema).check(z.maxLength(SIGNAL_IDS.length)),
  links: z.array(LinkReportSchema).check(z.maxLength(MAX_LINKS)),
  actions: ActionsSchema,
  /** Personal numbers masked before the text went to Gemini. */
  masked: z.int().check(z.gte(0)),
});

/** Why the reply came from the rule engine alone: no key on the server, or Gemini failed. */
const NOTICES = ["ai-off", "ai-failed"] as const;

/** Every AI endpoint's reply: the data, and whether Gemini or the rule engine produced it. */
export function replySchemaOf<T>(data: z.ZodMiniType<T>) {
  return z.object({
    source: z.enum(["ai", "rules"]),
    notice: z.optional(z.enum(NOTICES)),
    data,
  });
}

export const AnalysisReplySchema = replySchemaOf(AnalysisSchema);

/**
 * What Gemini must return. It may only report tactics in the text, never link
 * or header facts, and each needs a verbatim quote the server can find in the
 * text. It never returns a score: the rule engine computes that.
 */
export const ModelOpinionSchema = z.object({
  scamType: z.enum(SCAM_TYPES),
  summary: text(300),
  flags: z
    .array(z.object({ signal: z.enum(TEXT_SIGNALS), quote: text(120), why: text(220) }))
    .check(z.maxLength(6)),
  actions: z.object({ now: textList(3, 180), avoid: textList(3, 180), verify: textList(3, 180) }),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type ModelOpinion = z.infer<typeof ModelOpinionSchema>;
export type ModelFlag = ModelOpinion["flags"][number];
export type KindChoice = AnalyzeRequest["kind"];
export type Actions = z.infer<typeof ActionsSchema>;
export type RedFlag = z.infer<typeof RedFlagSchema>;
export type LinkReport = z.infer<typeof LinkReportSchema>;
export type Analysis = z.infer<typeof AnalysisSchema>;
export type Notice = (typeof NOTICES)[number];
export interface Reply<T> {
  source: "ai" | "rules";
  notice?: Notice;
  data: T;
}
