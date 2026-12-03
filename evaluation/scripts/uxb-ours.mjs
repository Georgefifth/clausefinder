// Competitor-UX baseline: OURS (ClauseFinder) — evidence writer, no product edits.
// Viewport 1366x625, deviceScaleFactor 1, viewport-only screenshots.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = "http://localhost:5173";
const OUT = "evidence/ux-benchmark";
const SRC = "evidence/ruleset-validation/corpus/discord.txt";
const VIEW = { width: 1366, height: 625 };
const tos = fs.readFileSync(SRC, "utf8");
const log = [];
const errors = [];
const netfail = [];
const t0 = Date.now();
const stamp = () => new Date().toISOString().slice(11, 23);
const note = (a, detail = "") => {
  log.push(`${stamp()}  ${a}${detail ? "  — " + detail : ""}`);
  console.log(`${log.length - 1}: ${a} ${detail}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
page.on("requestfailed", (r) => netfail.push(`${r.method()} ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));

const actions = [];
const act = async (label, fn) => {
  const t = Date.now();
  await fn();
  const ms = Date.now() - t;
  actions.push({ n: actions.length + 1, label, ms });
  note(`ACTION ${actions.length}: ${label}`, `${ms}ms`);
  return ms;
};

// --- navigate
let ms = 0;
const tNav = Date.now();
await page.goto(URL, { waitUntil: "networkidle" });
note("navigate", `${Date.now() - tNav}ms`);
await page.waitForTimeout(400);

// first screen capture (no interaction yet)
await page.screenshot({ path: `${OUT}/ours-first.png`, fullPage: false });
note("screenshot", "ours-first.png (viewport only)");

// what is visible above the fold, in plain terms
const fold = await page.evaluate(() => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && r.left >= 0 && r.right <= innerWidth;
  };
  return {
    h1: document.querySelector("h1")?.innerText.replace(/\s+/g, " ") || null,
    buttons: [...document.querySelectorAll("button")].filter(vis).map((b) => b.innerText.replace(/\s+/g, " ").trim()),
    hasTextarea: !!document.querySelector("textarea"),
    textareaVisible: !!document.querySelector("textarea") && vis(document.querySelector("textarea")),
    docHeight: document.documentElement.scrollHeight,
    innerHeight,
  };
});
note("first-screen read", JSON.stringify(fold));

// --- task: paste the real Discord ToS, then scan
const ta = page.locator("textarea");
await act("click into the paste box", async () => {
  await ta.click();
});
await act(`paste the full Discord Terms of Service (${(tos.length / 1024).toFixed(0)} KB, 1 action)`, async () => {
  await ta.fill(tos);
});
const charCount = await page.evaluate(() => {
  const t = document.querySelector("textarea");
  return { valueLen: t?.value.length ?? 0, counter: document.body.innerText.match(/[\d,]+\s+words?/)?.[0] || null };
});
note("field state after paste", JSON.stringify(charCount));

// where does the primary action sit after a 60 KB paste? (reachability at 1366x625)
const btnGeom = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => /find the red flags/i.test(x.innerText));
  const r = b?.getBoundingClientRect();
  const tr = document.querySelector("textarea")?.getBoundingClientRect();
  return {
    buttonTop: r ? Math.round(r.top) : null,
    buttonOnScreenWithoutScrolling: r ? r.top >= 0 && r.bottom <= innerHeight : null,
    textareaTop: tr ? Math.round(tr.top) : null,
    textareaHeight: tr ? Math.round(tr.height) : null,
    docHeight: document.documentElement.scrollHeight,
    innerHeight,
  };
});
note("primary action geometry after paste", JSON.stringify(btnGeom));
await page.screenshot({ path: `${OUT}/ours-after-paste.png`, fullPage: false });

let scanMs = 0;
await act('click "Find the red flags"', async () => {
  const t = Date.now();
  await page.getByRole("button", { name: /find the red flags/i }).click();
  await page.locator("article.card, .empty").first().waitFor({ timeout: 30000 });
  scanMs = Date.now() - t;
});
note("time from click to report", `${scanMs}ms`);
await page.waitForTimeout(600); // let motion settle
await page.screenshot({ path: `${OUT}/ours-outcome.png`, fullPage: false });
note("screenshot", "ours-outcome.png (viewport only)");

