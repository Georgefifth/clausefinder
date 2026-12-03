// Builder self-check: sprint-01 keyboard parity on the LOCAL dev build.
// Run from project root: node evidence/scripts/verify-sprint-01-local.mjs
// Verifies contract checks 1-6 + E1/E2 from contracts/sprint-01.md before deploy.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = process.argv[2] || "http://localhost:5173";
const OUT = process.argv[3] || "evidence/eval/sprint-01-local";
fs.mkdirSync(OUT, { recursive: true });

const ACCENT = "rgb(124, 77, 255)"; // --accent-primary #7c4dff
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

await page.addInitScript(() => {
  window.__siv = 0;
  const orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (...a) {
    window.__siv++;
    return orig.apply(this, a);
  };
});

const results = [];
const check = async (name, fn) => {
  try {
    const extra = await fn();
    results.push({ name, ok: true, ...(extra || {}) });
    console.log(`ok   ${name}`);
  } catch (e) {
    results.push({ name, ok: false, error: String(e).slice(0, 400) });
    console.log(`FAIL ${name}: ${String(e).slice(0, 200)}`);
    await page.screenshot({ path: `${OUT}/${name}-FAIL.png` }).catch(() => {});
  }
};
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const pulseInfo = () =>
  page.evaluate(() => {
    const pulse = document.querySelector("[data-fid].pulse");
    if (!pulse) return null;
    const r = pulse.getBoundingClientRect();
    return {
      fid: pulse.getAttribute("data-fid"),
      text: pulse.textContent.slice(0, 140),
      inViewport: r.top >= 0 && r.bottom <= window.innerHeight && r.top < r.bottom,
      top: Math.round(r.top),
    };
  });
const activeCount = () =>
  page.evaluate(() => document.querySelectorAll("article.card.card-active").length);
const cardAt = (i) => page.locator("article.card").nth(i);

await page.goto(URL, { waitUntil: "networkidle" });
await page.click("text=Try a real example");
await page.waitForSelector("article.card");
await page.waitForTimeout(300);

// C1: every card is a tab stop with the accent focus ring
await check("c1-cards-are-tab-stops", async () => {
  // Real Tab presses (a programmatic .focus() does not trigger :focus-visible in Chrome).
  await page.locator("text=Copy report").focus();
  const seq = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return { cls: el.className, outline: cs.outlineStyle, outlineColor: cs.outlineColor, outlineWidth: cs.outlineWidth };
    });
    seq.push(info);
  }
  // Find the first card stop, then check the ring on it.
  const cardStop = seq.find((s) => s.cls.includes("card"));
  assert(cardStop, "no card found in tab order: " + JSON.stringify(seq.map((s) => s.cls)));
  assert(
    cardStop.outline === "solid" && cardStop.outlineColor === ACCENT && cardStop.outlineWidth === "2px",
    `ring not accent on card: ${JSON.stringify(cardStop)}`
  );
  // Cards come in reading order, each immediately before its own jump button.
  const cls = seq.map((s) => s.cls);
  const cardIdx = cls.findIndex((c) => c.includes("card"));
  assert(cls[cardIdx + 1] && cls[cardIdx + 1].includes("jump-btn"), `card not followed by its jump button: ${JSON.stringify(cls)}`);
  return { seq: cls };
});

// C2: Enter on focused card jumps
await check("c2-enter-on-card-jumps", async () => {
  await cardAt(2).focus();
  await page.evaluate(() => (window.__siv = 0));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  const p = await pulseInfo();
  assert(p && p.inViewport, "no pulse in viewport after Enter");
  const fires = await page.evaluate(() => window.__siv);
  assert(fires === 1, `expected 1 scrollIntoView, got ${fires}`);
  return { pulse: p };
});

// C3: Space on focused card jumps, page does not scroll first
await check("c3-space-on-card-jumps-no-page-scroll", async () => {
  const before = await page.evaluate(() => window.scrollY);
  await cardAt(5).focus();
  await page.evaluate(() => (window.__siv = 0));
  // Hold Space down: read scrollY synchronously right after keydown, before any
  // animation frame can run. If the default page-scroll were active it moves here.
  await page.keyboard.down(" ");
  const immediate = await page.evaluate(() => window.scrollY);
  await page.keyboard.up(" ");
  assert(immediate === before, `document scrolled on Space keydown itself: ${before} -> ${immediate}`);
  await page.waitForTimeout(1200);
  const p = await pulseInfo();
  assert(p && p.inViewport, "no pulse in viewport after Space");
  // The Space jump must land exactly where the Enter jump lands on the same card:
  // if the default Space scroll were active, the document would end up offset by it.
  const afterSpace = await page.evaluate(() => window.scrollY);
  await page.reload({ waitUntil: "networkidle" });
  await page.click("text=Try a real example");
  await page.waitForSelector("article.card");
  await cardAt(5).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  const afterEnter = await page.evaluate(() => window.scrollY);
  assert(Math.abs(afterSpace - afterEnter) <= 4, `Space jump landed elsewhere than Enter jump: ${afterSpace} vs ${afterEnter}`);
  const fires = await page.evaluate(() => window.__siv);
  assert(fires >= 1, "no scrollIntoView fired on Space");
  return { before, immediate, afterSpace, afterEnter };
});

