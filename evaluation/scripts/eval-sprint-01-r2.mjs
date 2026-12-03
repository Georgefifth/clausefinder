// Evaluator flow: sprint-01 round 2 — re-run ALL checks 1-6 + E1/E2 on the LIVE build.
// Run from project root: node evaluation/scripts/eval-sprint-01-r2.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r2";
fs.mkdirSync(OUT, { recursive: true });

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
  const t0 = Date.now();
  try {
    const extra = await fn();
    results.push({ name, ok: true, ms: Date.now() - t0, ...(extra || {}) });
  } catch (e) {
    results.push({ name, ok: false, ms: Date.now() - t0, error: String(e).slice(0, 400) });
    await page.screenshot({ path: `${OUT}/${name}-FAIL.png` }).catch(() => {});
  }
};
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const norm = (s) => s.replace(/[\s“”"'’.,;:—-]+/g, "").toLowerCase();

const cardState = () =>
  page.evaluate(() => {
    const cards = [...document.querySelectorAll("article.card")];
    const active = cards.filter((c) => c.classList.contains("card-active"));
    const pulse = document.querySelector(".src-mark.pulse, [data-fid].pulse");
    let pulseInfo = null;
    if (pulse) {
      const r = pulse.getBoundingClientRect();
      pulseInfo = {
        fid: pulse.getAttribute("data-fid"),
        text: pulse.textContent.slice(0, 200),
        inViewport: r.top >= 0 && r.bottom <= window.innerHeight && r.top < r.bottom,
        top: Math.round(r.top),
      };
    }
    return { cardCount: cards.length, activeCount: active.length, pulseInfo };
  });

const describeActive = () =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return { tag: "BODY" };
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      cls: (el.className || "").toString().slice(0, 60),
      aria: el.getAttribute("aria-label") || null,
      text: (el.textContent || "").trim().slice(0, 50),
      isCardArticle: el.tagName === "ARTICLE" && el.classList.contains("card"),
      outlineWidth: cs.outlineWidth,
      outlineStyle: cs.outlineStyle,
      outlineColor: cs.outlineColor,
    };
  });

const loadExample = async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /try a real example/i }).click();
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
};

/* ---------- stranger timeline (desktop quick pass) ---------- */
const t0 = Date.now();
const timeline = [];
const mark = (what) => timeline.push({ at_ms: Date.now() - t0, what });
await page.goto(URL, { waitUntil: "networkidle" });
mark("landing loaded");
await page.screenshot({ path: `${OUT}/r2-00-landing.png` });
await page.getByRole("button", { name: /try a real example/i }).click();
await page.locator("article.card").first().waitFor({ timeout: 10000 });
mark("report visible");
await page.screenshot({ path: `${OUT}/r2-01-report.png` });

const nCards = await page.locator("article.card").count();

/* ---------- Check 1: Tab from Copy report — every card a tab stop, 2px accent ring ---------- */
await check("c1-cards-are-tab-stops", async () => {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /^Copy report$/i.test(x.textContent.trim()));
    b.focus();
  });
  const seq = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    if (d.tag === "BODY") break;
  }
  const cardStops = seq.filter((d) => d.isCardArticle);
  fs.writeFileSync(`${OUT}/tab-sequence-report.json`, JSON.stringify(seq, null, 2));
  assert(cardStops.length === nCards, `expected ${nCards} card <article> tab stops, got ${cardStops.length}`);
  const ring = cardStops.map((d) => ({ w: d.outlineWidth, s: d.outlineStyle, c: d.outlineColor }));
  const ringOk = ring.every((r) => parseFloat(r.w) >= 2 && r.s !== "none" && /124,\s*77,\s*255/.test(r.c));
  assert(ringOk, `focus ring not 2px accent on all cards: ${JSON.stringify(ring)}`);
  // screenshot with a card focused: refocus card 1
  await page.evaluate(() => document.querySelectorAll("article.card")[1].focus());
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab"); // re-trigger focus-visible styling
  await page.evaluate(() => document.querySelectorAll("article.card")[0].focus());
  await page.keyboard.press("Tab"); // into card 1? just screenshot current
  await page.screenshot({ path: `${OUT}/r2-c1-card-focus.png` });
  // deterministic focus-visible capture: keyboard-only fresh tab from Copy report to first card
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /^Copy report$/i.test(x.textContent.trim()));
    b.focus();
  });
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    if (d.isCardArticle) break;
  }
  const d = await describeActive();
  assert(d.isCardArticle, "keyboard-only tab did not land on a card");
  await page.screenshot({ path: `${OUT}/r2-c1-card-focus.png` });
  return { tabStops: cardStops.length, ring: ring[0] };
});

