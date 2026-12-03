// Evaluator flow: sprint-01 round 1 — keyboard parity + selection guard on LIVE build.
// Run from project root: node evaluation/scripts/eval-sprint-01-r1.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r1";
fs.mkdirSync(OUT, { recursive: true });

const ACCENT = "#7c4dff"; // --accent-primary per design/tokens.css:14
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

// instrument scrollIntoView to count jump fires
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
        text: pulse.textContent.slice(0, 160),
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

/* ---------- stranger test timeline (desktop) ---------- */
const t0 = Date.now();
const timeline = [];
const mark = (what) => timeline.push({ at_ms: Date.now() - t0, what });
await page.goto(URL, { waitUntil: "networkidle" });
mark("landing loaded");
await page.screenshot({ path: `${OUT}/s1-00-landing.png` });
mark("clicked Try a real example");
await page.getByRole("button", { name: /try a real example/i }).click();
await page.locator("article.card").first().waitFor({ timeout: 10000 });
mark("report visible");
await page.screenshot({ path: `${OUT}/s1-01-report.png` });
fs.writeFileSync(`${OUT}/stranger-timeline.json`, JSON.stringify(timeline, null, 2));

const nCards = await page.locator("article.card").count();

/* ---------- Check 1: Tab from Copy report — cards are tab stops with focus ring ---------- */
await check("c1-cards-are-tab-stops", async () => {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /^Copy report$/i.test(x.textContent.trim()));
    b.focus();
  });
  const seq = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    if (d.tag === "BODY") break;
  }
  const cardStops = seq.filter((d) => d.isCardArticle);
  const ring = cardStops.map((d) => ({ w: d.outlineWidth, s: d.outlineStyle, c: d.outlineColor }));
  fs.writeFileSync(`${OUT}/tab-sequence-report.json`, JSON.stringify(seq, null, 2));
  assert(
    cardStops.length === nCards,
    `expected ${nCards} card <article> tab stops, got ${cardStops.length}. Tab sequence: ` +
      seq.map((d) => d.tag + "." + (d.cls || "").split(" ")[0]).join(" -> ")
  );
  const ringOk = ring.every(
    (r) => parseFloat(r.w) >= 2 && r.s !== "none" && (/124,\s*77,\s*255/.test(r.c) || r.c.toLowerCase().includes(ACCENT))
  );
  assert(ringOk, `focus ring not the 2px accent outline on all cards: ${JSON.stringify(ring[0] || {})}`);
  await page.screenshot({ path: `${OUT}/s1-c1-card-focus.png` });
  return { tabStops: cardStops.length, ring: ring[0] };
});

/* ---------- Check 2: Enter on focused card jumps with highlight ---------- */
await check("c2-enter-on-card-jumps", async () => {
  const focusable = await page.evaluate(() => {
    const c = document.querySelector("article.card");
    if (!c) return false;
    c.focus();
    return document.activeElement === c;
  });
  assert(focusable, "card <article> cannot receive focus (no tabIndex) — precondition of the check fails");
  await page.evaluate(() => {
    window.__siv = 0;
    document.querySelectorAll("article.card")[2].focus();
  });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1600);
  const st = await cardState();
  assert(st.activeCount >= 1, "no card-active after Enter on card");
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing or not in viewport: ${JSON.stringify(st.pulseInfo)}`);
  const quote = await page.evaluate(() => document.querySelectorAll("article.card")[2].querySelector("blockquote").textContent.slice(3, 60));
  assert(st.pulseInfo.text.includes(quote.trim().slice(0, 40)), "pulse text does not contain the flagged sentence");
  await page.screenshot({ path: `${OUT}/s1-c2-enter-jump.png` });
  return { pulse: st.pulseInfo, siCalls: await page.evaluate(() => window.__siv) };
});

/* ---------- Check 3: Space on focused card jumps without scroll-first ---------- */
await check("c3-space-on-card-jumps-no-scrollfirst", async () => {
  const focusable = await page.evaluate(() => {
    const c = document.querySelectorAll("article.card")[4];
    c.focus();
    return document.activeElement === c;
  });
  assert(focusable, "card <article> cannot receive focus (no tabIndex) — precondition of the check fails");
  const before = await page.evaluate(() => ({ y: window.scrollY, src: document.querySelector(".source-scroll")?.scrollTop ?? null }));
  await page.evaluate(() => {
    window.__siv = 0;
  });
  await page.keyboard.press("Space");
  await page.waitForTimeout(90);
  const mid = await page.evaluate(() => ({ y: window.scrollY, src: document.querySelector(".source-scroll")?.scrollTop ?? null }));
  await page.waitForTimeout(1600);
  const st = await cardState();
  const siCalls = await page.evaluate(() => window.__siv);
  const jumpedImmediately = mid.y - before.y > 200; // Space default = one-viewport jump in <100ms
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing or not in viewport after Space: ${JSON.stringify(st.pulseInfo)}`);
  assert(!jumpedImmediately, `Space scrolled the page immediately (scrollY ${before.y}->${mid.y} in 90ms) — default not suppressed`);
  assert(siCalls >= 1, "no scrollIntoView fired on Space — jump did not happen");
  await page.screenshot({ path: `${OUT}/s1-c3-space-jump.png` });
  return { before, mid, siCalls, pulse: st.pulseInfo };
});

