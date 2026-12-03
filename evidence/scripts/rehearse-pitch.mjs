// Stage 5 pitch rehearsal: verify each claim in project/pitch.md against the LIVE product.
// Run from project root: node evidence/scripts/rehearse-pitch.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-fixtures";
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

// The ten-second demo: open the link cold -> click "Try a real example"
const t0 = Date.now();
await page.goto(URL, { waitUntil: "load" });
await page.click("text=Try a real example");
await page.waitForSelector("article.card");
const demoMs = Date.now() - t0;
check("ten-second demo: example -> report in under 3 s", demoMs < 3000, `${demoMs} ms cold`);

const state = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("article.card")];
  const ids = cards.map((c) => c.querySelector(".rule-id")?.textContent.trim());
  const names = cards.map((c) => c.querySelector(".card-rule")?.textContent.replace(/\s+/g, " ").trim());
  const sevOrder = cards.map((c) => c.querySelector(".severity")?.textContent.trim());
  const meaning = cards[0]?.querySelector(".card-meaning")?.textContent.replace(/\s+/g, " ").trim().slice(0, 120);
  const action = cards[0]?.querySelector(".card-action")?.textContent.replace(/\s+/g, " ").trim().slice(0, 120);
  const quote = cards[0]?.querySelector("blockquote")?.textContent.trim().slice(0, 140);
  const source = document.querySelector(".source, [class*=source]")?.textContent || "";
  const banner = document.querySelector(".example-banner")?.textContent.replace(/\s+/g, " ").trim();
  return { count: cards.length, ids, names, sevOrder, meaning, action, quote, banner, quoteInSource: quote ? source.includes(quote.replace(/[“”]/g, "").slice(0, 100)) : false };
});

check("real excerpt of Discord's ToS (labelled example)", /Discord.*Terms of Service/.test(state.banner || ""), state.banner?.slice(0, 80));
const rankMap = { Serious: 0, "Worth knowing": 1, Standard: 2 };
const ranks = state.sevOrder.map((s) => rankMap[s]);
const sorted = ranks.every((r, i) => i === 0 || ranks[i - 1] <= r);
check("report is ranked Serious -> Worth knowing -> Standard", sorted, `first 6: ${state.sevOrder.slice(0, 6).join(", ")}`);
check("the exact sentence from your own text (verbatim)", state.quoteInSource, state.quote?.slice(0, 90));
check("rule that matched it, name + ID", state.ids.length === state.count && state.names.every((n) => /\b[A-Z]{3}-\d\b/.test(n)), state.names[0]);
check("one-line plain-English meaning", /In plain English/.test(state.meaning || ""), state.meaning?.slice(0, 80));
check("one concrete thing you can do", /What you can do/.test(state.action || ""), state.action?.slice(0, 80));

// Discord's actual arbitration, jury-trial waiver, termination sentence
const want = ["ARB-1", "ARB-4", "CAW-1", "TRM-1"];
check("arbitration clause, jury waiver, class-action waiver, termination present in the example", want.every((r) => state.ids.includes(r)), want.filter((r) => !state.ids.includes(r)).join(",") || "all present");

// Click a finding and the sentence lights up
await page.click("article.card:nth-child(1) h3");
await page.waitForTimeout(1300);
const lit = await page.evaluate(() => {
  const p = document.querySelector("[data-fid].pulse");
  if (!p) return null;
  const r = p.getBoundingClientRect();
  return { inView: r.top >= 0 && r.bottom <= window.innerHeight, text: p.textContent.slice(0, 90) };
});
check("click a finding -> the sentence lights up in your own text", !!lit && lit.inView, lit?.text);

// Copy the report to send to anyone
await page.click("text=Copy report");
await page.waitForTimeout(400);
const clip = await page.evaluate(() => navigator.clipboard.readText());
check("copy the report", clip.includes("ARB-1") && clip.includes("Not legal advice") && clip.length > 400, `${clip.length} chars on clipboard`);

// Full core flow with prepared example data (the representative case from the pitch)
const discord = fs.readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf8");
await page.click("text=Scan different text");
await page.fill("#tos-input", discord);
const t1 = Date.now();
await page.click("text=Find the red flags");
await page.waitForSelector("article.card");
const scanMs = Date.now() - t1;
const full = await page.evaluate(() => ({
  count: document.querySelectorAll("article.card").length,
  summary: document.querySelector(".summary, [class*=summary]")?.textContent.replace(/\s+/g, " ").slice(0, 160),
}));
check("full core flow with prepared data (9,769-word Discord ToS)", full.count >= 20 && scanMs < 3000, `${full.count} findings in ${scanMs} ms — ${full.summary}`);

// Rules inspectable: the 51-rules view exists in the product
await page.click("text=See the 51 rules");
await page.waitForSelector(".rules-wrap, [class*=rule]");
const rules = await page.evaluate(() => document.querySelectorAll("tbody tr, .rule-row, li").length);
check("the ruleset is inspectable from the app (See the 51 rules)", rules >= 51, `${rules} rows`);

check("zero console/page errors during the whole rehearsal", errors.length === 0, errors.slice(0, 2).join(" | ") || "clean");

fs.writeFileSync(`${OUT}/pitch-rehearsal.json`, JSON.stringify({ url: URL, at: new Date().toISOString(), results, consoleErrors: errors }, null, 2));
await browser.close();
const fails = results.filter((r) => !r.ok).length;
console.log(fails === 0 ? "PITCH REHEARSAL: EVERY CLAIM PASSES" : `${fails} PITCH CLAIM(S) FAIL`);
process.exit(fails === 0 ? 0 : 1);
