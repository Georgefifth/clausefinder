// Records the structure of ToS;DR's Discord points list so the trace's claims are file-backed.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/ux-benchmark";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 1 })).newPage();
await page.goto("https://tosdr.org/en/service/536", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1500);
const r = await page.evaluate(() => {
  const rows = [...document.querySelectorAll("li[class^='point']")];
  const byClass = {};
  rows.forEach((li) => {
    const c = li.className.trim();
    byClass[c] = byClass[c] || { count: 0, background: getComputedStyle(li).backgroundColor };
    byClass[c].count++;
  });
  const arb = rows
    .filter((e) => /binding arbitration/i.test(e.innerText || ""))
    .map((e) => ({ cls: e.className.trim(), text: e.innerText.replace(/\s+/g, " ").slice(0, 100), y: Math.round(e.getBoundingClientRect().top + scrollY) }));
  return {
    url: location.href,
    docHeight: document.documentElement.scrollHeight,
    screensAt625: Math.round(document.documentElement.scrollHeight / 625),
    totalPointRows: rows.length,
    byClass,
    arbitrationRows: arb,
    headings: [...document.querySelectorAll("h1,h2")]
      .map((h) => ({ tag: h.tagName, text: h.innerText.replace(/\s+/g, " ").slice(0, 40), y: Math.round(h.getBoundingClientRect().top + scrollY) })),
    blockquotes: document.querySelectorAll("blockquote, q").length,
    linksIntoDiscordTerms: [...document.querySelectorAll("a")].filter((a) => /discord\.com/.test(a.href)).map((a) => a.href),
  };
});
fs.writeFileSync(`${OUT}/tosdr-points-structure.json`, JSON.stringify({ accessed: new Date().toISOString(), viewport: "1366x625", scale: 1, ...r }, null, 2));
console.log(JSON.stringify({ total: r.totalPointRows, byClass: r.byClass, arb: r.arbitrationRows, headings: r.headings, blockquotes: r.blockquotes, screens: r.screensAt625 }, null, 1));
await browser.close();
