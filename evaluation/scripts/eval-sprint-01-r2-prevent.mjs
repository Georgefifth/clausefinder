// sprint-01 r2: mechanism probe — does Space on a card reach document with defaultPrevented=true?
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r2";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /try a real example/i }).click();
await page.locator("article.card").first().waitFor({ timeout: 10000 });
await page.evaluate(() => {
  window.__space = [];
  document.addEventListener(
    "keydown",
    (e) => window.__space.push({ key: e.key, target: e.target.tagName + "." + (e.target.className || "").split(" ")[0], defaultPrevented: e.defaultPrevented }),
    false
  ); // bubble phase at document — runs AFTER React's root listener
});
await page.evaluate(() => document.querySelectorAll("article.card")[5].focus({ preventScroll: true }));
await page.keyboard.press("Space");
await page.waitForTimeout(300);
const spaceDoc = await page.evaluate(() => window.__space);
await page.waitForTimeout(1400);
const st = await page.evaluate(() => {
  const p = document.querySelector(".src-mark.pulse, [data-fid].pulse");
  const r = p?.getBoundingClientRect();
  return { active: [...document.querySelectorAll("article.card.card-active")].length, pulseIn: p ? r.top >= 0 && r.bottom <= window.innerHeight : false };
});
// also: Enter on card reaches document prevented?
await page.evaluate(() => {
  window.__space = [];
  document.querySelectorAll("article.card")[2].focus({ preventScroll: true });
});
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
const enterDoc = await page.evaluate(() => window.__space);
const out = { spaceOnCard: spaceDoc, enterOnCard: enterDoc, stateAfterSpace: st, errors };
fs.writeFileSync(`${OUT}/space-preventdefault.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
