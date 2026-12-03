// Kill-criterion validation: run the ClauseFinder ruleset against real
// policies and dump every finding for manual false-positive review.
// Usage: node scripts/validate-ruleset.ts [corpusDir] [outJson]

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { scanDocument } from "../src/engine/scan.ts";
import { RULE_COUNT } from "../src/engine/rules.ts";

const corpusDir = process.argv[2] ?? "evidence/ruleset-validation/corpus";
const outJson = process.argv[3] ?? "evidence/ruleset-validation/findings.json";

const files = readdirSync(corpusDir).filter((f) => f.endsWith(".txt")).sort();
const dump: Record<string, unknown> = { rules: RULE_COUNT, policies: {} };

let totalFindings = 0;
const ruleHitCounts = new Map<string, number>();

for (const file of files) {
  const text = readFileSync(join(corpusDir, file), "utf-8");
  const t0 = performance.now();
  const result = scanDocument(text);
  const ms = Math.round(performance.now() - t0);
  const bySeverity = { high: 0, medium: 0, low: 0 };
  for (const f of result.findings) bySeverity[f.severity]++;
  for (const f of result.findings) ruleHitCounts.set(f.ruleId, (ruleHitCounts.get(f.ruleId) ?? 0) + 1);
  totalFindings += result.findings.length;

  console.log(`\n=== ${file} — ${result.stats.words} words, ${result.stats.sentences} sentences, ${ms}ms ===`);
  console.log(`Findings: ${result.findings.length} (high ${bySeverity.high}, medium ${bySeverity.medium}, low ${bySeverity.low})`);
  for (const f of result.findings) {
    console.log(`\n  [${f.severity.toUpperCase()}] ${f.ruleId} ${f.ruleName}`);
    console.log(`    match: "${f.matchText}"`);
    console.log(`    quote: ${f.quote.slice(0, 220)}${f.quote.length > 220 ? "…" : ""}`);
  }

  (dump.policies as Record<string, unknown>)[file] = {
    words: result.stats.words,
    sentences: result.stats.sentences,
    ms,
    total: result.findings.length,
    bySeverity,
    findings: result.findings,
  };
}

dump.ruleHits = Object.fromEntries([...ruleHitCounts.entries()].sort((a, b) => b[1] - a[1]));
dump.totalFindings = totalFindings;
writeFileSync(outJson, JSON.stringify(dump, null, 2));
console.log(`\nTOTAL: ${totalFindings} findings across ${files.length} policies (${RULE_COUNT} rules)`);
console.log(`Full dump: ${outJson}`);
