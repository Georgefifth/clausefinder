// Proper keyboard probe: fresh page -> is a finding card reachable/activatable by keyboard alone?
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();
const out = {};
out.focusable = await page.locator(".card").first().evaluate((el) => ({
  tabIndex: el.tabIndex, role: el.getAttribute("role"), tag: el.tagName,
}));
// fresh state: no card active
out.activeBefore = await page.locator(".card-active").count();
// does .focus() actually land?
await page.locator(".card").first().evaluate((el) => el.focus());
out.focusLanded = await page.evaluate(() => document.activeElement?.className?.slice(0, 30));
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
out.activeAfterEnterOnCard = await page.locator(".card-active").count();
// Tab order: from the example button, where does Tab go? collect first 12 stops
await page.evaluate(() => (document.activeElement instanceof HTMLElement) && document.activeElement.blur());
await page.evaluate(() => document.querySelector("textarea")?.focus());
const stops = [];
for (let i = 0; i < 12; i++) {
  await page.keyboard.press("Tab");
  stops.push(await page.evaluate(() => {
    const a = document.activeElement;
    return `${a.tagName}.${(a.className || "").toString().split(" ")[0]}:${(a.innerText || "").slice(0, 22).replace(/\n/g, " ")}`;
  }));
}
out.tabStops = stops;
out.cardActiveNow = await page.locator(".card-active").count();
// Can keyboard reach the labeled jump button and activate it?
const jumpReached = stops.some((s) => s.includes("jump-btn"));
out.jumpBtnInTabOrder = jumpReached;
fs.writeFileSync(`${OUT}/keyboard-r2.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
await browser.close();