/* ---------- Check 2: Enter on focused card jumps with in-viewport highlight ---------- */
await check("c2-enter-on-card-jumps", async () => {
  const focusable = await page.evaluate(() => {
    const c = document.querySelectorAll("article.card")[2];
    c.focus();
    return document.activeElement === c;
  });
  assert(focusable, "card <article> cannot receive focus");
  await page.evaluate(() => {
    window.__siv = 0;
  });
  const quote = await page.evaluate(() => document.querySelectorAll("article.card")[2].querySelector("blockquote").textContent);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1700);
  const st = await cardState();
  assert(st.activeCount >= 1, "no card-active after Enter on card");
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing/not in viewport: ${JSON.stringify(st.pulseInfo)}`);
  assert(norm(st.pulseInfo.text).includes(norm(quote).slice(0, 40)), `pulse text does not contain the flagged sentence. pulse="${st.pulseInfo.text.slice(0, 80)}" quote="${quote.slice(0, 80)}"`);
  const siCalls = await page.evaluate(() => window.__siv);
  assert(siCalls === 1, `Enter on card fired ${siCalls} jumps, expected 1`);
  await page.screenshot({ path: `${OUT}/r2-c2-enter-jump.png` });
  return { pulse: st.pulseInfo, siCalls };
});

/* ---------- Check 3: Space on focused card jumps, default page scroll suppressed ---------- */
await check("c3-space-on-card-jumps-no-scrollfirst", async () => {
  const scrollers = () =>
    page.evaluate(() => ({
      y: window.scrollY,
      doc: document.scrollingElement?.scrollTop ?? 0,
      findings: document.querySelector(".findings")?.scrollTop ?? 0,
      src: document.querySelector(".source-scroll")?.scrollTop ?? 0,
    }));
  const focusable = await page.evaluate(() => {
    const c = document.querySelectorAll("article.card")[5];
    c.focus();
    return document.activeElement === c;
  });
  assert(focusable, "card <article> cannot receive focus");
  const before = await scrollers();
  await page.evaluate(() => {
    window.__siv = 0;
  });
  await page.keyboard.press("Space");
  await page.waitForTimeout(90);
  const mid = await scrollers();
  await page.waitForTimeout(1700);
  const st = await cardState();
  const siCalls = await page.evaluate(() => window.__siv);
  const pageScrolledFirst = mid.y - before.y > 100 || mid.doc - before.doc > 100 || mid.findings - before.findings > 100;
  assert(!pageScrolledFirst, `Space scrolled the page first: before=${JSON.stringify(before)} mid=${JSON.stringify(mid)}`);
  assert(siCalls === 1, `Space fired ${siCalls} jumps, expected 1`);
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing/not in viewport after Space: ${JSON.stringify(st.pulseInfo)}`);
  await page.screenshot({ path: `${OUT}/r2-c3-space-jump.png` });
  return { before, mid, siCalls, pulse: st.pulseInfo };
});

/* ---------- Check 4: Enter on inner button fires exactly once ---------- */
await check("c4-inner-button-enter-fires-once", async () => {
  await page.evaluate(() => {
    window.__siv = 0;
    document.querySelectorAll("article.card")[3].querySelector("button.jump-btn").focus();
  });
  const onBtn = await page.evaluate(() => document.activeElement?.classList.contains("jump-btn"));
  assert(onBtn, "could not focus inner jump button");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1700);
  const siCalls = await page.evaluate(() => window.__siv);
  const st = await cardState();
  assert(siCalls === 1, `jump fired ${siCalls} times — expected exactly 1 (double-fire via card keydown?)`);
  assert(st.pulseInfo && st.pulseInfo.inViewport, "pulse missing/not in viewport after Enter on inner button");
  await page.screenshot({ path: `${OUT}/r2-c4-inner-btn-once.png` });
  return { siCalls };
});

/* ---------- Check 5: drag-select inside card body does not jump ---------- */
await check("c5-drag-select-no-jump", async () => {
  await loadExample();
  const before = await cardState();
  assert(before.activeCount === 0, "precondition: expected 0 active cards on fresh report");
  const bq = page.locator("article.card").first().locator("blockquote");
  const box = await bq.boundingBox();
  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 220, box.y + 12, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const st = await cardState();
  const sel = await page.evaluate(() => {
    const s = window.getSelection();
    const card = document.querySelector("article.card");
    return { collapsed: s ? s.isCollapsed : true, text: s ? s.toString().slice(0, 60) : "", insideCard: s && s.anchorNode ? card.contains(s.anchorNode) : false };
  });
  assert(st.activeCount === 0, `drag-select triggered the jump (0 -> ${st.activeCount})`);
  assert(!sel.collapsed && sel.insideCard, `selection lost or outside card: ${JSON.stringify(sel)}`);
  await page.screenshot({ path: `${OUT}/r2-c5-drag-select.png` });
  return { selection: sel };
});

