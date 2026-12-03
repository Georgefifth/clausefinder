// Dumps every finding card our report shows for the Discord ToS: rule id, family, quote,
// and whether each quote is verbatim in the corpus + its line number in the source file.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/ux-benchmark";
const SRC = "evidence/ruleset-validation/corpus/discord.txt";
const tos = fs.readFileSync(SRC, "utf8");
const norm = (s) => s.replace(/[“”]/g, '"').replace(/[\u200b\u200c\u200d\ufeff]/g, "").replace(/\s+/g, " ").trim();
const NTOS = norm(tos);
const lineOf = (quote) => {
  const at = NTOS.indexOf(norm(quote).replace(/^"|"$/g, ""));
  if (at < 0) return null;
  // approximate source line by re-walking the raw text to the same normalized prefix
  const clean = tos.replace(/[\u200b\u200c\u200d\ufeff]/g, "");
  const rawNeedle = norm(quote).replace(/^"|"$/g, "").slice(0, 40);
  const idx = norm(clean).indexOf(rawNeedle);
  if (idx < 0) return null;
  let raw = 0, seen = 0, line = 1;
  const lines = clean.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const ln = norm(lines[i]);
    if (!ln) { line = i + 1; continue; }
    seen += ln.length + 1;
    if (seen > idx) { raw = i + 1; break; }
  }
  return raw || line;
};

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 1 })).newPage();
await page.goto("http://localhost:5173", { waitUntil: "networkidle" });
await page.locator("textarea").fill(tos);
await page.getByRole("button", { name: /find the red flags/i }).click();
await page.locator("article.card").first().waitFor({ timeout: 30000 });

const cards = await page.evaluate(() =>
  [...document.querySelectorAll("article.card")].map((c) => ({
    severity: c.querySelector(".severity")?.innerText.trim(),
    family: c.querySelector(".card-family")?.innerText.trim(),
    rule: c.querySelector(".card-rule")?.innerText.replace(/\s+/g, " ").trim(),
    quote: c.querySelector("blockquote")?.innerText.replace(/\s+/g, " ").trim(),
    plain: c.innerText.match(/IN PLAIN ENGLISH\s*([\s\S]*?)(WHAT YOU CAN DO|$)/)?.[1]?.replace(/\s+/g, " ").trim(),
  }))
);

const rows = cards.map((c) => ({
  ...c,
  verbatim: NTOS.includes(norm(c.quote || "").replace(/^"|"$/g, "")),
  sourceLineEstimate: lineOf(c.quote || ""),
}));
const text = rows
  .map((r, i) => `${String(i + 1).padStart(2)}. [${r.severity}] ${r.family} · ${r.rule}\n    quote: ${r.quote}\n    plain: ${r.plain}\n    verbatim=${r.verbatim} ~line ${r.sourceLineEstimate}`)
  .join("\n\n");
fs.writeFileSync(`${OUT}/ours-all-findings.txt`, text + "\n");

// which operative clauses are quoted anywhere in the report?
const joined = rows.map((r) => norm(r.quote || "")).join(" || ");
const probe = (needle) => joined.includes(norm(needle));
const coverage = {
  "operative binding arbitration (line ~295)": probe("either Party may initiate binding arbitration as the sole means to resolve Disputes"),
  "operative class action waiver (line ~285)": probe("you may not bring a claim as a plaintiff or a class member"),
  "operative indemnity (line ~237)": probe("You will indemnify and hold Discord and its officers, directors, employees and agents harmless"),
  "operative termination (line ~?)": probe("we reserve the right to suspend or terminate your account"),
  "the document's own IMPORTANT NOTE (line 101)": probe("IMPORTANT NOTE: The section titled"),
  allVerbatim: rows.every((r) => r.verbatim),
  counts: { total: rows.length, high: rows.filter((r) => r.severity === "Serious").length },
};
fs.writeFileSync(`${OUT}/ours-clause-coverage.json`, JSON.stringify(coverage, null, 2));
console.log(JSON.stringify(coverage, null, 2));
console.log("\nfirst 12 rules:", rows.slice(0, 12).map((r) => r.rule).join(" | "));
await browser.close();
