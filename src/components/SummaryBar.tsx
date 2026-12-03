import { Copy, Check, PencilLine, OctagonAlert, TriangleAlert, Info } from "lucide-react";
import type { Finding } from "../engine/scan.ts";
import type { Severity } from "../engine/rules.ts";
import { buildPlainTextReport, SEVERITY_LABEL } from "../report.ts";
import { useCopied } from "../hooks/useCopied.ts";

function CountChip({ severity, count }: { severity: Severity; count: number }) {
  return (
    <span className={`count sev-${severity}`}>
      {severity === "high" ? (
        <OctagonAlert aria-hidden="true" size={16} />
      ) : severity === "medium" ? (
        <TriangleAlert aria-hidden="true" size={16} />
      ) : (
        <Info aria-hidden="true" size={16} />
      )}
      <strong>{count}</strong> {SEVERITY_LABEL[severity]}
    </span>
  );
}

export function SummaryBar({
  counts,
  words,
  minutes,
  findings,
  onEdit,
}: {
  counts: { serious: number; worthKnowing: number; standard: number };
  words: number;
  minutes: number;
  findings: Finding[];
  onEdit: () => void;
}) {
  const { state, copy, buttonLabel } = useCopied("Copy report", "Report copied");

  function copyReport() {
    void copy(
      buildPlainTextReport({
        findings,
        stats: { characters: 0, words, sentences: 0, readMinutes: minutes },
      }),
    );
  }

  return (
    <div className="summary">
      <div className="counts" aria-label="Red flags by severity">
        <CountChip severity="high" count={counts.serious} />
        <CountChip severity="medium" count={counts.worthKnowing} />
        <CountChip severity="low" count={counts.standard} />
      </div>
      <p className="saved">
        Reading time saved: about {minutes} minute{minutes === 1 ? "" : "s"} ({words.toLocaleString("en-US")} words)
      </p>
      <span className="summary-legal">Not legal advice.</span>
      <div className="summary-actions">
        <button type="button" className="btn btn-secondary btn-edit" onClick={onEdit}>
          <PencilLine aria-hidden="true" size={16} />
          Scan different text
        </button>
        <button type="button" className="btn btn-primary" onClick={copyReport}>
          {state === "copied" ? <Check aria-hidden="true" size={18} /> : <Copy aria-hidden="true" size={18} />}
          {buttonLabel}
        </button>
      </div>
      <p className="visually-hidden" role="status">
        {state === "copied" ? "Report copied" : state === "failed" ? "Copy failed" : ""}
      </p>
    </div>
  );
}
