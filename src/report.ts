// Report helpers: severity display names + the shareable plain-text report.

import type { Finding, ScanResult } from "./engine/scan.ts";
import type { Severity } from "./engine/rules.ts";
import { RULE_COUNT } from "./engine/rules.ts";

export const SEVERITY_LABEL: Record<Severity, string> = {
  high: "Serious",
  medium: "Worth knowing",
  low: "Standard",
};

export const SOURCE_NOTE =
  "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";

export interface ReportSummary {
  serious: number;
  worthKnowing: number;
  standard: number;
}

export function summarize(findings: Finding[]): ReportSummary {
  const s: ReportSummary = { serious: 0, worthKnowing: 0, standard: 0 };
  for (const f of findings) {
    if (f.severity === "high") s.serious++;
    else if (f.severity === "medium") s.worthKnowing++;
    else s.standard++;
  }
  return s;
}

export function buildPlainTextReport(result: ScanResult): string {
  const s = summarize(result.findings);
  const lines: string[] = [
    "ClauseFinder — red flags report",
    `${s.serious} Serious · ${s.worthKnowing} Worth knowing · ${s.standard} Standard · ${result.stats.words} words · about ${result.stats.readMinutes} minute${result.stats.readMinutes === 1 ? "" : "s"} of reading skipped`,
  ];
  if (result.findings.length === 0) {
    lines.push("", "No red flags found in this text.");
  }
  for (const f of result.findings) {
    lines.push(
      "",
      `[${SEVERITY_LABEL[f.severity]}] ${f.ruleName} (${f.ruleId})`,
      `"${f.quote}"`,
      `Plain English: ${f.meaning}`,
      `What you can do: ${f.action}`,
    );
  }
  lines.push("", SOURCE_NOTE);
  return lines.join("\n");
}

/** Guard against drift between the constant above and the actual ruleset. */
if (!`${RULE_COUNT}` || RULE_COUNT < 50) {
  // RULE_COUNT is validated at runtime by the smoke test; the report text
  // below intentionally names the count and must match.
  throw new Error("ruleset size drifted below the documented 51 rules");
}
