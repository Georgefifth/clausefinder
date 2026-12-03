// Stage 7: compose the Devpost thumbnail (3:2, generated — not a crop of the video).
// Renders an HTML card in the app's own design tokens (design/tokens.css) with a
// real product screenshot embedded, then screenshots it at 1500x1000 @ dpr2.
// Run from project root: node evidence/scripts/make-thumbnail.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = "submission/assets/thumbnail.png";
const here = path.dirname(new URL(import.meta.url).pathname);
const shot = path.resolve(here, "../../submission/assets/gallery-03-highlight.png");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  @import url("https://fonts.googleapis.com/css2?family=Geist:wght@400;500;700&family=Geist+Mono:wght@400;500&display=swap");
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1500px; height: 1000px; }
  body {
    font-family: "Geist", system-ui, sans-serif;
    background:
      radial-gradient(900px 520px at 88% 110%, rgba(124,77,255,.07), transparent 70%),
      radial-gradient(760px 480px at -6% -10%, rgba(124,77,255,.05), transparent 70%),
      #fcfcfc;
    color: #0d0d0d;
    display: flex; align-items: center; justify-content: center;
  }
  .card { width: 1396px; display: flex; gap: 72px; align-items: center; }
  .left { width: 620px; flex: none; }
  .wordmark { display: flex; align-items: center; gap: 12px; font-weight: 700; font-size: 30px; letter-spacing: -0.01em; }
  .wordmark svg { width: 30px; height: 30px; color: #7c4dff; }
  h1 { font-size: 62px; line-height: 1.12; letter-spacing: -0.02em; font-weight: 700; margin: 34px 0 0; }
  h1 .vio { color: #7c4dff; }
  .sub { margin-top: 30px; font-size: 24px; line-height: 1.5; color: #5d5d5d; }
  .sub b { color: #0d0d0d; font-weight: 500; }
  .stamp {
    display: inline-flex; align-items: center; gap: 10px; margin-top: 36px;
    font-family: "Geist Mono", ui-monospace, monospace; font-size: 19px; color: #c92a2a;
    border: 1.5px solid rgba(201,42,42,.45); border-radius: 8px; padding: 10px 16px;
    letter-spacing: .06em; text-transform: uppercase; background: rgba(201,42,42,.05);
  }
  .frame {
    flex: 1; background: #fff; border: 1px solid #e5e5e5; border-radius: 18px;
    box-shadow: 0 24px 60px rgba(13,13,13,.10), 0 4px 14px rgba(13,13,13,.06);
    padding: 14px;
  }
  .frame .bar { display: flex; gap: 8px; padding: 2px 4px 12px; }
  .frame .bar i { width: 12px; height: 12px; border-radius: 50%; background: #e5e5e5; display: block; }
  .frame img { width: 100%; display: block; border-radius: 8px; }
  .caption { margin-top: 18px; font-size: 17px; color: #5d5d5d; text-align: center; }
  .caption code { font-family: "Geist Mono", ui-monospace, monospace; color: #0d0d0d; }
</style></head>
<body>
  <div class="card">
    <div class="left">
      <div class="wordmark">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m12 18-4.5-4.5"/><circle cx="10.5" cy="13.5" r="2.5"/></svg>
        <span>ClauseFinder</span>
      </div>
      <h1>Paste any terms of service. <span class="vio">See what you're agreeing to.</span></h1>
      <p class="sub"><b>51 deterministic rules</b> run in your browser.<br>Nothing is uploaded. No account. No AI calls.</p>
      <div class="stamp">TRM-1 &middot; Termination at any time &middot; Flagged</div>
    </div>
    <div class="right">
      <div class="frame">
        <div class="bar"><i></i><i></i><i></i></div>
        <img src="file://${shot}" alt="ClauseFinder report">
      </div>
      <p class="caption">Live at <code>devwoc.vercel.app</code> &middot; open source on GitHub</p>
    </div>
  </div>
</body></html>`;

const htmlPath = path.resolve("/tmp/opencode/thumbnail-card.html");
fs.mkdirSync("/tmp/opencode", { recursive: true });
fs.writeFileSync(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1500, height: 1000 },
  deviceScaleFactor: 2,
});
await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
await page.screenshot({ path: OUT });
await browser.close();

const bytes = fs.statSync(OUT).size;
console.log(`thumbnail written: ${OUT} (${(bytes / 1024).toFixed(0)} KB)`);
