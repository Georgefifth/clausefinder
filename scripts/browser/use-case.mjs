// Representative product-use case: paste the FULL Discord ToS (an independent
// real input, not the bundled excerpt) into the running app and record what a
// user gets. Evidence for evidence/slice/product-use-case.md.
// Usage: node scripts/browser/use-case.mjs [url]

import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:5173";
const corpus = readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf-8");
const EXPECTED_RULES = ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"];

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1366, height: 625 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();

const out = [];
const log = (s) => out.push(s);

await page.goto(url, { waitUntil: "networkidle" });
log(`# Representative product-use case run — ${new Date().toISOString()}`);
log(`- Input: full Discord Terms of Service (evidence/ruleset-validation/corpus/discord.txt, ${corpus.trim().split(/\s+/).length} words, fetched 2026-12-03) — independent of the bundled example excerpt.`);
log(`- URL: ${url}`);

const t0 = Date.now();
await page.fill("#tos-input", corpus);
await page.click("button.btn-primary");
await page.waitForSelector(".card", { timeoutMs: 10000 });
const scanMs = Date.now() - t0;
log(`- Steps: pasted the full ToS into the input → clicked "Find the red flags" → report rendered in ${scanMs} ms.`);

const cards = await page.locator(".card").count();
const ruleIds = await page.$$eval(".card .rule-id", (els) => els.map((e) => e.textContent?.trim()));
const summary = await page.locator(".summary").innerText();
log(`- Observed: ${cards} findings. Rule IDs: ${[...new Set(ruleIds)].join(", ")}`);
log(`- Summary bar: ${summary.replace(/\n/g, " | ")}`);

const missing = EXPECTED_RULES.filter((r) => !ruleIds.includes(r));
log(`- Expected big-4 rules (ARB-1, ARB-4, CAW-1, IND-1, TRM-1): ${missing.length === 0 ? "ALL PRESENT" : "MISSING: " + missing.join(", ")}`);

// Verbatim check: every quote on screen exists in the pasted text.
const quotes = await page.$$eval(".card blockquote", (els) =>
  els.map((e) => e.textContent?.replace(/^[“"]/, "").replace(/[”"]$/, "")),
);
const nonVerbatim = quotes.filter((q) => q && !corpus.includes(q));
log(`- Verbatim: ${quotes.length} quotes displayed, ${nonVerbatim.length} not found in the pasted text.`);

// Click the TRM-1 card → source pane highlights the exact sentence.
const trmCard = page.locator(".card", { hasText: "TRM-1" }).first();
await trmCard.locator(".jump-btn").click();
await page.waitForTimeout(700);
const activeMark = await page.locator(".src-mark.active").count();
const activeText = activeMark ? await page.locator(".src-mark.active").innerText() : "";
log(`- Click-to-verify: clicked the TRM-1 card → ${activeMark} sentence highlighted in the source pane.`);
log(`- Highlighted sentence (first 120 chars): ${JSON.stringify(activeText.slice(0, 120))}`);

// Copy the report and check its content.
await page.click(".summary-actions .btn-primary");
await page.waitForTimeout(300);
const copiedLabel = await page.locator(".summary-actions .btn-primary").innerText();
log(`- Copy: button label after click = ${JSON.stringify(copiedLabel)}.`);
const report = await page.evaluate(() => navigator.clipboard.readText());
const hasSourceNote = report.includes("Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.");
log(`- Clipboard report: ${report.length} chars; required source note present: ${hasSourceNote}; findings listed: ${(report.match(/\[Serious\]|\[Worth knowing\]|\[Standard\]/g) ?? []).length}.`);

// Screenshots for the evidence folder.
mkdirSync("evidence/slice", { recursive: true });
await page.screenshot({ path: "evidence/slice/use-case-desktop-report.png" });
await page.setViewportSize({ width: 390, height: 760 });
await page.waitForTimeout(400);
await page.screenshot({ path: "evidence/slice/use-case-mobile-report.png" });
log(`- Screenshots: evidence/slice/use-case-desktop-report.png, evidence/slice/use-case-mobile-report.png`);

// Bad-input path check (short paste) at mobile width too.
await page.click(".btn-edit");
await page.fill("#tos-input", "Short text.");
await page.click("button.btn-primary");
const errVisible = await page.locator("#input-error").isVisible();
const errText = errVisible ? await page.locator("#input-error").innerText() : "(no error shown)";
log(`- Error path: 11-character paste → error shown: ${errVisible} — ${JSON.stringify(errText)}`);

const ok = missing.length === 0 && nonVerbatim.length === 0 && activeMark >= 1 && hasSourceNote && errVisible;
log(`\nVERDICT: ${ok ? "PROMISED BENEFIT DEMONSTRATED" : "REPAIR NEEDED"}`);
writeFileSync("evidence/slice/use-case-run.txt", out.join("\n") + "\n");
console.log(out.join("\n"));

await browser.close();
process.exit(ok ? 0 : 1);
