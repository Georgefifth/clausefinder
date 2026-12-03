// Evaluator round-1 mobile 390x760: check 10 (tap-to-scroll, no h-scroll, 44px),
// stacking order, not-legal-advice, stranger task on mobile.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const results = [];
const check = async (name, fn) => {
  const s = Date.now();
  try { await fn(); results.push({ name, ok: true, ms: Date.now() - s }); }
  catch (e) { results.push({ name, ok: false, ms: Date.now() - s, error: String(e).slice(0, 300) }); await page.screenshot({ path: `${OUT}/FAIL-m-${name}.png` }).catch(() => {}); }
};

await page.goto(URL, { waitUntil: "networkidle" });
await page.screenshot({ path: `${OUT}/m00-landing.png` });

await check("m0-landing-no-hscroll-buttons-44", async () => {
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    btns: [...document.querySelectorAll("button")].map((b) => ({ t: b.innerText.trim().slice(0, 24), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) })),
  }));
  results.push({ name: "INFO-m-landing-metrics", ok: true, ...m });
  if (m.sw > m.cw) throw new Error("h-scroll " + m.sw + ">" + m.cw);
  const prim = m.btns.find((b) => /Find the red flags/.test(b.t));
  const sec = m.btns.find((b) => /example/i.test(b.t));
  if (!prim || prim.h < 44 || !sec || sec.h < 44) throw new Error("button heights: " + JSON.stringify(m.btns));
});

await check("m10-tap-finding-scrolls-and-highlights", async () => {
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor();
  const order = await page.evaluate(() => {
    const y = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + window.scrollY) : -1; };
    return { summary: y(".summary"), cards: y(".card"), source: y(".source") };
  });
  results.push({ name: "INFO-m-stack-order", ok: true, order });
  if (!(order.summary < order.cards && order.cards < order.source)) throw new Error("stack order wrong: " + JSON.stringify(order));
  const yBefore = await page.evaluate(() => window.scrollY);
  // tap a later finding's card BODY first (like a user), then the button
  const target = page.locator(".card").nth(5);
  await target.scrollIntoViewIfNeeded();
  await target.locator("blockquote").tap();
  await page.waitForTimeout(1000);
  const bodyAct = await page.locator(".card-active").count();
  results.push({ name: "INFO-m-card-body-tap", ok: true, bodyAct, note: bodyAct ? "body tap works" : "body tap did nothing" });
  await target.locator("button.jump-btn").tap();
  await page.waitForTimeout(1500);
  const box = await page.locator(".pulse").first().boundingBox();
  const m = await page.evaluate(() => ({ y: window.scrollY, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, vh: innerHeight }));
  if (Math.abs(m.y - yBefore) < 50) throw new Error("page did not scroll after tap (y=" + m.y + ")");
  if (!box || box.y < 0 || box.y > m.vh) throw new Error("highlighted sentence not in viewport: " + JSON.stringify(box) + " vh=" + m.vh);
  if (m.sw > m.cw) throw new Error("h-scroll appeared: " + m.sw + ">" + m.cw);
});
await page.screenshot({ path: `${OUT}/m10-tap-highlight.png` });

await check("m-report-primary-44-and-full-width", async () => {
  const m = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => ({ t: b.innerText.trim().slice(0, 22), h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width) })));
  results.push({ name: "INFO-m-report-buttons", ok: true, m });
  const copy = m.find((b) => /Copy report/.test(b.t));
  if (!copy || copy.h < 44) throw new Error("copy report too small: " + JSON.stringify(copy));
  const under = m.filter((b) => b.t && b.h < 44);
  if (under.length) throw new Error("buttons under 44px: " + JSON.stringify(under));
});

await check("m11-not-legal-advice-report-state", async () => {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  const el = page.locator(".footer-legal");
  if (!(await el.isVisible())) throw new Error("no legal line after scrolling to bottom");
});

await check("m-inspector-tap-targets", async () => {
  await page.getByRole("button", { name: /See the 51 rules/ }).tap();
  await page.locator(".rule-row").first().waitFor();
  const small = await page.evaluate(() => [...document.querySelectorAll("button,a,[role=button]")].map((b) => ({ t: (b.innerText || "").trim().slice(0, 20), h: Math.round(b.getBoundingClientRect().height) })).filter((b) => b.h > 0 && b.h < 44));
  results.push({ name: "INFO-m-inspector-small-targets", ok: true, small });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  if (sw > 390) throw new Error("inspector h-scroll " + sw);
});
await page.screenshot({ path: `${OUT}/m08-inspector.png`, fullPage: false });

results.push({ name: "m-console-clean", ok: errors.length === 0, errors });
fs.writeFileSync(`${OUT}/mobile-results.json`, JSON.stringify({ results, errors }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
