import { SIGNALS } from "./signals.data";
import type { RiskLevel, SignalId } from "./signals";

// The risk score is arithmetic, so it is done here and never by the model.
// Each red flag's weight is read as the chance that it alone means a scam,
// and flags combine like independent evidence ("noisy-OR"):
//
//   score = 100 × (1 − Π (1 − weight))
//
// One strong flag (an OTP request, 0.6) reaches High alone; several weak ones
// add up without ever passing 100; the same input always gets the same score.

/** The lowest score of each level above "low". */
export const LEVEL_THRESHOLDS = { medium: 25, high: 50, critical: 75 } as const;

export function riskScore(signals: Iterable<SignalId>): number {
  const allClear = [...new Set(signals)].reduce(
    (chance, signal) => chance * (1 - SIGNALS[signal].weight),
    1,
  );
  return Math.round((1 - allClear) * 100);
}

export function riskLevel(score: number): RiskLevel {
  if (score >= LEVEL_THRESHOLDS.critical) return "critical";
  if (score >= LEVEL_THRESHOLDS.high) return "high";
  if (score >= LEVEL_THRESHOLDS.medium) return "medium";
  return "low";
}
