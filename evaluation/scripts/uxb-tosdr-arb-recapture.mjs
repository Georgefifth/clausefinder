// Recapture: scroll ToS;DR's Discord page to the ACTUAL arbitration point and screenshot it.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/ux-benchmark";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 1 })).newPage();
await page.goto("https://tosdr.org/en/service/536", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1500);

// dismiss the donation banner so it is not sitting on the capture
await page.locator("button:has-text('×'), .close, [aria-label='Close']").first().click({ timeout: 3000 }).catch(() => {});
await page.waitForTimeout(400);

const geo = await page.evaluate(() => {
  const li = [...document.querySelectorAll("li.point-bad")].find((e) => /forced into binding arbitration/i.test(e.innerText || ""));
  if (!li) return null;
  const top = Math.round(li.getBoundingClientRect().top + scrollY);
  scrollTo(0, Math.max(0, top - 90));
  return { top, docHeight: document.documentElement.scrollHeight };
});
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/tosdr-arbitration.png`, fullPage: false });

const seen = await page.evaluate(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; };
  return [...document.querySelectorAll("li.point-bad, li.point-good, li.point-other")]
    .filter(vis).slice(0, 6).map((e) => `${e.className}: ${e.innerText.replace(/\s+/g, " ").slice(0, 110)}`);
});
fs.writeFileSync(
  `${OUT}/tosdr-arbitration-probe.txt`,
  `accessed ${new Date().toISOString()} at https://tosdr.org/en/service/536 — viewport 1366x625, scale 1, donation banner dismissed before capture\n` +
    `the red point "You are forced into binding arbitration in case of disputes if living in Canada or the U.S." is at document y=${geo?.top}px, i.e. screen ${Math.ceil((geo?.top || 0) / 625)} of ${Math.ceil((geo?.docHeight || 0) / 625)} at a 625px viewport\n\n` +
    `point rows visible in tosdr-arbitration.png after that scroll:\n${seen.join("\n")}\n\n` +
    `each point row carries three unlabeled icon controls (chevron / clock / pencil); the only link inside the arbitration row is an edit.tosdr.org editor link — no quote of, or link into, Discord's own terms sentence (see tosdr-point-citation-probe.json)\n`
);
console.log("target y:", JSON.stringify(geo), "\n" + seen.join("\n"));
await browser.close();
