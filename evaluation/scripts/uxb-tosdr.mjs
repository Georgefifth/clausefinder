// Competitor-UX baseline: ToS;DR — evidence writer, no product edits.
// Same task at the same viewport: 1366x625, scale 1, viewport-only screenshots.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const START = "https://tosdr.org/";
const OUT = "evidence/ux-benchmark";
const VIEW = { width: 1366, height: 625 };
const log = [];
const errors = [];
const netfail = [];
const stamp = () => new Date().toISOString().slice(11, 23);
const note = (a, d = "") => { log.push(`${stamp()}  ${a}${d ? "  — " + d : ""}`); console.log(`${a} ${d}`); };

const actions = [];
const act = async (label, fn) => {
  const t = Date.now();
  const r = await fn();
  actions.push({ n: actions.length + 1, label, ms: Date.now() - t });
  note(`ACTION ${actions.length}: ${label}`, `${Date.now() - t}ms`);
  return r;
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, locale: "en-US" });
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
page.on("requestfailed", (r) => netfail.push(`${r.method()} ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));

const t0 = Date.now();
await page.goto(START, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 25000 }).catch(() => note("networkidle", "not reached in 25s"));
note("landed", page.url());
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/tosdr-first.png`, fullPage: false });
note("screenshot", "tosdr-first.png");

const firstScreen = await page.evaluate(() => {
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0; };
  return {
    url: location.href,
    title: document.title,
    h1: document.querySelector("h1")?.innerText.replace(/\s+/g, " ") || null,
    visibleInputs: [...document.querySelectorAll("input,select,button,a.btn")].filter(vis).map((e) => `${e.tagName}:${(e.getAttribute("placeholder") || e.innerText || e.name || "").replace(/\s+/g, " ").trim().slice(0, 40)}`).slice(0, 14),
    docHeight: document.documentElement.scrollHeight,
  };
});
note("first-screen read", JSON.stringify(firstScreen).slice(0, 500));

// --- Task: find what ToS;DR tells a first-time visitor about Discord's terms.
// Path 1: the site's own search box (what a user would use).
const search = page.locator("#searchInput, input[placeholder*='service' i]").first();
let searchWorked = false;
try {
  await act("click the 'Search for a service...' box", async () => { await search.click(); });
  await act("type \"Discord\" into it", async () => { await search.fill("Discord"); });
  await act("submit the search (Enter)", async () => {
    await search.press("Enter");
    await page.waitForURL(/search/i, { timeout: 20000 });
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
  });
  searchWorked = true;
} catch (e) {
  note("search box path failed", String(e).slice(0, 200));
  await page.screenshot({ path: `${OUT}/tosdr-search-fail.png`, fullPage: false });
}
note("on", page.url());
await page.screenshot({ path: `${OUT}/tosdr-search.png`, fullPage: false });

const results = await page.evaluate(() => {
  const links = [...document.querySelectorAll("a[href*='/service/']")]
    .map((a) => ({ text: a.innerText.replace(/\s+/g, " ").trim(), href: a.getAttribute("href") }))
    .filter((l) => l.text);
  const uniq = [...new Map(links.map((l) => [l.href + l.text, l])).values()];
  return { url: location.href, text: document.body.innerText.replace(/\s+/g, " ").slice(0, 600), links: uniq.slice(0, 20) };
});
note("search results", `${results.links.length} service links; ${JSON.stringify(results.links.slice(0, 6))}`);
fs.writeFileSync(`${OUT}/tosdr-search-dump.json`, JSON.stringify(results, null, 2));

