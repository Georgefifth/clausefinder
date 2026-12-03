import { OctagonAlert, TriangleAlert, Info, MoveRight } from "lucide-react";
import type { Finding } from "../engine/scan.ts";
import type { Severity } from "../engine/rules.ts";
import { SEVERITY_LABEL } from "../report.ts";

export function SeverityMark({ severity }: { severity: Severity }) {
  const cls = `severity sev-${severity}`;
  const label = SEVERITY_LABEL[severity];
  return (
    <span className={cls}>
      {severity === "high" ? (
        <OctagonAlert aria-hidden="true" size={14} />
      ) : severity === "medium" ? (
        <TriangleAlert aria-hidden="true" size={14} />
      ) : (
        <Info aria-hidden="true" size={14} />
      )}
      {label}
    </span>
  );
}

/** The quote with the matched phrase underlined, verbatim from the source. */
export function MatchedQuote({ finding }: { finding: Finding }) {
  const at = finding.quote.indexOf(finding.matchText);
  if (at === -1) {
    return <blockquote>“{finding.quote}”</blockquote>;
  }
  const before = finding.quote.slice(0, at);
  const match = finding.quote.slice(at, at + finding.matchText.length);
  const after = finding.quote.slice(at + finding.matchText.length);
  return (
    <blockquote>
      “{before}
      <mark className="match">{match}</mark>
      {after}”
    </blockquote>
  );
}

export function FindingCard({
  finding,
  index,
  active,
  onJump,
}: {
  finding: Finding;
  index: number;
  active: boolean;
  onJump: () => void;
}) {
  return (
    <article
      className={`card sev-border-${finding.severity}${active ? " card-active" : ""}`}
      tabIndex={0}
      onClick={(e) => {
        // Selecting text inside the card (to copy a quote) must not trigger the jump.
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) return;
        void e;
        onJump();
      }}
      onKeyDown={(e) => {
        // Keyboard parity for the whole-card pointer affordance. Keys that
        // bubble up from the inner jump button are left to that button so
        // Enter there fires the jump exactly once.
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault(); // Space would scroll the page instead of jumping.
          onJump();
        }
      }}
    >
      <p className="card-top">
        <SeverityMark severity={finding.severity} />
        <span className="card-family">{finding.family}</span>
      </p>
      <h3 className="card-rule">
        {finding.ruleName} <span className="rule-id">{finding.ruleId}</span>
      </h3>
      <MatchedQuote finding={finding} />
      <p className="card-meaning">
        <span className="card-label">In plain English</span>
        {finding.meaning}
      </p>
      <p className="card-action">
        <span className="card-label">What you can do</span>
        <MoveRight aria-hidden="true" size={16} className="action-arrow" />
        {finding.action}
      </p>
      <button
        type="button"
        className="jump-btn"
        onClick={(e) => {
          e.stopPropagation();
          onJump();
        }}
        aria-label={`Show this sentence in your text (finding ${index + 1} of the list, ${finding.ruleName})`}
      >
        See it in the text
      </button>
    </article>
  );
}
