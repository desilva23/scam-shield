import type { Analysis, RedFlag } from "../contracts";
import { LEVEL_INFO } from "./levels.data";
import { HELPLINE, REPORTING_SITE } from "./recovery.data";
import { SCAM_TYPE_INFO } from "./scam-types.data";
import { SIGNALS } from "./signals.data";

// A plain-text summary of a check, for the "Copy report" button: easy to
// forward to a family member, or to attach to a complaint. It never includes
// the pasted text itself, which may hold personal details.

function flagLine({ signal, evidence }: RedFlag): string {
  const quotes = evidence.map((quote) => `"${quote}"`).join(", ");
  return `- ${[SIGNALS[signal].title, quotes].filter(Boolean).join(": ")}`;
}

export function reportText(analysis: Analysis): string {
  const { level, score, scamType, summary, redFlags, actions } = analysis;
  const steps = [...actions.now, ...actions.avoid, ...actions.verify];
  return [
    `Scam Shield check: ${LEVEL_INFO[level].label} (${String(score)}/100)`,
    `Type: ${SCAM_TYPE_INFO[scamType].label}`,
    "",
    summary,
    "",
    redFlags.length > 0 ? "Red flags:" : "Red flags: none found",
    ...redFlags.map(flagLine),
    "",
    "What to do:",
    ...steps.map((step) => `- ${step}`),
    "",
    `Report fraud: call ${HELPLINE} or visit ${REPORTING_SITE}`,
  ].join("\n");
}