// C4: Enter on the inner button fires exactly once (no double-fire from card onKeyDown)
await check("c4-inner-btn-enter-once", async () => {
  await cardAt(1).locator("button.jump-btn").focus();
  await page.evaluate(() => (window.__siv = 0));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  const fires = await page.evaluate(() => window.__siv);
  assert(fires === 1, `inner button Enter fired ${fires} jumps (expected 1)`);
  return { fires };
});

// C5: drag-select inside a card does NOT jump, selection kept (r2 guard regression)
await check("c5-drag-select-no-jump", async () => {
  await page.evaluate(() => window.scrollTo(0, 0));
  const before = await activeCount();
  const quote = cardAt(0).locator("blockquote");
  const box = await quote.boundingBox();
  await page.mouse.move(box.x + 10, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 5, { steps: 8 });
  await page.mouse.up();
  const sel = await page.evaluate(() => String(window.getSelection()));
  const after = await activeCount();
  assert(sel.trim().length > 0, "selection was empty after drag");
  assert(after === before, `card activated by drag-select (before=${before}, after=${after})`);
  return { selLen: sel.trim().length, before, after };
});

// C6: plain click on card body still jumps (r2 fix regression)
await check("c6-plain-click-jumps", async () => {
  await cardAt(3).locator("h3.card-rule").click();
  await page.waitForTimeout(1200);
  const p = await pulseInfo();
  assert(p && p.inViewport, "no pulse in viewport after plain click");
  const cls3 = await cardAt(3).getAttribute("class");
  assert(cls3.includes("card-active"), `clicked card is not the active one: ${cls3}`);
  return { pulse: p, cls: cls3 };
});

// E1: Enter on an already-active card re-jumps (idempotent)
await check("e1-enter-on-active-card-idempotent", async () => {
  await cardAt(3).focus();
  const a1 = await activeCount();
  await page.evaluate(() => (window.__siv = 0));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  const fires = await page.evaluate(() => window.__siv);
  assert(fires === 2, `two Enters should fire 2 jumps, got ${fires}`);
  const a2 = await activeCount();
  assert(a1 === a2, `active count changed: ${a1} -> ${a2}`);
  const p = await pulseInfo();
  assert(p && p.inViewport, "no pulse after re-jump");
});

// E2: keyboard-only landing -> scan -> first card tabbed before its inner button
await check("e2-keyboard-only-tab-order", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  // keyboard-only scan of the example
  await page.keyboard.press("Tab"); // textarea is autofocused on landing; tab to primary
  await page.keyboard.press("Tab"); // -> example button
  const onExample = await page.evaluate(() => document.activeElement.textContent.trim());
  assert(onExample.includes("Try a real example"), "did not land on example button: " + onExample);
  await page.keyboard.press("Enter");
  await page.waitForSelector("article.card");
  await page.waitForTimeout(300);
  const stops = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    stops.push(await page.evaluate(() => `${document.activeElement.tagName}.${document.activeElement.className}`));
  }
  const firstCard = stops.findIndex((s) => s.startsWith("ARTICLE.card"));
  assert(firstCard !== -1, `no card in tab order: ${JSON.stringify(stops)}`);
  assert(stops[firstCard + 1] && stops[firstCard + 1].includes("jump-btn"),
    `first card is not immediately followed by its jump button: ${JSON.stringify(stops)}`);
  // reading order: the next card stop (if any within the window) comes after that button
  const secondCard = stops.findIndex((s, i) => i > firstCard + 1 && s.startsWith("ARTICLE.card"));
  assert(secondCard === -1 || secondCard === firstCard + 2,
    `cards not in reading order: ${JSON.stringify(stops)}`);
  return { stops };
});

fs.writeFileSync(`${OUT}/local-keyboard.json`, JSON.stringify({ url: URL, results, consoleErrors: errors }, null, 2));
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length === 0 ? "ALL LOCAL CHECKS PASSED" : `${failed.length} FAILED`);
process.exit(failed.length === 0 ? 0 : 1);
