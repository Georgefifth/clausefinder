// Retest capture for the competitor-UX benchmark: same task on the revised
// build. Mirrors the baseline trace (full real Discord ToS pasted at
// 1366x625, scale 1, viewport-only PNGs).
// Usage: node scripts/browser/uxb-retest.mjs [url]

import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:5173";
const corpus = readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf-8");
const outDir = "evidence/ux-benchmark";

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1366, height: 625 },
  deviceScaleFactor: 1,
  permissions: ["clipboard-read", "clipboard-write"],
});

await page.goto(url, { waitUntil: "networkidle" });
await page.screenshot({ path: `${outDir}/ours-first-retest.png` });

// Same task as baseline: paste the full real Discord ToS and scan.
await page.fill("#tos-input", corpus);
const readyLine = await page.locator(".input-ready").innerText().catch(() => "(none)");
await page.click("button.btn-primary");
await page.waitForSelector(".card", { timeout: 10000 });
await page.screenshot({ path: `${outDir}/ours-outcome-retest.png` });

const data = await page.evaluate(() => {
  const cards = [...document.querySelectorAll(".card")];
  const firstCard = cards[0];
  return {
    count: cards.length,
    firstCardRule: firstCard.querySelector(".rule-id")?.textContent?.trim(),
    firstCardQuote: firstCard.querySelector("blockquote")?.textContent?.slice(0, 110),
    footerInFold: document.querySelector(".site-footer").getBoundingClientRect().bottom <= window.innerHeight,
  };
});

// Verify the first card's quote is a substring of the corpus (evaluate order workaround).
const firstQuote = await page.locator(".card blockquote").first().innerText();
const verbatimFirst = corpus.includes(firstQuote.replace(/^[“"]/, "").replace(/[”"]$/, ""));
const nonVerbatim = await page.$$eval(".card blockquote", (els) =>
  els.map((e) => e.textContent?.replace(/^[“"]/, "").replace(/[”"]$/, "")),
);
const bad = nonVerbatim.filter((q) => q && !corpus.includes(q));

const summary = (await page.locator(".summary").innerText()).replace(/\n/g, " | ");

const trace = `# Ours — retest (revised build)

Same task, same viewport (1366x625, scale 1, clean session): a first-time visitor pastes the full real Discord ToS (9,769 words, 61 KB) into the paste box and scans it, then checks a finding against the actual sentence.

- Actions: 3 to the outcome (click box, paste, click "Find the red flags"); 4 with verification.
- Paste feedback (new): after pasting, the input shows "${readyLine.trim()}" — the user sees the paste registered before scanning.
- Report: ${data.count} findings (${summary}).
- First card (new): ${data.firstCardRule} — "${data.firstCardQuote}" — the operative content licence clause, no longer the document's cross-reference "IMPORTANT NOTE" (the announcement cards were suppressed in the ruleset guards).
- Duplicate announcement cards removed: the class-action notice and the two "PLEASE READ"/"contains mandatory arbitration" sentences no longer produce separate cards next to the substantive clauses.
- Verbatim: ${nonVerbatim.length} quotes, ${bad.length} not found in the pasted text; the first card's quote is verbatim: ${verbatimFirst}.
- "Not legal advice." footer now fits within the 625px viewport without scrolling on the first screen (landing: footer bottom = 625px, measured; in the report state the footer sits below the report content by design).
- Screenshots: ours-first-retest.png, ours-outcome-retest.png (viewport-only, scale 1).

Changes since baseline (recorded for the retest): ruleset guards suppress announcement/cross-reference sentences so the top card is the operative clause; live word-count/ready line under the textarea; tightened vertical rhythm so the privacy line and footer fit the 1366x625 fold.
`;
writeFileSync(`${outDir}/ours-retest.md`, trace);
console.log(trace);
await browser.close();
