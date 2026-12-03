// R2 regression: E4 huge paste (Microsoft, 17,891 words) — report <10s, control responds <500ms
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const corpus = fs.readFileSync("evidence/ruleset-validation/corpus/microsoft.txt", "utf8");
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(URL, { waitUntil: "networkidle" });
await page.locator("#tos-input").fill(corpus);
const s = Date.now();
await page.getByRole("button", { name: "Find the red flags" }).click();
let midResponse = null;
setTimeout(async () => {
  const t = Date.now();
  try { await page.getByRole("button", { name: /See the 51 rules/ }).click({ timeout: 2000 }); midResponse = Date.now() - t; } catch { midResponse = -1; }
  await page.goBack().catch(() => {});
}, 10);
await page.locator(".card").first().waitFor({ timeout: 10000 });
const total = Date.now() - s;
const n = await page.locator(".card").count();
await page.screenshot({ path: `${OUT}/r2-e4-microsoft.png` });
const out = { totalMs: total, cards: n, midClickResponseMs: midResponse };
fs.writeFileSync(`${OUT}/e4-r2.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
await browser.close();
process.exit(total < 10000 && midResponse !== -1 && midResponse < 500 ? 0 : 1);
