"use client";

import { lazy, Suspense, useMemo } from "react";
import type { Analysis, Reply } from "@/lib/contracts";
import { ActionPlan } from "./ActionPlan";
import { CopyReport } from "./CopyReport";
import { sourceNote } from "./copy";
import { LinkList } from "./LinkList";
import { RedFlagList } from "./RedFlagList";
import { Specimen } from "./Specimen";
import { Verdict } from "./Verdict";

// Below the fold and needed only by readers who already responded.
const RecoveryPanel = lazy(() =>
  import("./RecoveryPanel").then((module) => ({ default: module.RecoveryPanel })),
);

export interface AnalysisViewProps {
  reply: Reply<Analysis>;
  /** The text this verdict is about, as it was when the check ran. */
  text: string;
}

/** The whole result: verdict, specimen, reasons, links, advice and recovery. */
export function AnalysisView({ reply, text }: Readonly<AnalysisViewProps>) {
  const { data } = reply;
  const evidence = useMemo(() => data.redFlags.map((flag) => flag.evidence), [data.redFlags]);
  return (
    <article className="analysis" aria-labelledby="verdict-heading">
      <Verdict analysis={data} note={sourceNote(reply)} />
      <Specimen text={text} evidence={evidence} />
      <RedFlagList flags={data.redFlags} />
      {data.links.length > 0 && <LinkList links={data.links} />}
      <ActionPlan actions={data.actions} />
      <Suspense fallback={null}>
        <RecoveryPanel />
      </Suspense>
      <CopyReport analysis={data} />
    </article>
  );
}
