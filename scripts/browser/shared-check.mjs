// Shared browser task: drive the deployed/local app like a user and record
// the core outcome, the representative case and the error path.
// Output: neutral findings for the slice review (no URLs, no model IDs).
// Usage: node scripts/browser/shared-check.mjs [url]

import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:5173";
const corpus = readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf-8");
const outDir = "evidence/review/inputs";

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1366, height: 625 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
const out = [];
const log = (s) => out.push(s);

// --- 1. First screen comprehension -----------------------------------------
await page.goto(url, { waitUntil: "networkidle" });
const h1 = await page.locator("h1").innerText();
const primaryLabel = await page.locator(".actions .btn-primary").innerText();
const secondaryLabel = await page.locator(".actions .btn-secondary").innerText();
log("# Shared browser task findings");
log("");
log("## First screen");
log(`- Headline: ${JSON.stringify(h1.trim())}`);
log(`- Primary action: ${JSON.stringify(primaryLabel.trim())}; secondary action: ${JSON.stringify(secondaryLabel.trim())}`);
log(`- Textarea present and focused on load: ${await page.evaluate(() => { const t = document.getElementById("tos-input"); return t !== null && document.activeElement === t; })}`);
log(`- Privacy line visible: ${JSON.stringify((await page.locator(".privacy").innerText()).slice(0, 130))}`);
log(`- Not-legal-advice footer visible: ${await page.locator(".site-footer").innerText() !== ""}`);

// --- 2. Core outcome: the bundled example -----------------------------------
const t0 = Date.now();
await page.click(".actions .btn-secondary");
await page.waitForSelector(".card", { timeout: 10000 });
const exampleMs = Date.now() - t0;
const exampleCards = await page.locator(".card").count();
const exampleBanner = await page.locator(".example-banner").count();
log("");
log("## Core outcome (one click, no account, no user data)");
log(`- Clicking the example button produced a ranked report in ${exampleMs} ms with ${exampleCards} findings.`);
log(`- Example labelling banner shown: ${exampleBanner === 1}`);
const exampleQuote = await page.locator(".card blockquote").first().innerText();
log(`- First finding's quote (verbatim from the bundled text): ${JSON.stringify(exampleQuote.slice(0, 100))}`);

// --- 3. Verifiability: click a finding ---------------------------------------
await page.locator(".card .jump-btn").first().click();
await page.waitForTimeout(700);
const marked = await page.locator(".src-mark.active").count();
log(`- Clicking the finding highlighted the matching sentence in the source pane: ${marked === 1}`);
const markText = marked ? await page.locator(".src-mark.active").innerText() : "";
const cardText = await page.locator(".card blockquote").first().innerText();
log(`- The highlighted sentence matches the finding's quote: ${JSON.stringify(markText) === JSON.stringify(cardText.replace(/^[“"]|["”]$/g, ""))}`);

// --- 4. Representative case (independent input, not the bundled example) ------
await page.click(".btn-edit");
await page.fill("#tos-input", corpus);
await page.click("button.btn-primary");
await page.waitForSelector(".card", { timeout: 10000 });
const ruleIds = await page.$$eval(".card .rule-id", (els) => [...new Set(els.map((e) => e.textContent?.trim()))]);
const big4 = ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"].filter((r) => !ruleIds.includes(r));
log("");
log("## Representative case (full real Discord ToS pasted by the user)");
log(`- Rule IDs found: ${ruleIds.join(", ")}`);
log(`- Required clause rules (ARB-1, ARB-4, CAW-1, IND-1, TRM-1): ${big4.length === 0 ? "all present" : "MISSING " + big4.join(", ")}`);
const summary = (await page.locator(".summary").innerText()).replace(/\n/g, " | ");
log(`- Summary bar: ${summary}`);
const quotes = await page.$$eval(".card blockquote", (els) => els.map((e) => e.textContent?.replace(/^[“"]/, "").replace(/[”"]$/, "")));
const nonVerbatim = quotes.filter((q) => q && !corpus.includes(q));
log(`- Verbatim check: ${quotes.length} quotes, ${nonVerbatim.length} not found in the pasted text`);

