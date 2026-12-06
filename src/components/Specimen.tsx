"use client";

import { memo, useMemo } from "react";
import { flagNumbersIn, highlight } from "@/lib/domain/highlight";

export interface SpecimenProps {
  /** The text exactly as it was checked. Shown as plain text: links in it never become clickable. */
  text: string;
  /** Each red flag's evidence, in list order, so markers carry the list's numbers. */
  evidence: readonly (readonly string[])[];
}

interface MarkedRunProps {
  text: string;
  numbers: readonly number[];
}

const MarkedRun = memo(function MarkedRun({ text, numbers }: Readonly<MarkedRunProps>) {
  const label = numbers.join(", ");
  // The spoken label sits just after the highlight, so it can never wrap inside it.
  return (
    <>
      <mark>
        {text}
        <sup className="marker" aria-hidden="true">
          {label}
        </sup>
      </mark>
      <span className="visually-hidden"> (red flag {label})</span>
    </>
  );
});

/**
 * The signature view: the checked text as a specimen, with each phrase that
 * raised a red flag highlighted and numbered like a callout on a banknote.
 */
export function Specimen({ text, evidence }: Readonly<SpecimenProps>) {
  const segments = useMemo(() => highlight(text, evidence.flat()), [text, evidence]);
  return (
    <section className="specimen-section" aria-labelledby="specimen-heading">
      <h3 id="specimen-heading">The text you checked, with red flags marked</h3>
      {/* Long text scrolls, so the region takes focus for keyboard scrolling. */}
      <div className="specimen" role="region" aria-label="Checked text" tabIndex={0}>
        {segments.map((segment) =>
          segment.marked ? (
            <MarkedRun
              key={segment.start}
              text={segment.text}
              numbers={flagNumbersIn(segment.text, evidence)}
            />
          ) : (
            <span key={segment.start}>{segment.text}</span>
          ),
        )}
      </div>
    </section>
  );
}