/* ---------- Check 6: plain click on card body still jumps ---------- */
await check("c6-plain-card-click-jumps", async () => {
  const card = page.locator("article.card").nth(1);
  await card.locator("h3.card-rule").click();
  await page.waitForTimeout(1700);
  const st = await cardState();
  assert(st.activeCount >= 1, "plain click on card body did not activate the card");
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing/not in viewport: ${JSON.stringify(st.pulseInfo)}`);
  await page.screenshot({ path: `${OUT}/r2-c6-plain-click.png` });
  return { pulse: st.pulseInfo };
});

/* ---------- Edge 1: Enter again on already-active card is idempotent ---------- */
await check("e1-enter-on-active-card-idempotent", async () => {
  const errs0 = errors.length;
  // card 1 (index 1) is active from check 6; focus it and Enter again
  const isActive = await page.evaluate(() => {
    const c = document.querySelectorAll("article.card")[1];
    c.focus();
    return c.classList.contains("card-active");
  });
  assert(isActive, "precondition: card 1 should still be active from check 6");
  await page.evaluate(() => {
    window.__siv = 0;
  });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1700);
  const st = await cardState();
  const siCalls = await page.evaluate(() => window.__siv);
  assert(st.activeCount >= 1, "re-Enter deactivated the card");
  assert(siCalls === 1, `re-Enter fired ${siCalls} jumps, expected 1`);
  assert(st.pulseInfo && st.pulseInfo.inViewport, "re-jump pulse missing/not in viewport");
  assert(errors.length === errs0, `console errors after re-Enter: ${errors.slice(errs0).join(";")}`);
  await page.screenshot({ path: `${OUT}/r2-e1-reenter.png` });
  return { siCalls };
});

/* ---------- Edge 2: keyboard-only landing -> scan -> first card before its button, DOM order ---------- */
await check("e2-tab-order-card-before-button", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelector("textarea").focus());
  let reachedScan = false;
  let seq = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    if (/try a real example/i.test(d.text || "")) {
      reachedScan = true;
      break;
    }
  }
  assert(reachedScan, "never Tab-reached the example button: " + seq.map((d) => d.tag).join("->"));
  await page.keyboard.press("Enter"); // keyboard-only scan
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  seq = [];
  const stops = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    stops.push(d.isCardArticle ? "CARD" : /jump-btn/.test(d.cls || "") ? "BTN" : d.tag + "." + (d.cls || "").split(" ")[0]);
    if (stops.filter((s) => s === "CARD").length >= 3) break;
  }
  fs.writeFileSync(`${OUT}/tab-order-edge2.json`, JSON.stringify(seq, null, 2));
  const iCard = stops.indexOf("CARD");
  const iBtn = stops.indexOf("BTN");
  assert(iCard !== -1, "no finding card is a tab stop after keyboard-only scan: " + stops.join(" -> "));
  assert(iBtn === -1 || iCard < iBtn, `first card came after its inner button (card@${iCard}, btn@${iBtn}): ${stops.join(" -> ")}`);
  // DOM order of the first cards
  const domOrder = await page.evaluate(() => [...document.querySelectorAll("article.card")].slice(0, 4).map((c) => c.querySelector(".rule-id")?.textContent));
  return { firstStops: stops.slice(0, 8), domOrder };
});

/* ---------- Keyboard flow end-to-end sanity: landing -> Enter example -> Tab to first card -> Enter jumps ---------- */
await check("info-keyboard-full-flow", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelector("textarea").focus());
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    if (/try a real example/i.test(d.text || "")) break;
  }
  await page.keyboard.press("Enter");
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  let tabs = 0;
  for (let i = 0; i < 15; i++) {
    tabs++;
    await page.keyboard.press("Tab");
    const d = await describeActive();
    if (d.isCardArticle) break;
  }
  await page.evaluate(() => {
    window.__siv = 0;
  });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1700);
  const st = await cardState();
  assert(st.pulseInfo && st.pulseInfo.inViewport, "keyboard jump from first card produced no in-viewport pulse");
  const siCalls = await page.evaluate(() => window.__siv);
  assert(siCalls === 1, `full keyboard flow fired ${siCalls} jumps, expected 1`);
  await page.screenshot({ path: `${OUT}/r2-info-keyboard-flow.png` });
  return { tabsToFirstCard: tabs, siCalls };
});

/* ---------- Regression: mouse click still fires exactly once (card handler + button both present) ---------- */
await check("info-click-fires-once", async () => {
  await page.evaluate(() => {
    window.__siv = 0;
  });
  await page.locator("article.card").nth(4).locator("blockquote").click();
  await page.waitForTimeout(1700);
  const siCalls = await page.evaluate(() => window.__siv);
  assert(siCalls === 1, `mouse click fired ${siCalls} jumps, expected 1`);
  return { siCalls };
});

results.push({ name: "console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/keyboard-r2.json`, JSON.stringify({ results, errors, nCards, timeline }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
