// final r1: representative case end-to-end — full Discord ToS pasted, click TRM-1, copy forwardable report.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-r1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const discord = fs.readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf8");
await page.goto(URL, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /try a real example/i }).click();
await page.locator("article.card").first().waitFor();
await page.getByRole("button", { name: /scan different text/i }).click();
await page.locator("textarea").fill(discord);
await page.getByRole("button", { name: /find the red flags/i }).click();
await page.locator("article.card").first().waitFor();
const trm = page.locator("article.card").filter({ hasText: "TRM-1" }).first();
await trm.locator("blockquote").click();
await page.waitForTimeout(1700);
const pulse = await page.evaluate(() => {
  const p = document.querySelector(".src-mark.pulse, [data-fid].pulse");
  if (!p) return null;
  const r = p.getBoundingClientRect();
  return { inViewport: r.top >= 0 && r.bottom <= window.innerHeight, hasTerminate: /suspend or terminate/i.test(p.textContent), text: p.textContent.slice(0, 130) };
});
await page.screenshot({ path: `${OUT}/f-10-rep-case-trm1.png` });
await page.getByRole("button", { name: /^Copy report$/ }).click();
await page.getByText("Report copied").first().waitFor();
const clip = await page.evaluate(() => navigator.clipboard.readText());
fs.writeFileSync(`${OUT}/clipboard-discord.txt`, clip);
const nCards = await page.locator("article.card").count();
const out = {
  nCards, pulse, pageErrors: errors.length,
  clipChars: clip.length,
  clipFindings: (clip.match(/Serious|Worth knowing|Standard/g) || []).length,
  clipHasNote: clip.includes("Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice."),
  clipHasNotLegal: /not legal advice/i.test(clip),
  clipHasTerminateQuote: /suspend or terminate/i.test(clip),
};
fs.writeFileSync(`${OUT}/rep-case.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