// --- 5. Copy the report (forwardable artifact) --------------------------------
await page.click(".summary-actions .btn-primary");
await page.waitForTimeout(300);
const copiedLabel = await page.locator(".summary-actions .btn-primary").innerText();
const report = await page.evaluate(() => navigator.clipboard.readText());
log("");
log("## Sharing artifact");
log(`- Button confirmation: ${JSON.stringify(copiedLabel.trim())}`);
log(`- Clipboard report length: ${report.length} chars; carries the required source note ("Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice."): ${report.includes("Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.")}`);

// --- 6. Error path: too-short paste -------------------------------------------
await page.click(".btn-edit");
await page.fill("#tos-input", "Too short.");
await page.click("button.btn-primary");
const errVisible = await page.locator("#input-error").isVisible();
const errText = errVisible ? await page.locator("#input-error").innerText() : "";
const focusBack = await page.evaluate(() => document.activeElement === document.getElementById("tos-input"));
const preserved = await page.locator("#tos-input").inputValue();
log("");
log("## Error path");
log(`- Too-short paste shows a message: ${errVisible} — ${JSON.stringify(errText)}`);
log(`- Cursor back in the field: ${focusBack}; user text preserved: ${JSON.stringify(preserved)}`);

// --- 7. No-match state ----------------------------------------------------------
await page.fill("#tos-input", "Welcome to the winter market. Every Saturday the bakers arrive at seven with warm bread and cinnamon rolls. Children skate on the pond until the lamps come on. The library stays open late, and the reading room is quiet. Bring a book, bring a friend, and take home something warm for supper.");
await page.click("button.btn-primary");
const emptyTitle = await page.locator(".empty-title").innerText().catch(() => "");
log(`- No-match text shows a clean empty state: ${JSON.stringify(emptyTitle)}`);

// --- 8. Rules inspector ----------------------------------------------------------
await page.evaluate(() => document.querySelector(".link-btn")?.click());
const ruleRows = await page.locator(".rule-row").count();
log(`- Rules inspector lists ${ruleRows} rules`);
await page.locator(".btn-back").click();
// Load the example again so the measured layout reflects a populated report.
await page.click(".btn-edit");
await page.click(".actions .btn-secondary");
await page.waitForSelector(".card");

