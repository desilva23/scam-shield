"use client";

import { KIND_CHOICES, type KindChoice } from "@/lib/contracts";
import { KIND_LABELS } from "./copy";

export interface KindPickerProps {
  value: KindChoice;
  onChange: (kind: KindChoice) => void;
}

/** A radio group drawn as a segmented control: native keyboard behaviour, no custom widget. */
export function KindPicker({ value, onChange }: Readonly<KindPickerProps>) {
  return (
    <fieldset className="kind-picker">
      <legend>What is it?</legend>
      <div className="segments">
        {KIND_CHOICES.map((choice) => (
          <label key={choice} className="segment">
            <input
              type="radio"
              name="kind"
              value={choice}
              checked={value === choice}
              onChange={() => onChange(choice)}
            />
            <span>{KIND_LABELS[choice]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
