// Precise check: on the ToS;DR Discord page, is any arbitration/indemnity point tied to
// a quoted sentence or a link into Discord's actual terms text?
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/ux-benchmark";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 1 })).newPage();
await page.goto("https://tosdr.org/en/service/536", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1500);

const r = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll("body *")].filter(
    (e) => /binding arbitration/i.test(e.textContent || "") && e.children.length <= 4 && (e.textContent || "").length < 400
  );
  const smallest = nodes.sort((a, b) => a.textContent.length - b.textContent.length)[0];
  if (!smallest) return { found: false };
  let li = smallest;
  while (li && !["LI", "TR", "ARTICLE", "SECTION"].includes(li.tagName)) li = li.parentElement;
  const scope = li || smallest;
  return {
    found: true,
    pointTag: scope.tagName,
    pointClass: scope.className,
    pointText: scope.innerText.replace(/\s+/g, " ").slice(0, 500),
    linksInPoint: [...scope.querySelectorAll("a")].map((a) => ({ text: a.innerText.trim().slice(0, 40), href: a.href })),
    hasBlockquote: !!scope.querySelector("blockquote, q, [cite]"),
    mentionsDiscordDotCom: /discord\.com/.test(scope.innerHTML),
    // how many times does the page contain a quoted verbatim sentence from the terms, at all?
    blockquotesOnPage: document.querySelectorAll("blockquote, q").length,
    linksToDiscordTermsOnPage: [...document.querySelectorAll("a")].filter((a) => /discord\.com\/terms/.test(a.href)).length,
    // where in the document does the arbitration point sit?
    arbitrationY: Math.round(scope.getBoundingClientRect().top + scrollY),
    docHeight: document.documentElement.scrollHeight,
  };
});
fs.writeFileSync(`${OUT}/tosdr-point-citation-probe.json`, JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
await browser.close();