// pick the entry labelled exactly "Discord" (the service page a user would open)
const discord = page.locator("a[href*='/service/']", { hasText: /^Discord$/ }).first();
let opened = null, outcome = null;
if ((await discord.count()) > 0) {
  const href = await discord.getAttribute("href");
  opened = new URL(href, page.url()).href;
  await act(`open the "Discord" result (${opened})`, async () => {
    await discord.click();
    await page.waitForLoadState("domcontentloaded", { timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1800);
  });
} else {
  await act("navigate directly to the Discord service page found by search", async () => {
    await page.goto(results.links[0]?.href || "https://tosdr.org/en/service/536", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(2000);
  });
  opened = page.url();
}
note("on", page.url());
await page.waitForTimeout(1200);
await page.screenshot({ path: `${OUT}/tosdr-outcome.png`, fullPage: false });
note("screenshot", "tosdr-outcome.png (first screen of the Discord page)");

outcome = await page.evaluate(() => {
  const txt = document.body.innerText.replace(/\s+/g, " ");
  const grade = txt.match(/Grade\s*([A-F][+-]?)/i)?.[1] || null;
  return {
    url: location.href,
    title: document.title,
    h1: document.querySelector("h1")?.innerText.replace(/\s+/g, " ") || null,
    grade,
    wordsAboveFold: (() => {
      let n = 0;
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let x;
      while ((x = walk.nextNode())) {
        const r = (x.parentElement || x).getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0 && r.width && r.height) n += (x.textContent || "").trim().split(/\s+/).filter(Boolean).length;
      }
      return n;
    })(),
    firstScreenText: txt.slice(0, 700),
    mentions: {
      arbitration: /arbitrat/i.test(txt),
      indemnification: /indemnif/i.test(txt),
      termination: /terminat/i.test(txt),
      classAction: /class action/i.test(txt),
      changesRetroactively: /retroactiv/i.test(txt),
    },
    quoteSamples: [...document.querySelectorAll("p,li,h1,h2,h3,td,span")]
      .map((e) => e.innerText.replace(/\s+/g, " ").trim())
      .filter((t) => /arbitrat|indemnif/i.test(t) && t.length < 300).slice(0, 4),
    hasSourceTextLink: [...document.querySelectorAll("a")].map((a) => a.href).filter((h) => /discord\.com/.test(h)).slice(0, 3),
    docHeight: document.documentElement.scrollHeight,
    innerHeight,
    needsScrollForArbitration: (() => {
      const el = [...document.querySelectorAll("p,li,h2,h3,div")].find((e) => /arbitrat/i.test(e.innerText || "") && e.children.length < 3);
      return el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
    })(),
    scanOrPasteInput: !!document.querySelector("textarea, input[type=file]"),
  };
});
note("outcome read", JSON.stringify({ grade: outcome.grade, mentions: outcome.mentions, wordsAboveFold: outcome.wordsAboveFold, docHeight: outcome.docHeight, arbitrationOffsetY: outcome.needsScrollForArbitration, sourceLinks: outcome.hasSourceTextLink }).slice(0, 400));
fs.writeFileSync(`${OUT}/tosdr-outcome-dump.json`, JSON.stringify(outcome, null, 2));

// scroll to the arbitration point to see whether the page can answer the task at all
if (outcome.needsScrollForArbitration != null) {
  await act("scroll to the arbitration / indemnity points on the Discord page", async () => {
    await page.evaluate((y) => scrollTo(0, y - 120), outcome.needsScrollForArbitration);
    await page.waitForTimeout(900);
  });
  await page.screenshot({ path: `${OUT}/tosdr-arbitration.png`, fullPage: false });
  note("screenshot", "tosdr-arbitration.png");
}

fs.writeFileSync(`${OUT}/tosdr-trace.json`, JSON.stringify({
  product: "tosdr", url: START, finalUrl: page.url(), accessed: new Date().toISOString(),
  viewport: "1366x625", scale: 1, actions, actionCount: actions.length,
  totalMs: Date.now() - t0, searchWorked, openedUrl: opened, firstScreen, outcome,
  consoleErrors: errors, failedRequests: netfail, log,
}, null, 2));
console.log("\nSUMMARY", JSON.stringify({ actionCount: actions.length, opened: page.url(), grade: outcome.grade, mentions: outcome.mentions, errors: errors.length }));
await browser.close();