/* ---------- Check 4: Enter on inner button fires jump exactly once ---------- */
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
  assert(siCalls === 1, `jump fired ${siCalls} times (scrollIntoView calls) — expected exactly 1`);
  assert(st.pulseInfo && st.pulseInfo.inViewport, "pulse missing/not in viewport after Enter on inner button");
  await page.screenshot({ path: `${OUT}/s1-c4-inner-btn-once.png` });
  return { siCalls };
});

/* ---------- Check 5: drag-select inside card body does not jump ---------- */
await check("c5-drag-select-no-jump", async () => {
  await loadExample(); // fresh state, zero active cards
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
    return {
      collapsed: s ? s.isCollapsed : true,
      text: s ? s.toString().slice(0, 60) : "",
      insideCard: s && s.anchorNode ? card.contains(s.anchorNode) : false,
    };
  });
  assert(st.activeCount === 0, `drag-select triggered the jump (card-active count ${before.activeCount} -> ${st.activeCount})`);
  assert(!sel.collapsed && sel.insideCard, `selection lost or outside card after mouseup: ${JSON.stringify(sel)}`);
  await page.screenshot({ path: `${OUT}/s1-c5-drag-select.png` });
  return { selection: sel };
});

/* ---------- Check 6: plain click on card body still jumps ---------- */
await check("c6-plain-card-click-jumps", async () => {
  const card = page.locator("article.card").nth(1);
  await card.locator("h3.card-rule").click();
  await page.waitForTimeout(1600);
  const st = await cardState();
  assert(st.activeCount >= 1, "plain click on card body did not activate the card");
  assert(st.pulseInfo && st.pulseInfo.inViewport, `pulse missing/not in viewport after plain click: ${JSON.stringify(st.pulseInfo)}`);
  await page.screenshot({ path: `${OUT}/s1-c6-plain-click.png` });
  return { pulse: st.pulseInfo };
});

/* ---------- Edge 1: Enter again on already-active card is idempotent ---------- */
await check("e1-enter-on-active-card-idempotent", async () => {
  const focusable = await page.evaluate(() => {
    const c = document.querySelectorAll("article.card")[1];
    c.focus();
    return document.activeElement === c;
  });
  assert(focusable, "card <article> cannot receive focus (no tabIndex) — precondition of the edge case fails");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1500);
  const st = await cardState();
  const errsBefore = errors.length;
  assert(st.activeCount >= 1, "re-Enter deactivated / broke the card");
  assert(errors.length === errsBefore, "console errors after re-Enter");
  return true;
});

/* ---------- Edge 2: keyboard-only landing -> scan -> first card before its button ---------- */
await check("e2-tab-order-card-before-button", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelector("textarea").focus());
  let seq = [];
  let reachedScan = false;
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    if (/try a real example/i.test(d.text || "") || /try a real example/i.test(d.aria || "")) {
      reachedScan = true;
      break;
    }
  }
  assert(reachedScan, "never Tab-reached the example button from the textarea: " + seq.map((d) => d.tag).join("->"));
  await page.keyboard.press("Enter"); // scan via keyboard only
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  seq = [];
  let firstCardIdx = -1;
  let firstBtnIdx = -1;
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    seq.push(d);
    if (firstCardIdx === -1 && d.isCardArticle) firstCardIdx = seq.length - 1;
    if (firstBtnIdx === -1 && /jump-btn/.test(d.cls || "")) firstBtnIdx = seq.length - 1;
    if (firstCardIdx !== -1 && firstBtnIdx !== -1) break;
  }
  fs.writeFileSync(`${OUT}/tab-order-edge2.json`, JSON.stringify(seq, null, 2));
  assert(firstCardIdx !== -1, "no finding card is a tab stop after keyboard-only scan: " + seq.map((d) => d.tag + "." + (d.cls || "").split(" ")[0]).join(" -> "));
  assert(firstBtnIdx === -1 || firstCardIdx < firstBtnIdx, `card article came after its inner button (card@${firstCardIdx}, btn@${firstBtnIdx})`);
  return { firstCardIdx, firstBtnIdx };
});

/* ---------- Keyboard usability fallback: can keyboard complete the core flow today? ---------- */
await check("info-keyboard-flow-via-inner-buttons", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => document.querySelector("textarea").focus());
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    if (/try a real example/i.test(d.text || "")) break;
  }
  await page.keyboard.press("Enter");
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const d = await describeActive();
    if (/jump-btn/.test(d.cls || "")) {
      await page.evaluate(() => {
        window.__siv = 0;
      });
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1600);
      const st = await cardState();
      assert(st.pulseInfo && st.pulseInfo.inViewport, "keyboard jump via inner button produced no in-viewport pulse");
      return { tabsToFirstJumpBtn: i + 1 };
    }
  }
  throw new Error("never reached a jump button by Tab");
});

results.push({ name: "console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/keyboard-r1.json`, JSON.stringify({ results, errors, nCards }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
