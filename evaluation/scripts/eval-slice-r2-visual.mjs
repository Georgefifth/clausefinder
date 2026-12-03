// Round-2 visual metrics at 1366x625: FIX-5 "Not legal advice." in the FOLD for report
// and inspector states; primary action in fold; screenshots for side-by-side with taste refs.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
fs.mkdirSync(OUT, { recursive: true });
const H = 625;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: H } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

const legalFold = () => page.evaluate((h) => {
  const els = [...document.querySelectorAll("body *")].filter((e) =>
    /not legal advice/i.test(e.textContent) && e.children.length === 0 && e.offsetParent !== null);
  if (!els.length) return "absent";
  const best = els.map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top)[0];
  return best.bottom > 0 && best.top < h ? `in-fold top=${Math.round(best.top)}` : `below-fold top=${Math.round(best.top)}`;
}, H);

const out = {};
await page.goto(URL, { waitUntil: "networkidle" });
await page.screenshot({ path: `${OUT}/r2-v-1366-landing.png` });
out.legalLanding = await legalFold();

await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/r2-v-1366-report.png` });
out.legalReport = await legalFold();
out.copyInFold = await page.evaluate((h) => {
  const b = [...document.querySelectorAll("button")].find((x) => /copy report/i.test(x.innerText));
  if (!b) return "absent";
  const r = b.getBoundingClientRect();
  return r.top >= 0 && r.bottom <= h ? `in-fold top=${Math.round(r.top)}` : `top=${Math.round(r.top)}`;
}, H);

await page.getByRole("button", { name: /See the 51 rules/ }).click();
await page.locator(".rule-row").first().waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/r2-v-1366-inspector.png` });
out.legalInspector = await legalFold();
await page.goBack();
await page.locator(".card").first().waitFor();

fs.writeFileSync(`${OUT}/visual-r2-metrics.json`, JSON.stringify({ out, errors }, null, 2));
console.log(JSON.stringify(out, null, 1));
await browser.close();
