// Every red flag Scam Shield can raise has an id here. The ids are the shared
// vocabulary of the rule engine, the Gemini contract and the interface, so a
// flag means the same thing wherever it appears.

/** What the words try to make the reader do. Gemini may report these too, with a quote. */
export const TEXT_SIGNALS = [
  "credential-request",
  "remote-access",
  "payment-request",
  "threat",
  "too-good-to-be-true",
  "secrecy",
  "account-verification",
  "urgency",
  "channel-switch",
  "impersonation",
  "generic-greeting",
  "ai-instruction",
] as const;

/** Found by inspecting the links in the text. Only the rule engine reports these. */
export const LINK_SIGNALS = [
  "link-lookalike",
  "link-brand-in-subdomain",
  "link-punycode",
  "link-userinfo",
  "link-app-download",
  "link-ip-host",
  "link-risky-tld",
  "link-shortener",
  "link-insecure",
] as const;

/** Found in pasted email headers, or in how the text itself is written. */
const FORM_SIGNALS = ["sender-mismatch", "reply-to-mismatch", "disguised-text"] as const;

export const SIGNAL_IDS = [...TEXT_SIGNALS, ...LINK_SIGNALS, ...FORM_SIGNALS] as const;

export type TextSignal = (typeof TEXT_SIGNALS)[number];
export type LinkSignal = (typeof LINK_SIGNALS)[number];
export type FormSignal = (typeof FORM_SIGNALS)[number];
export type SignalId = (typeof SIGNAL_IDS)[number];

/** A red flag the rule engine found, with what it found it in. */
export interface RuleFlag<S extends SignalId = SignalId> {
  signal: S;
  /** Exact words from the text, a link as displayed, or a description of a disguise. */
  evidence: string[];
}

export const RISK_LEVELS = ["low", "medium", "high", "critical"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const CONTENT_KINDS = ["message", "email", "link", "conversation"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export const SCAM_TYPES = [
  "bank-kyc",
  "government-threat",
  "delivery",
  "job-offer",
  "prize-lottery",
  "investment",
  "shopping-deal",
  "tech-support",
  "account-phishing",
  "other-scam",
  "no-scam-detected",
] as const;
export type ScamType = (typeof SCAM_TYPES)[number];
