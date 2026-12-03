// R2 regression: E2 no-flags fixture + offline scan still works + refresh clears (documented)
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
const src = fs.readFileSync("scripts/smoke-ruleset.ts", "utf8");
const m = src.match(/const (?:FIXTURE|fixture|BENIGN|benign)[^`]*`([\s\S]*?)`/);
const fixture = m ? m[1].trim() : "The winter market will open on the green on Saturday morning. Stalls will sell wool blankets, mulled cider, and toasted almonds from ten until four. The choir sings at noon, and the bell tower opens for guided visits until half past three. Please leave dogs at home because the cobbles are icy, and mind the tram lines when crossing the square.";
console.log("fixture length:", fixture.length);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = {};
await page.goto(URL, { waitUntil: "networkidle" });
await page.locator("#tos-input").fill(fixture);
await page.getByRole("button", { name: "Find the red flags" }).click();
await page.waitForTimeout(600);
out.noFlagsText = await page.locator(".card").count() === 0;
out.emptyState = (await page.locator("body").innerText()).includes("No red flags found in this text.");
out.sourceHasText = (await page.locator(".source-pane, [class*=source]").first().innerText()).includes("winter market");
await page.screenshot({ path: `${OUT}/r2-e2-no-flags.png` });
// offline rescan
await ctx.setOffline(true);
await page.getByRole("button", { name: /Scan different text/ }).click();
await page.locator("#tos-input").fill(fixture.replace("winter market", "summer fair"));
await page.getByRole("button", { name: "Find the red flags" }).click();
await page.waitForTimeout(600);
out.offlineStillScans = (await page.locator("body").innerText()).includes("No red flags found in this text.");
await page.screenshot({ path: `${OUT}/r2-offline-rescan.png` });
await ctx.setOffline(false);
// refresh clears (documented privacy promise)
await page.reload({ waitUntil: "networkidle" });
out.refreshClears = (await page.locator("#tos-input").inputValue()) === "";
fs.writeFileSync(`${OUT}/e2-offline-r2.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
await browser.close();
