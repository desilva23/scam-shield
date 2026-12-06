import type { ContentKind } from "@/lib/domain/signals";
import type { KindChoice, Notice, Reply } from "@/lib/contracts";

// Interface wording that isn't part of the scam knowledge in src/lib/domain.

export const KIND_LABELS: Record<KindChoice, string> = {
  auto: "Detect automatically",
  message: "Message",
  email: "Email",
  link: "Link",
  conversation: "Call or chat",
};

/** An example in the empty box, so first-time visitors see what to paste. The label stays visible. */
export const TEXT_PLACEHOLDER =
  'e.g. "Dear customer, your SBI account will be blocked today. Update your KYC now at sbi-kyc-update.xyz"';

export const CHECKED_AS: Record<ContentKind, string> = {
  message: "Checked as a message.",
  email: "Checked as an email.",
  link: "Checked as a link.",
  conversation: "Checked as a call or chat.",
};

/** "1 red flag", "3 red flags". */
export function plural(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? "" : "s"}`;
}

const NOTICE_TEXT: Record<Notice, string> = {
  "ai-off": "AI explanations are switched off here, so this is the rule-based check.",
  "ai-failed": "Gemini didn't answer in time, so this is the rule-based check.",
};

/** Says who produced the verdict, so the reader knows what they're reading. */
export function sourceNote({ source, notice }: Pick<Reply<unknown>, "source" | "notice">): string {
  if (source === "ai") return "Score from transparent rules · explained by Google Gemini";
  return notice ? NOTICE_TEXT[notice] : "Score and advice from the rule-based check.";
}
