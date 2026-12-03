// Flake retry: card-title click jump, with proper waits (r1 rule: retry failed check once)
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const out = [];
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();
for (const [label, sel] of [["rule-title", ".card-rule"], ["severity-chip", ".severity"], ["card-meaning", ".card-meaning"]]) {
  const card = page.locator(".card", { hasText: "terminate" }).first();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  try {
    await card.locator(sel).click({ timeout: 5000 });
  } catch (e) { out.push({ label, ok: false, error: "click: " + String(e).slice(0, 100) }); continue; }
  let ok = false;
  try {
    await page.locator(".card-active").first().waitFor({ timeout: 2000 });
    await page.locator(".pulse").first().waitFor({ timeout: 3000 });
    const box = await page.locator(".pulse").first().boundingBox();
    const txt = await page.locator(".pulse").first().innerText();
    ok = !!box && box.y >= 0 && box.y <= 900 && /terminate/i.test(txt);
    out.push({ label, ok, pulseY: box && Math.round(box.y), txt: txt.slice(0, 60) });
  } catch (e) { out.push({ label, ok, error: String(e).slice(0, 120) }); }
  await page.screenshot({ path: `${OUT}/retry-title-${label}.png` });
}
fs.writeFileSync(`${OUT}/retry-title-click.json`, JSON.stringify(out, null, 2));
console.table(out);
await browser.close();
process.exit(out.every((o) => o.ok) ? 0 : 1);
