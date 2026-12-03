// Follow-up probes on the ToS;DR Discord page: locate the arbitration point by text,
// and check whether a point links back to a quoted sentence of the source document.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/ux-benchmark";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const log = [];
await page.goto("https://tosdr.org/en/service/536", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1500);

const arb = page.getByText(/forced into binding arbitration/i).first();
const n = await page.getByText(/binding arbitration/i).count();
await arb.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/tosdr-arbitration.png`, fullPage: false });
log.push(`arbitration mentions on page: ${n}; scrolled the first match into view; captured tosdr-arbitration.png`);

const box = await arb.boundingBox();
log.push(`first arbitration match y offset in viewport: ${box ? Math.round(box.y) : "n/a"}`);

// does a point cite the source sentence? open the point's expand control and look for a quote/link
const parent = page.locator("li, .point, tr, div").filter({ hasText: /forced into binding arbitration/i }).last();
const html = (await parent.innerHTML().catch(() => "")).slice(0, 1500);
log.push(`point container markup (first 1500 chars): ${html.replace(/\s+/g, " ")}`);
const links = await parent.locator("a").evaluateAll((as) => as.map((a) => a.href)).catch(() => []);
log.push(`links inside the arbitration point container: ${JSON.stringify(links)}`);
const chevron = page.locator("a,button").filter({ hasText: /^\s*$/ }).filter({ has: page.locator("svg,i,img") });
log.push(`icon-only controls on page (expand/clock/edit affordances): ${await chevron.count()}`);

fs.writeFileSync(`${OUT}/tosdr-arbitration-probe.txt`, log.join("\n\n") + "\n");
console.log(log.join("\n").slice(0, 1200));
await browser.close();
