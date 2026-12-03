// Visual captures at 1366x625 and 390x760 + zoom 200% + offline resilience
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const out = {};

// desktop laptop report views
for (const [tag, vp] of [["1366", { width: 1366, height: 625 }], ["390", { width: 390, height: 760 }]]) {
  const page = await (await browser.newContext({ viewport: vp })).newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/v-${tag}-landing.png` });
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/v-${tag}-report.png` });
  // footer legal visible without scrolling?
  out[`legalVisibleInFold_${tag}`] = await page.evaluate(() => {
    const f = document.querySelector(".footer-legal");
    if (!f) return "missing";
    const r = f.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight ? "in-fold" : "below-fold";
  });
  // summary bar copy button position
  out[`copyBtn_${tag}`] = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Copy report/.test(x.innerText));
    if (!b) return "missing";
    const r = b.getBoundingClientRect();
    return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) };
  });
  await page.getByRole("button", { name: /See the 51 rules/ }).click();
  await page.locator(".rule-row").first().waitFor();
  await page.screenshot({ path: `${OUT}/v-${tag}-inspector.png` });
  await page.close();
}

// 200% zoom proxy: 683x312 css px
{
  const page = await (await browser.newContext({ viewport: { width: 683, height: 312 } })).newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/v-zoom200-landing.png` });
  out.zoom_hscroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  out.zoom_controlsVisible = await page.evaluate(() =>
    [...document.querySelectorAll("button")].filter((b) => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height > 0; }).length);
  await page.close();
}

// offline after load: scan must still work (proves no-server dependency)
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor({ timeout: 8000 }).then(() => { out.offlineScan = "works"; }).catch(() => { out.offlineScan = "FAILS"; });
  await page.screenshot({ path: `${OUT}/v-offline-report.png` });
  await page.close();
}
fs.writeFileSync(`${OUT}/visual-metrics.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
