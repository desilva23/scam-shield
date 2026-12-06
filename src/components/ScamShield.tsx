"use client";

import { lazy, Suspense, useCallback, useState } from "react";
import { API_ERROR_MESSAGES, type ApiErrorCode } from "@/lib/api-errors";
import { analyzeText, useApiCall } from "@/lib/client/api";
import type { Analysis, AnalyzeRequest, KindChoice, Reply } from "@/lib/contracts";
import { LEVEL_INFO } from "@/lib/domain/levels.data";
import type { Sample } from "@/lib/samples";
import { CheckForm } from "./CheckForm";
import { EmptyState } from "./EmptyState";

// The result view is only needed after the first check, so it loads then.
const AnalysisView = lazy(() =>
  import("./AnalysisView").then((module) => ({ default: module.AnalysisView })),
);

interface CheckedResult {
  reply: Reply<Analysis>;
  /** Kept with the reply, so the specimen always shows the text that verdict is about. */
  text: string;
}

function announcement(loading: boolean, result: CheckedResult | null): string {
  if (loading) return "Checking…";
  if (!result) return "";
  const { level, score } = result.reply.data;
  return `Result: ${LEVEL_INFO[level].label}, ${String(score)} out of 100.`;
}

interface ResultAreaProps {
  loading: boolean;
  error: ApiErrorCode | undefined;
  result: CheckedResult | null;
}

function ResultArea({ loading, error, result }: Readonly<ResultAreaProps>) {
  return (
    <section className="results" aria-label="Result" aria-busy={loading}>
      <p role="status" className="visually-hidden">
        {announcement(loading, result)}
      </p>
      {error && (
        <p role="alert" className="error-banner">
          {API_ERROR_MESSAGES[error]}
        </p>
      )}
      {result ? (
        <Suspense fallback={<p className="loading-note">Loading the result…</p>}>
          <AnalysisView reply={result.reply} text={result.text} />
        </Suspense>
      ) : (
        <EmptyState />
      )}
    </section>
  );
}

/** The checker: the form, and the result for the last text checked. */
export function ScamShield() {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<KindChoice>("auto");
  const [result, setResult] = useState<CheckedResult | null>(null);
  const { run, loading, error } = useApiCall(analyzeText);

  const start = useCallback(
    async (request: AnalyzeRequest) => {
      const reply = await run(request);
      if (reply) setResult({ reply, text: request.text });
    },
    [run],
  );
  const check = useCallback(() => void start({ text, kind }), [start, text, kind]);
  const checkSample = useCallback(
    (sample: Sample) => {
      setText(sample.text);
      setKind(sample.kind);
      void start({ text: sample.text, kind: sample.kind });
    },
    [start],
  );

  return (
    <div className="workspace">
      <CheckForm
        text={text}
        kind={kind}
        busy={loading}
        onTextChange={setText}
        onKindChange={setKind}
        onCheck={check}
        onSample={checkSample}
      />
      <ResultArea loading={loading} error={error} result={result} />
    </div>
  );
}
