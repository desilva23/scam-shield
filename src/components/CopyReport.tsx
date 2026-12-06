"use client";

import { useCallback, useState } from "react";
import type { Analysis } from "@/lib/contracts";
import { reportText } from "@/lib/domain/report";
import { Icon } from "./Icon";

export interface CopyReportProps {
  analysis: Analysis;
}

type CopyStatus = "idle" | "copied" | "failed";

const STATUS_TEXT: Record<CopyStatus, string> = {
  idle: "",
  copied: "Report copied. Paste it to a family member, or into a complaint.",
  failed: "Couldn't copy here. Your browser may not allow it.",
};

/** Copies a plain-text summary of the verdict. It never includes the pasted text itself. */
export function CopyReport({ analysis }: Readonly<CopyReportProps>) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(reportText(analysis));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }, [analysis]);

  return (
    <div className="copy-report">
      <button type="button" className="button" onClick={() => void copy()}>
        <Icon name="copy" />
        Copy report
      </button>
      <p role="status" className="copy-status">
        {STATUS_TEXT[status]}
      </p>
    </div>
  );
}
