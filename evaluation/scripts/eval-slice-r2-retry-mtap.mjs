// Flake retry: mobile card-body tap -> does the pulse ARRIVE in viewport within 3s?
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const out = [];
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Try a real example" }).tap();
await page.locator(".card").first().waitFor();
for (const label of ["arbitration", "terminate"]) {
  const card = page.locator(".card", { hasText: label }).first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const t0 = Date.now();
  await card.locator("blockquote").tap();
  let arrivedMs = -1, finalY = -1;
  try {
    await page.waitForFunction(() => {
      const p = document.querySelector(".pulse");
      if (!p) return false;
      const r = p.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    }, null, { timeout: 3000, polling: 100 });
    arrivedMs = Date.now() - t0;
    const b = await page.locator(".pulse").first().boundingBox();
    finalY = Math.round(b.y);
  } catch (e) { finalY = Math.round((await page.locator(".pulse").first().boundingBox()).y); }
  await page.screenshot({ path: `${OUT}/retry-m-tap-${label}.png` });
  out.push({ card: label, arrivedMs, finalY, pass: arrivedMs >= 0 });
}
fs.writeFileSync(`${OUT}/retry-m-tap.json`, JSON.stringify(out, null, 2));
console.table(out);
await browser.close();
process.exit(out.every((o) => o.pass) ? 0 : 1);
