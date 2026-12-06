"use client";

import { useState } from "react";
import { EXPOSURES, RECOVERY, type Exposure } from "@/lib/domain/recovery.data";

/** For readers who already clicked, paid or shared: fixed steps, in the order they matter. */
export function RecoveryPanel() {
  const [exposure, setExposure] = useState<Exposure | null>(null);
  return (
    <section className="recovery" aria-labelledby="recovery-heading">
      <h3 id="recovery-heading">Already responded?</h3>
      <fieldset className="exposure-picker">
        <legend>Pick what happened to see what to do first.</legend>
        {EXPOSURES.map((option) => (
          <label key={option} className="exposure">
            <input
              type="radio"
              name="exposure"
              value={option}
              checked={exposure === option}
              onChange={() => setExposure(option)}
            />
            <span>{RECOVERY[option].label}</span>
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {exposure && (
          <ol className="recovery-steps">
            {RECOVERY[exposure].steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
