// Evaluator round-1 desktop flow: stranger test + contract checks 1,2,3,5,6,8,9,11,12
// + network silence + keyboard/back/double-click probes. Live URL only.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
const requests = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("request", (r) => requests.push({ url: r.url().slice(0, 160), method: r.method(), post: (r.postData() || "").slice(0, 120) }));

const results = [];
const timeline = [];
const t0 = Date.now();
const stamp = (name, extra = "") => { const s = `${((Date.now() - t0) / 1000).toFixed(1)}s ${name} ${extra}`; timeline.push(s); console.log(s); };
const check = async (name, fn) => {
  const s = Date.now();
  try { await fn(); results.push({ name, ok: true, ms: Date.now() - s }); }
  catch (e) {
    results.push({ name, ok: false, ms: Date.now() - s, error: String(e).slice(0, 300) });
    await page.screenshot({ path: `${OUT}/FAIL-${name}.png` }).catch(() => {});
  }
};
const norm = (s) => s.replace(/[\u201c\u201d"]/g, "").replace(/\s+/g, " ").trim();

// ---------- landing ----------
await page.goto(URL, { waitUntil: "networkidle" });
stamp("landing loaded");
await page.screenshot({ path: `${OUT}/c01-landing.png` });

await check("c12-not-legal-advice-on-landing", async () => {
  const el = page.locator(".footer-legal");
  if (!(await el.isVisible())) throw new Error("not visible");
  const txt = (await el.innerText()).toLowerCase();
  if (!txt.includes("not legal advice")) throw new Error("text: " + txt);
});

// ---------- stranger test step: Try a real example ----------
let exampleMs = 0;
await check("c01-example-under-10s", async () => {
  const s = Date.now();
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  exampleMs = Date.now() - s;
  stamp("report appeared", `${exampleMs}ms`);
  if (exampleMs > 10000) throw new Error("too slow " + exampleMs);
});
await page.screenshot({ path: `${OUT}/c01-example-report.png` });
stamp("clicking example (stranger path)", `+${exampleMs}ms to report`);

await check("c01-example-label", async () => {
  const b = await page.locator(".example-banner").innerText();
  if (!/example/i.test(b) || !/discord/i.test(b)) throw new Error(b);
});

await check("c02-five-elements-on-a-finding", async () => {
  const card = page.locator(".card").first();
  const sev = await card.locator(".severity").innerText();
  if (!/serious|worth knowing|standard/i.test(sev)) throw new Error("severity word: " + sev);
  const rule = await card.locator(".card-rule").innerText();
  if (!/[A-Z]{2,4}-\d+/.test(rule)) throw new Error("rule id: " + rule);
  const quote = await card.locator("blockquote").innerText();
  if (quote.length < 20) throw new Error("quote too short");
  const meaning = await card.locator(".card-meaning").innerText();
  if (!/In plain English/i.test(meaning) || meaning.length < 30) throw new Error(meaning);
  const action = await card.locator(".card-action").innerText();
  if (!/What you can do/i.test(action) || action.length < 25) throw new Error(action);
});

await check("c02-all-cards-have-five-elements", async () => {
  const n = await page.locator(".card").count();
  for (let i = 0; i < n; i++) {
    const c = page.locator(".card").nth(i);
    const ok = await c.locator(".severity").isVisible() && await c.locator(".card-rule .rule-id").isVisible()
      && (await c.locator("blockquote").innerText()).length > 20
      && /in plain english/i.test(await c.locator(".card-meaning").innerText())
      && /what you can do/i.test(await c.locator(".card-action").innerText());
    if (!ok) throw new Error(`card ${i} missing elements`);
  }
  results.push({ name: "INFO-example-finding-count", ok: true, count: n });
});

await check("c03-every-quote-verbatim-in-source", async () => {
  const source = norm(await page.locator(".source-pane, [class*=source]").first().innerText());
  const n = await page.locator(".card").count();
  const bad = [];
  for (let i = 0; i < n; i++) {
    const q = norm(await page.locator(".card blockquote").nth(i).innerText());
    if (!source.includes(q)) bad.push(q.slice(0, 60));
  }
  if (bad.length) throw new Error("not verbatim: " + JSON.stringify(bad));
});

// ---------- card body click vs button click ----------
await check("c03-click-finding-works", async () => {
  const arb = page.locator(".card", { hasText: "arbitration" }).first();
  const bodyBoxBefore = await page.evaluate(() => window.scrollY);
  // first try clicking the card body (not the button)
  await arb.locator("blockquote").click();
  await page.waitForTimeout(900);
  const activeAfterBody = await page.locator(".card-active").count();
  results.push({ name: "INFO-card-body-click-activates", ok: true, activeAfterBody });
  // now the explicit button
  await arb.locator("button.jump-btn").click();
  await page.waitForTimeout(1200);
  const marked = await page.locator(".pulse, .active, [class*=highlight]").count();
  if (marked < 1) throw new Error("no highlighted sentence after jump (active cards=" + activeAfterBody + ")");
  const el = await page.locator(".pulse").first().boundingBox();
  if (!el || el.y < 0 || el.y > 900) throw new Error("highlighted sentence not in viewport: " + JSON.stringify(el));
});
await page.screenshot({ path: `${OUT}/c03-arbitration-highlight.png` });

// ---------- summary bar ----------
await check("c09-summary-bar-math", async () => {
  const saved = await page.locator(".saved").innerText();
  const m = saved.match(/about (\d+) minutes?[\s\S]*?([\d,]+) words/i);
  if (!m) throw new Error("saved line: " + saved);
  const words = Number(m[2].replace(/,/g, ""));
  const mins = Number(m[1]);
  const expected = Math.round(words / 200);
  if (Math.abs(mins - expected) > 0) throw new Error(`mins ${mins} != round(${words}/200)=${expected}; line: ${saved}`);
  const countsTxt = await page.locator(".counts").innerText();
  results.push({ name: "INFO-summary-example", ok: true, saved, countsTxt });
  // counts must match card counts by severity class
  for (const [sev, label] of [["sev-high", "Serious"], ["sev-medium", "Worth knowing"], ["sev-low", "Standard"]]) {
    const chip = Number((await page.locator(`.counts .${sev} strong`).innerText()).trim());
    const cards = await page.locator(`.card.sev-border-${sev.split("-")[1]}`).count();
    if (chip !== cards) throw new Error(`${label}: chip ${chip} vs cards ${cards}`);
  }
});

// ---------- copy report ----------
await check("c05-copy-report-exact-note", async () => {
  await page.getByRole("button", { name: /Copy report/ }).click();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/c05-clipboard-report.txt`, clip);
  const note = "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";
  if (!clip.includes(note)) throw new Error("source note missing/different. tail=" + clip.slice(-200));
  const cards = await page.locator(".card").count();
  const quotes = [];
  for (let i = 0; i < cards; i++) quotes.push(norm(await page.locator(".card blockquote").nth(i).innerText()));
  const clipN = norm(clip);
  const missing = quotes.filter((q) => !clipN.includes(q));
  if (missing.length) throw new Error("clipboard missing quotes: " + missing.length);
  if (!/\[Serious\]|\[Worth knowing\]|\[Standard\]/.test(clip)) throw new Error("no severity labels in report");
  if (!/In plain English|What you can do/.test(clip)) throw new Error("no meaning/action lines");
});
await page.screenshot({ path: `${OUT}/c05-copied-confirm.png` });

// ---------- network silence ----------
results.push({ name: "INFO-requests", ok: true, requests });
await check("c07-no-network-during-use", async () => {
  const afterLoad = requests.slice(3); // ignore document/assets of first load
  const suspect = afterLoad.filter((r) => r.method !== "GET" || /post|collect|track|analytics|beacon/i.test(r.url));
  const sample = "ARBITRATION MEANS";
  const leak = requests.filter((r) => r.url.includes(sample) || r.post.includes(sample));
  if (leak.length) throw new Error("pasted-text-bearing requests: " + JSON.stringify(leak));
  if (suspect.length) throw new Error("suspicious requests: " + JSON.stringify(suspect));
});

// ---------- rules inspector ----------
await check("c08-rules-inspector-51", async () => {
  await page.getByRole("button", { name: /See the 51 rules/ }).click();
  await page.locator(".rule-row").first().waitFor({ timeout: 3000 });
  const n = await page.locator(".rule-row").count();
  if (n !== 51) throw new Error("rule rows: " + n);
  const first = page.locator(".rule-row").first();
  const id = await first.locator(".rule-id").innerText();
  const name = await first.locator(".rule-name").innerText();
  const meaning = await first.locator(".rule-meaning").innerText();
  const sev = await first.locator(".severity").innerText();
  if (!/[A-Z]{2,4}-\d+/.test(id) || name.length < 3 || meaning.length < 20 || !/serious|worth knowing|standard/i.test(sev))
    throw new Error(`row fields: ${id} | ${name} | ${meaning.slice(0, 40)} | ${sev}`);
  const families = await page.locator(".rule-family h2").count();
  results.push({ name: "INFO-inspector", ok: true, n, families, sample: { id, name } });
});
await page.screenshot({ path: `${OUT}/c08-rules-inspector.png` });

await check("c11-not-legal-advice-on-inspector", async () => {
  const el = page.locator(".footer-legal");
  if (!(await el.isVisible())) throw new Error("not visible on inspector");
});

await check("c08-inspector-back-to-report", async () => {
  await page.getByRole("button", { name: /Back/ }).click();
  await page.locator(".card").first().waitFor({ timeout: 3000 });
});

await check("c11-not-legal-advice-on-report", async () => {
  const el = page.locator(".footer-legal");
  if (!(await el.isVisible())) throw new Error("not visible on report");
});

// ---------- keyboard order ----------
await check("k01-tab-order-and-focus-visible", async () => {
  await page.goto(URL, { waitUntil: "networkidle" });
  const focused = await page.evaluate(() => document.activeElement?.id);
  results.push({ name: "INFO-autofocus", ok: true, focused });
  const seen = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return { label: "BODY", outline: false, ring: false };
      const cs = getComputedStyle(a);
      const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const ring = cs.boxShadow !== "none";
      return { label: (a.innerText || a.getAttribute("aria-label") || a.id || a.tagName).slice(0, 40), outline, ring };
    });
    seen.push(info);
  }
  results.push({ name: "INFO-tab-seen", ok: true, seen });
  const bad = seen.filter((s, i) => s.label !== "BODY" && !s.outline && !s.ring);
  if (bad.length) throw new Error("focus not visible on: " + JSON.stringify(bad));
});
await page.screenshot({ path: `${OUT}/k01-focus-visible.png` });

// ---------- double click submit ----------
await check("e01-double-click-no-damage", async () => {
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor();
  await page.getByRole("button", { name: /Scan different text/ }).click();
  const btn = page.getByRole("button", { name: "Find the red flags" });
  await btn.dblclick();
  await page.locator(".card").first().waitFor();
  await page.waitForTimeout(300);
  const cards = await page.locator(".card").count();
  const dupes = await page.evaluate(() => {
    const qs = [...document.querySelectorAll(".card blockquote")].map((e) => e.innerText);
    return qs.length - new Set(qs.map((q) => q.trim())).size;
  });
  if (dupes > 2) throw new Error(`${dupes} duplicate cards after dblclick (cards=${cards})`);
  results.push({ name: "INFO-dblclick-cards", ok: true, cards, dupes });
});

// ---------- refresh mid/post action: state must reset cleanly (nothing saved) ----------
await check("e02-refresh-clears-and-works", async () => {
  await page.reload({ waitUntil: "networkidle" });
  const ta = page.locator("#tos-input");
  await ta.waitFor({ timeout: 5000 });
  const val = await ta.inputValue();
  const cards = await page.locator(".card").count();
  if (val !== "" || cards > 0) throw new Error("state survived refresh (contradicts privacy claim)");
  await page.screenshot({ path: `${OUT}/e02-after-refresh.png` });
});

// ---------- back button after inspector ----------
await check("e03-browser-back-from-inspector", async () => {
  const before = page.url();
  await page.getByRole("button", { name: /See the 51 rules/ }).click();
  await page.locator(".rule-row").first().waitFor();
  const histLen = await page.evaluate(() => history.length);
  await page.goBack({ waitUntil: "domcontentloaded" }).catch(() => {});
  await page.waitForTimeout(700);
  const nowUrl = page.url();
  const landedOn = await page.evaluate(() => ({ h1: document.querySelector("h1")?.innerText?.slice(0, 40), rows: document.querySelectorAll(".rule-row").length }));
  results.push({ name: "INFO-back-from-inspector", ok: true, histLen, before, nowUrl, landedOn });
  if (nowUrl !== before) results.push({ name: "OBS-back-leaves-app", ok: false, note: `Back from inspector left the app to ${nowUrl}`, histLen });
});

// ---------- label review dump ----------
await page.goto(URL, { waitUntil: "networkidle" });
const landingText = await page.evaluate(() => document.body.innerText);
fs.writeFileSync(`${OUT}/labels-landing.txt`, landingText);
await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();
fs.writeFileSync(`${OUT}/labels-report.txt`, await page.evaluate(() => document.body.innerText.slice(0, 6000)));

results.push({ name: "console-clean", ok: errors.length === 0, errors });
fs.writeFileSync(`${OUT}/desktop-results.json`, JSON.stringify({ results, timeline, errors }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
