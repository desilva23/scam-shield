"use client";

import { useState, type SubmitEvent } from "react";
import { MAX_TEXT_CHARS, type KindChoice } from "@/lib/contracts";
import type { Sample } from "@/lib/samples";
import { TEXT_PLACEHOLDER } from "./copy";
import { KindPicker } from "./KindPicker";
import { SampleList } from "./SampleList";

export interface CheckFormProps {
  text: string;
  kind: KindChoice;
  busy: boolean;
  onTextChange: (text: string) => void;
  onKindChange: (kind: KindChoice) => void;
  onCheck: () => void;
  onSample: (sample: Sample) => void;
}

interface TextFieldProps {
  text: string;
  invalid: boolean;
  onChange: (text: string) => void;
}

function TextField({ text, invalid, onChange }: Readonly<TextFieldProps>) {
  return (
    <div className="field">
      <label htmlFor="suspect-text">Paste the message, email, link or chat</label>
      <textarea
        id="suspect-text"
        name="text"
        rows={9}
        maxLength={MAX_TEXT_CHARS}
        placeholder={TEXT_PLACEHOLDER}
        value={text}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? "text-error text-count" : "text-count"}
        spellCheck={false}
      />
      <p id="text-count" className="field-hint">
        {text.length.toLocaleString("en-IN")} / {MAX_TEXT_CHARS.toLocaleString("en-IN")} characters
      </p>
      {invalid && (
        <p id="text-error" className="field-error">
          Paste something to check first.
        </p>
      )}
    </div>
  );
}

export function CheckForm(props: Readonly<CheckFormProps>) {
  const { text, kind, busy, onTextChange, onKindChange, onCheck, onSample } = props;
  const [triedEmpty, setTriedEmpty] = useState(false);
  const empty = text.trim() === "";

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTriedEmpty(empty);
    if (!empty) onCheck();
  };

  return (
    <form className="check-form" onSubmit={submit} noValidate aria-labelledby="check-heading">
      <h2 id="check-heading" className="visually-hidden">
        Check something suspicious
      </h2>
      {/* One search-style box: the text, then a toolbar with the type and the action. */}
      <div className="query-box">
        <TextField text={text} invalid={triedEmpty && empty} onChange={onTextChange} />
        <div className="query-toolbar">
          <KindPicker value={kind} onChange={onKindChange} />
          <button type="submit" className="button primary">
            {busy ? "Checking…" : "Check for scams"}
          </button>
        </div>
      </div>
      <SampleList onPick={onSample} />
    </form>
  );
}
