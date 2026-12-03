// Stage 5: re-run all 8 real-input fixtures against the LIVE build and record fresh results.
// Run from project root: node evidence/scripts/run-fixtures-live.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-fixtures";
fs.mkdirSync(OUT, { recursive: true });

const corpus = (name) => fs.readFileSync(`evidence/ruleset-validation/corpus/${name}`, "utf8");
const cases = [
  { id: "case1-discord", file: "discord.txt", expectRules: ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"] },
  { id: "case2-microsoft", file: "microsoft.txt", expectRules: ["ARB-1", "CAW-2"] },
  { id: "case3-steam", file: "steam.txt", expectRules: ["UNI-1", "TRM-2"] },
  { id: "case4-spotify", file: "spotify.txt", expectRules: ["LIA-5", "TRI-1", "MRL-1"] },
  { id: "case5-apple", file: "apple.txt", expectRules: ["IND-1", "LIC-1"] },
  { id: "case6-google", file: "google.txt", expectRules: ["VEN-1", "LIA-2"] },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const results = [];
for (const c of cases) {
  const text = corpus(c.file);
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.fill("#tos-input", text);
  await page.click("text=Find the red flags");
  await page.waitForSelector(".card, .empty", { timeout: 20000 });
  const ms = Date.now() - t0;
  const info = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("article.card")];
    const ids = cards.map((card) => card.querySelector(".rule-id")?.textContent.trim());
    const sev = { Serious: 0, "Worth knowing": 0, Standard: 0 };
    cards.forEach((card) => {
      const s = card.querySelector(".severity")?.textContent.trim();
      if (s && s in sev) sev[s]++;
    });
    const summary = document.querySelector(".summary, .summary-bar, [class*=summary]")?.textContent.replace(/\s+/g, " ").slice(0, 200);
    const quote = cards[0]?.querySelector("blockquote")?.textContent.slice(0, 180);
    const quoteInSource = quote ? document.querySelector(".source, [class*=source]")?.textContent.includes(quote.replace(/[“”]/g, "").slice(0, 80)) : null;
    return { count: cards.length, ids, sev, summary, quote, quoteInSource };
  });
  const missing = c.expectRules.filter((r) => !info.ids.includes(r));
  const verdict = missing.length === 0 && info.count > 0 && info.quoteInSource !== false ? "PASS" : "FAIL";
  results.push({ case: c.id, words: text.trim().split(/\s+/).length, ms, findings: info.count, sev: info.sev, expectedRules: c.expectRules, missing, quoteVerbatimInSource: info.quoteInSource, verdict, summary: info.summary, firstQuote: info.quote });
  console.log(`${verdict}  ${c.id}: ${info.count} findings, ${ms}ms, missing=${JSON.stringify(missing)}, quoteInSource=${info.quoteInSource}`);
}

// case 7: benign prose -> no-flags state
{
  const benign = fs.readFileSync("evidence/fixtures/benign-prose.txt", "utf8");
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.fill("#tos-input", benign);
  await page.click("text=Find the red flags");
  await page.waitForSelector(".empty, .card", { timeout: 20000 });
  const state = await page.evaluate(() => ({
    empty: !!document.querySelector(".empty"),
    emptyText: document.querySelector(".empty")?.textContent.replace(/\s+/g, " ").trim().slice(0, 120),
    cards: document.querySelectorAll("article.card").length,
    sourceKept: !!document.querySelector(".source, [class*=source]"),
  }));
  const verdict = state.empty && state.cards === 0 ? "PASS" : "FAIL";
  results.push({ case: "case7-benign-prose", chars: benign.length, ...state, verdict });
  console.log(`${verdict}  case7-benign-prose: empty=${state.empty} cards=${state.cards} text="${state.emptyText}"`);
}

// case 8: short input -> error message, focus kept, text preserved
{
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.fill("#tos-input", "Too short.");
  await page.click("text=Find the red flags");
  const state = await page.evaluate(() => ({
    error: document.querySelector(".input-error")?.textContent.trim(),
    focusIsTextarea: document.activeElement?.id === "tos-input",
    value: document.querySelector("#tos-input")?.value,
    cards: document.querySelectorAll("article.card").length,
  }));
  const verdict =
    state.error && state.error.includes("at least a few sentences") && state.focusIsTextarea && state.value === "Too short." && state.cards === 0
      ? "PASS"
      : "FAIL";
  results.push({ case: "case8-short-input", ...state, verdict });
  console.log(`${verdict}  case8-short-input: error="${state.error}" focus=${state.focusIsTextarea} value="${state.value}"`);
}

fs.writeFileSync(`${OUT}/fixtures-live-rerun.json`, JSON.stringify({ url: URL, at: new Date().toISOString(), results, consoleErrors: errors }, null, 2));
await browser.close();
const fails = results.filter((r) => r.verdict === "FAIL").length;
console.log(fails === 0 ? "ALL 8 FIXTURES PASS ON LIVE" : `${fails} FIXTURE(S) FAIL`);
process.exit(fails === 0 ? 0 : 1);
