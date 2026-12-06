"use client";

import { SAMPLES, type Sample } from "@/lib/samples";

export interface SampleListProps {
  onPick: (sample: Sample) => void;
}

/** Realistic examples. Picking one fills the form and runs the check straight away. */
export function SampleList({ onPick }: Readonly<SampleListProps>) {
  return (
    <div className="samples">
      <h3 id="samples-heading">Or check an example</h3>
      <ul aria-labelledby="samples-heading">
        {SAMPLES.map((sample) => (
          <li key={sample.id}>
            <button type="button" className="chip" onClick={() => onPick(sample)}>
              {sample.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
