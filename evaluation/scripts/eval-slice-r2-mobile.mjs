// Round-2 mobile 390x760: FIX-2 summary bar layout (Copy report full-width, single-line,
// on top) + FIX-1 card-body tap jump + spot check tap-to-scroll (check 10) + overflow
// + tap targets. Live URL only.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const results = [];
const info = {};
const check = async (name, fn) => {
  const s = Date.now();
  try { await fn(); results.push({ name, ok: true, ms: Date.now() - s }); }
  catch (e) {
    results.push({ name, ok: false, ms: Date.now() - s, error: String(e).slice(0, 300) });
    await page.screenshot({ path: `${OUT}/FAIL-m-${name}.png` }).catch(() => {});
  }
};

await page.goto(URL, { waitUntil: "networkidle" });
await page.screenshot({ path: `${OUT}/r2-m00-landing.png` });

await check("m-example-report", async () => {
  const s = Date.now();
  await page.getByRole("button", { name: "Try a real example" }).tap();
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  info.mExampleMs = Date.now() - s;
});
await page.screenshot({ path: `${OUT}/r2-m01-report-top.png` });

// ---------- FIX-2: summary bar at 390px ----------
await check("FIX2-copy-report-full-width-single-line-top", async () => {
  const copy = page.getByRole("button", { name: /Copy report/ });
  const scan = page.getByRole("button", { name: /Scan different text/ });
  await copy.scrollIntoViewIfNeeded();
  const cb = await copy.boundingBox();
  const sb = await scan.boundingBox();
  const container = await page.locator(".summary").evaluate((el) => {
    const inner = el.querySelector(".summary-actions") || el;
    const r = inner.getBoundingClientRect();
    const cs = getComputedStyle(inner);
    return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
  });
  const wrapW = await page.evaluate(() => document.documentElement.clientWidth);
  info.FIX2 = {
    copy: cb && { w: Math.round(cb.width), h: Math.round(cb.height), x: Math.round(cb.x), y: Math.round(cb.y) },
    scan: sb && { w: Math.round(sb.width), h: Math.round(sb.height), x: Math.round(sb.x), y: Math.round(sb.y) },
    actionsRow: container, viewportW: wrapW,
    copyOnTop: cb && sb && cb.y < sb.y,
  };
  if (!cb) throw new Error("no Copy report button");
  // full width: within 4px of the actions container width
  if (Math.abs(cb.width - (container.right - container.left)) > 6) throw new Error(`copy not full-width: ${cb.width} vs ${container.right - container.left}`);
  // single line: a wrapped 2-3 line label was 74px in r1; single line <= 56px
  if (cb.height > 58) throw new Error(`copy label wraps (h=${cb.height})`);
  if (cb.height < 44) throw new Error(`copy too short ${cb.height}`);
  if (sb && sb.height < 44) throw new Error(`scan too short ${sb.height}`);
  if (sb && Math.abs(sb.width - (container.right - container.left)) > 6) throw new Error(`scan not full-width: ${sb.width}`);
  if (sb && sb.height > 58) throw new Error(`scan label wraps (h=${sb.height})`);
  if (!(cb.y < sb.y)) throw new Error("Copy report not above Scan different text");
});

// ---------- FIX-1 + check 10: tap finding card BODY -> scroll + highlight ----------
await check("FIX1+m10-card-body-tap-scrolls-highlights", async () => {
  const arb = page.locator(".card", { hasText: "arbitration" }).first();
  await arb.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await arb.locator("blockquote").tap();
  await page.locator(".card-active").first().waitFor({ timeout: 2000 });
  await page.locator(".pulse").first().waitFor({ timeout: 2000 });
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => window.scrollY);
  const box = await page.locator(".pulse").first().boundingBox();
  info.mTap = { before, after, moved: Math.round(after - before), pulseY: box && Math.round(box.y), vh: 760 };
  if (Math.abs(after - before) < 20) throw new Error(`no scroll: ${before} -> ${after}`);
  if (!box || box.y < 0 || box.y > 760) throw new Error("pulse not in viewport: " + JSON.stringify(box));
});
await page.screenshot({ path: `${OUT}/r2-m10-tap-highlight.png` });

await check("m10-no-horizontal-scroll-and-targets", async () => {
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  if (sw > 390) throw new Error("scrollWidth " + sw);
  const small = await page.evaluate(() => {
    const bad = [];
    for (const b of document.querySelectorAll("button, a")) {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.height < 44) bad.push({ t: b.innerText.slice(0, 24), h: Math.round(r.height) });
    }
    return bad;
  });
  info.smallTapTargets = small;
  if (small.length) throw new Error("sub-44px targets: " + JSON.stringify(small).slice(0, 200));
});

// ---------- copy on mobile works ----------
await check("m-copy-report", async () => {
  await page.getByRole("button", { name: /Copy report/ }).tap();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  if (!/Scanned by ClauseFinder with 51 deterministic rules/.test(clip)) throw new Error("note missing");
});

// legal note in fold near top of report? record its position
info.mLegal = await page.evaluate(() => {
  const els = [...document.querySelectorAll("body *")].filter((e) => /not legal advice/i.test(e.textContent) && e.children.length === 0);
  return els.map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className, y: Math.round(r.top + window.scrollY) }; });
});

results.push({ name: "console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/mobile-r2-results.json`, JSON.stringify({ results, info, errors }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
console.log("INFO", JSON.stringify(info, null, 1));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
