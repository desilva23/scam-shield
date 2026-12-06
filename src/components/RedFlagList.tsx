"use client";

import { memo } from "react";
import type { RedFlag } from "@/lib/contracts";
import { SIGNALS } from "@/lib/domain/signals.data";
import { plural } from "./copy";

export interface RedFlagListProps {
  flags: readonly RedFlag[];
}

interface RedFlagItemProps {
  flag: RedFlag;
  number: number;
}

const RedFlagItem = memo(function RedFlagItem({ flag, number }: Readonly<RedFlagItemProps>) {
  return (
    <li className="flag">
      <span className="flag-number" aria-hidden="true">
        {number}
      </span>
      <div className="flag-body">
        <h4>{SIGNALS[flag.signal].title}</h4>
        <p>{flag.why}</p>
        {flag.evidence.length > 0 && (
          <p className="evidence">
            <span className="visually-hidden">Found in: </span>
            {flag.evidence.map((quote) => (
              <q key={quote}>{quote}</q>
            ))}
          </p>
        )}
        {flag.origin === "ai" && (
          <p className="origin">Spotted by Gemini. The quote was checked against your text.</p>
        )}
      </div>
    </li>
  );
});

/** Every red flag, strongest first, numbered to match the markers in the specimen. */
export function RedFlagList({ flags }: Readonly<RedFlagListProps>) {
  return (
    <section className="flags-section" aria-labelledby="flags-heading">
      <h3 id="flags-heading">
        {flags.length > 0 ? `Why: ${plural(flags.length, "red flag")}` : "Red flags"}
      </h3>
      {flags.length > 0 ? (
        <ol className="flag-list">
          {flags.map((flag, index) => (
            <RedFlagItem key={flag.signal} flag={flag} number={index + 1} />
          ))}
        </ol>
      ) : (
        <p>None of the common scam signals were found in this text.</p>
      )}
    </section>
  );
}