// --- 8b. Measured viewport and layout observations ------------------------------
const layoutFacts = async (viewportName) => {
  const facts = await page.evaluate(() => {
    const vw = window.innerWidth;
    const inView = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth;
    };
    const allButtons = [...document.querySelectorAll("button")];
    const small = allButtons.filter((b) => b.getBoundingClientRect().height < 44).map((b) => b.textContent?.trim());
    const severityWords = [...document.querySelectorAll(".card .severity")].map((e) => e.textContent?.trim());
    const uniqueSeverity = [...new Set(severityWords)];
    const accentEls = [];
    for (const el of document.querySelectorAll("button, mark, .card, .source")) {
      const cs = getComputedStyle(el);
      if (cs.backgroundColor === "rgb(124, 77, 255)") accentEls.push(el.className || el.tagName);
    }
    const workspace = document.querySelector(".workspace");
    const ws = getComputedStyle(workspace);
    const findings = document.querySelector(".findings");
    const source = document.querySelector(".source");
    const stacked = findings.getBoundingClientRect().top < source.getBoundingClientRect().top &&
      Math.abs(findings.getBoundingClientRect().width - source.getBoundingClientRect().width) < 2;
    const bodySize = getComputedStyle(document.body).fontSize;
    const quoteSize = getComputedStyle(document.querySelector(".card blockquote")).fontSize;
    const labelSize = getComputedStyle(document.querySelector(".card .severity")).fontSize;
    return {
      vw,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      smallButtons: small,
      severityWordsVisible: uniqueSeverity,
      accentButtons: accentEls.filter((c) => String(c).includes("btn-primary")).length,
      nonPrimaryAccentButtons: accentEls.filter((c) => !String(c).includes("btn-primary")).length,
      workspaceTint: ws.backgroundColor,
      workspaceRadius: ws.borderRadius,
      panesStackedVertically: stacked,
      bodyPx: bodySize,
      quotePx: quoteSize,
      labelPx: labelSize,
      primaryInFold: inView(".btn-primary") ?? inView(".summary-actions .btn-primary"),
      headingInFold: inView("h1"),
    };
  });
  log(`- [${viewportName}] horizontal overflow: ${facts.overflowX}; buttons under 44px tall: ${facts.smallButtons.length === 0 ? "none" : JSON.stringify(facts.smallButtons)}; severity words shown next to icons: ${JSON.stringify(facts.severityWordsVisible)} (never colour alone)`);
  log(`- [${viewportName}] accent-colour controls: ${facts.accentButtons} primary button(s), other accent-filled controls: ${facts.nonPrimaryAccentButtons}; result container tint ${facts.workspaceTint} at ${facts.workspaceRadius} radius`);
  log(`- [${viewportName}] body ${facts.bodyPx}, quotes ${facts.quotePx}, severity labels ${facts.labelPx}; result panes stacked vertically: ${facts.panesStackedVertically}; primary button in fold: ${facts.primaryInFold}`);
};

await page.setViewportSize({ width: 1366, height: 625 });
await page.waitForTimeout(300);
log("");
log("## Viewport and layout observations (measured)");
await layoutFacts("desktop 1366x625, report state");
await page.setViewportSize({ width: 390, height: 760 });
await page.waitForTimeout(300);
await layoutFacts("mobile 390x760, report state");
await page.goto(url, { waitUntil: "networkidle" });
await page.setViewportSize({ width: 1366, height: 625 });
await page.waitForTimeout(300);
const firstFold = await page.evaluate(() => {
  const inView = (sel) => {
    const el = document.querySelector(sel);
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight;
  };
  return {
    heading: inView(".hero h1"),
    textarea: inView("#tos-input"),
    primary: inView(".actions .btn-primary"),
    secondary: inView(".actions .btn-secondary"),
  };
});
log(`- First screen at 1366x625 — heading, textarea and both buttons fully visible without scrolling: ${JSON.stringify(firstFold)}`);

// --- 9. Screenshots (first + result, desktop + mobile) ----------------------------
mkdirSync(outDir, { recursive: true });
const shot = async (vp, name) => {
  await page.setViewportSize(vp);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/${name}.png` });
};
// Re-navigate for first-state captures.
await page.goto(url, { waitUntil: "networkidle" });
await shot({ width: 1366, height: 625 }, "desktop-first");
await page.click(".actions .btn-secondary");
await page.waitForSelector(".card");
await shot({ width: 1366, height: 625 }, "desktop-result");
await page.goto(url, { waitUntil: "networkidle" });
await shot({ width: 390, height: 760 }, "mobile-first");
await page.click(".actions .btn-secondary");
await page.waitForSelector(".card");
await shot({ width: 390, height: 760 }, "mobile-result");

log("");
log(`- Screenshots written to ${outDir}/ (desktop-first, desktop-result, mobile-first, mobile-result)`);

writeFileSync(`${outDir}/findings.md`, out.join("\n") + "\n");
console.log(out.join("\n"));

const ok =
  big4.length === 0 &&
  nonVerbatim.length === 0 &&
  marked === 1 &&
  errVisible &&
  emptyTitle !== "" &&
  exampleCards > 0;
await browser.close();
console.log(ok ? "\nSHARED CHECK PASSED" : "\nSHARED CHECK FAILED");
process.exit(ok ? 0 : 1);
