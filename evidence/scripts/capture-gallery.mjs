// Stage 7: capture the Devpost gallery images from the LIVE deployed app.
// Run from project root: node evidence/scripts/capture-gallery.mjs [url] [outDir]
// Writes gallery-01..05.png (1440x960 @ dpr2, exact 3:2) and gallery-shots.json.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const URL = process.argv[2] || "https://devwoc.vercel.app";
const OUT = process.argv[3] || "submission/assets";
fs.mkdirSync(OUT, { recursive: true });

const steam = fs.readFileSync("evidence/ruleset-validation/corpus/steam.txt", "utf8");

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const shots = [];
async function settle() {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}
async function shot(name, caption) {
  await settle();
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  shots.push({ file: name, caption, url: page.url() });
  console.log("captured", name);
}

// 1. Home — the instant demo path exactly as a first-time judge sees it.
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForSelector("#tos-input");
await shot("gallery-01-home.png", "home");

// 2. Example report — click "Try a real example" (no account, no data of your own).
await page.getByRole("button", { name: "Try a real example" }).click();
await page.waitForSelector(".card-list .card");
await shot("gallery-02-example-report.png", "example report");

// 3. Click-to-highlight — click the termination card (TRM-1); the exact sentence
//    lights up in the source pane.
const trm = page.locator(".card", { hasText: "TRM-1" }).first();
if (await trm.count()) {
  await trm.locator(".jump-btn").click();
  await page.waitForTimeout(1700); // smooth scroll + pulse settle
  await shot("gallery-03-highlight.png", "click-to-highlight (TRM-1)");
} else {
  console.error("TRM-1 card not found in the example report");
}

// 4. "Scan different text" + paste Steam's real Subscriber Agreement — proof it
//    works on any pasted policy, not just the bundled example.
await page.getByRole("button", { name: "Scan different text" }).click();
await page.waitForSelector("#tos-input");
await page.fill("#tos-input", steam);
await page.getByRole("button", { name: "Find the red flags" }).click();
await page.waitForSelector(".card-list .card");
await shot("gallery-04-steam-report.png", "real paste: Steam Subscriber Agreement");

// 5. The rules inspector — all 51 rules readable in the app.
await page.getByRole("button", { name: /See the \d+ rules/ }).click();
await page.waitForSelector(".rule-row");
await shot("gallery-05-rules.png", "rules inspector");

await browser.close();
if (errors.length) {
  console.error("CONSOLE ERRORS:", errors);
  process.exit(1);
}
fs.writeFileSync(
  path.join(OUT, "gallery-shots.json"),
  JSON.stringify({ url: URL, at: new Date().toISOString(), shots, errors }, null, 2),
);
console.log("done:", shots.length, "shots");
