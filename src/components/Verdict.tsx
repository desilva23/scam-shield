"use client";

import { useEffect, useRef } from "react";
import type { Analysis } from "@/lib/contracts";
import { LEVEL_INFO } from "@/lib/domain/levels.data";
import { SCAM_TYPE_INFO } from "@/lib/domain/scam-types.data";
import { RISK_LEVELS } from "@/lib/domain/signals";
import { CHECKED_AS, plural } from "./copy";
import { Icon } from "./Icon";

export interface VerdictProps {
  analysis: Analysis;
  /** Who produced the verdict: Gemini with the rules, or the rules alone. */
  note: string;
}

interface RiskScaleProps {
  score: number;
}

/** The four levels as one bar, with a marker at the score. */
function RiskScale({ score }: Readonly<RiskScaleProps>) {
  return (
    <div
      className="risk-scale"
      role="meter"
      aria-label="Risk score"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
      aria-valuetext={`${String(score)} out of 100`}
    >
      {RISK_LEVELS.map((level) => (
        <span key={level} className={`band band-${level}`} />
      ))}
      <span className="scale-marker" style={{ insetInlineStart: `${String(score)}%` }} />
    </div>
  );
}

export function Verdict({ analysis, note }: Readonly<VerdictProps>) {
  const { level, score, scamType, summary, kind, masked } = analysis;
  const card = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // A new verdict scrolls to the top of the screen and takes focus, so every
  // reader lands on it: smoothly, unless they asked for less motion.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [analysis]);

  return (
    <header ref={card} className={`verdict level-${level}`}>
      <Icon name={level} className="verdict-icon" />
      <h2 id="verdict-heading" ref={heading} tabIndex={-1}>
        {LEVEL_INFO[level].label}{" "}
        <span className="verdict-type">{SCAM_TYPE_INFO[scamType].label}</span>
      </h2>
      <p className="verdict-summary">{summary}</p>
      <p className="verdict-score">
        <strong>{score}</strong>/100 risk
      </p>
      <RiskScale score={score} />
      <p className="verdict-meta">
        {CHECKED_AS[kind]} {note}
        {masked > 0 && ` ${plural(masked, "personal number")} masked before AI analysis.`}
      </p>
    </header>
  );
}
