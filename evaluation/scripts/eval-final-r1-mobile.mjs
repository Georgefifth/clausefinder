// sprint-01 r1: mobile stranger test at 390x760 + screenshots for side-by-side.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-r1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const t0 = Date.now();
const timeline = [];
const mark = (what) => timeline.push({ at_ms: Date.now() - t0, what });

await page.goto(URL, { waitUntil: "networkidle" });
mark("landing loaded");
await page.screenshot({ path: `${OUT}/m-00-landing-390x760.png` });
await page.getByRole("button", { name: /try a real example/i }).tap();
await page.locator("article.card").first().waitFor({ timeout: 10000 });
mark("report visible");
await page.screenshot({ path: `${OUT}/m-01-report-top-390x760.png` });
// stranger task card -> jump + highlight
const bq = page.locator("article.card").nth(2).locator("blockquote");
await bq.tap();
await page.waitForTimeout(1600);
const pulse = await page.evaluate(() => {
  const p = document.querySelector(".src-mark.pulse, [data-fid].pulse");
  if (!p) return null;
  const r = p.getBoundingClientRect();
  return { top: Math.round(r.top), inViewport: r.top >= 0 && r.bottom <= window.innerHeight };
});
mark(`card tap -> pulse ${JSON.stringify(pulse)}`);
const hscroll = await page.evaluate(() => document.documentElement.scrollWidth);
await page.screenshot({ path: `${OUT}/m-02-after-card-tap-390x760.png` });
fs.writeFileSync(
  `${OUT}/mobile-final-r1.json`,
  JSON.stringify({ timeline, pulse, scrollWidth: hscroll, errors }, null, 2)
);
console.log(JSON.stringify({ pulse, scrollWidth: hscroll, errors, timeline }, null, 2));
await browser.close();