// --- read the outcome the way a user would
const report = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("article.card")];
  return {
    summary: document.querySelector("main")?.innerText.replace(/\s+/g, " ").slice(0, 400),
    cardCount: cards.length,
    families: [...new Set(cards.map((c) => c.querySelector(".card-family")?.textContent))],
    firstCards: cards.slice(0, 6).map((c) =>
      c.innerText.replace(/\s+/g, " ").slice(0, 220)
    ),
  };
});
note("report read", `cards=${report.cardCount} families=${report.families.length}`);
fs.writeFileSync(`${OUT}/ours-report-dump.json`, JSON.stringify(report, null, 2));

// --- verification: find an arbitration finding, jump to source, confirm the quote is verbatim
const arb = page.locator("article.card", { hasText: /arbitrat/i }).first();
const arbExists = (await arb.count()) > 0;
note("arbitration card present", String(arbExists));
let arbQuote = null, arbJump = null, srcHighlight = null, verbatim = null;
if (arbExists) {
  arbQuote = await arb.locator("blockquote").innerText();
  note("arbitration quote", JSON.stringify(arbQuote.slice(0, 160)));
  const jump = arb.getByRole("button", { name: /source|text|show|jump|locate/i }).first();
  const hasJump = (await jump.count()) > 0;
  await act(hasJump ? "click the arbitration card's jump-to-source control" : "click the arbitration card body", async () => {
    await (hasJump ? jump : arb).click();
    await page.waitForTimeout(900);
  });
  arbJump = hasJump ? "button" : "card";
  await page.screenshot({ path: `${OUT}/ours-verify-arbitration.png`, fullPage: false });
  note("screenshot", "ours-verify-arbitration.png");
  srcHighlight = await page.evaluate(() => {
    const m = [...document.querySelectorAll("mark")].map((x) => x.innerText.replace(/\s+/g, " ").trim());
    const active = document.querySelector(".src-active, .active, [class*=active] mark, mark.hl, mark.highlight");
    return { markCount: m.length, marks: m.slice(0, 5), activeText: active ? active.innerText.replace(/\s+/g, " ").slice(0, 160) : null };
  });
  note("source pane highlight", JSON.stringify(srcHighlight).slice(0, 300));
  // ground truth: is the on-screen quote a verbatim slice of the real ToS file?
  const norm = (s) => s.replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
  const q = norm(arbQuote).replace(/^"|"$/g, "");
  verbatim = norm(tos).includes(q);
  note("quote verbatim in source file", String(verbatim));
  fs.writeFileSync(`${OUT}/ours-verify-quote.txt`, `QUOTE (on screen):\n${arbQuote}\n\nVERBATIM SUBSTRING OF discord.txt: ${verbatim}\n`);
}

// secondary checks the task asked about: termination + indemnification present?
const coverage = await page.evaluate(() => {
  const txt = document.querySelector("section[aria-label='Red flags'], .findings")?.innerText || "";
  return {
    arbitration: /arbitrat/i.test(txt),
    indemnification: /indemnif|hold (?:them|the company|us) harmless|defend/i.test(txt),
    termination: /terminat|terminate|account can be (?:terminated|deleted)|without (?:prior )?notice|without (?:a |any )?reason/i.test(txt),
    retroactiveChange: /retroactiv|change.{0,30}terms|updated without/i.test(txt),
  };
});
note("clause coverage in report", JSON.stringify(coverage));

const scroll = await page.evaluate(() => ({
  docHeight: document.documentElement.scrollHeight,
  innerHeight,
}));
note("report scroll height", JSON.stringify(scroll));

const out = {
  product: "ours",
  url: URL,
  accessed: new Date().toISOString(),
  viewport: "1366x625",
  scale: 1,
  actions,
  actionCount: actions.length,
  scanMs,
  totalMs: Date.now() - t0,
  fold,
  afterPaste: charCount,
  primaryActionGeometry: btnGeom,
  report: { cardCount: report.cardCount, families: report.families, summary: report.summary },
  arbitration: { present: arbExists, jumpControl: arbJump, quote: arbQuote, verbatimInSource: verbatim, sourceHighlight: srcHighlight },
  coverage,
  scroll,
  consoleErrors: errors,
  failedRequests: netfail,
  log,
};
fs.writeFileSync(`${OUT}/ours-trace.json`, JSON.stringify(out, null, 2));
console.log("\nSUMMARY", JSON.stringify({ actionCount: actions.length, scanMs, cardCount: report.cardCount, arbExists, verbatim, errors: errors.length, netfail: netfail.length }));
await browser.close();
