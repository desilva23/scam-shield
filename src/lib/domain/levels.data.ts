import type { RiskLevel } from "./signals";

export interface LevelInfo {
  /** The verdict's name. Never "safe": no checker can promise that. */
  label: string;
  /** One sentence that says what the level means for the reader. */
  sentence: string;
}

export const LEVEL_INFO: Record<RiskLevel, LevelInfo> = {
  low: {
    label: "Low risk",
    sentence: "No common scam signals found. Still verify anything that asks you to act.",
  },
  medium: {
    label: "Suspicious",
    sentence: "This shows some warning signs. Check it independently before you respond.",
  },
  high: {
    label: "High risk",
    sentence: "This looks like a scam. Don't click, reply, pay or share anything.",
  },
  critical: {
    label: "Dangerous",
    sentence: "This is almost certainly a scam. Stop all contact and don't act on it.",
  },
};
