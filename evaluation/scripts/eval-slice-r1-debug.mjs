// Debug: verbatim mismatch + card click affordances
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();

const out = await page.evaluate(() => {
  const norm = (s) => s.replace(/[\u201c\u201d"]/g, "").replace(/\s+/g, " ").trim();
  const srcNorm = norm(document.querySelector(".source").innerText);
  const cards = [...document.querySelectorAll(".card")];
  const report = [];
  cards.forEach((c, i) => {
    const qEl = c.querySelector("blockquote");
    const q = norm(qEl.innerText);
    const at = srcNorm.indexOf(q);
    if (at === -1) {
      // find longest matching prefix
      let lo = 0;
      while (lo < q.length && srcNorm.includes(q.slice(0, lo + 1))) lo++;
      report.push({ i, at, prefixOkChars: lo, quoteStart: q.slice(0, Math.min(q.length, lo + 40)), ctxInSource: srcNorm.slice(Math.max(0, lo - 20), lo + 40) });
    }
  });
  // also check src-mark contents equal quote contents
  const marks = [...document.querySelectorAll(".src-mark")];
  const markMismatch = [];
  cards.forEach((c, i) => {
    const m = marks.find((x) => x.dataset.fid === String(i));
    if (!m) return;
    if (norm(m.innerText) !== norm(c.querySelector("blockquote").innerText))
      markMismatch.push(i);
  });
  // click affordances
  const card0 = cards[0];
  const cs = getComputedStyle(card0);
  return { badQuotes: report, markMismatch, cardCursor: cs.cursor, cardRole: card0.getAttribute("role"), cardsTotal: cards.length, marks: marks.length };
});
fs.writeFileSync(`${OUT}/debug-verbatim.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 3000));

// try clicking card heading and meaning
await page.locator(".card").nth(1).locator(".card-rule").click();
await page.waitForTimeout(600);
const activeAfterHeading = await page.locator(".card-active").count();
const scrolledY1 = await page.evaluate(() => window.scrollY + "|" + document.querySelector(".source-scroll")?.scrollTop);
console.log("heading-click active:", activeAfterHeading, "scroll:", scrolledY1);
await browser.close();
