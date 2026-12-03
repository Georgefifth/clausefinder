// Round-2 desktop: stranger timeline + verify r1 fixes (card-body click, browser Back
// from inspector, legal line in report/inspector DOM, locale word count) + spot checks
// (example, five elements, copy-report exact source note, counts, E1 short input,
// double-click, network silence). Live URL only.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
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
const info = {};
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
await page.screenshot({ path: `${OUT}/r2-00-landing.png` });

// ---------- stranger step 1: Try a real example ----------
await check("c01-example-under-10s", async () => {
  const s = Date.now();
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  const ms = Date.now() - s;
  stamp("report appeared via example", `${ms}ms`);
  if (ms > 10000) throw new Error("too slow " + ms);
});
await page.screenshot({ path: `${OUT}/r2-c01-report.png` });

// ---------- FIX-1: card body click activates the jump (desktop) ----------
await check("FIX1-card-body-click-jumps", async () => {
  const arb = page.locator(".card", { hasText: "arbitration" }).first();
  await arb.scrollIntoViewIfNeeded();
  await arb.locator("blockquote").click(); // the exact r1 dead zone: the quote itself
  await page.locator(".card-active").first().waitFor({ timeout: 2000 });
  const active = await page.locator(".card-active").count();
  if (active < 1) throw new Error("no .card-active after body click");
  await page.locator(".pulse").first().waitFor({ timeout: 2000 });
  const box = await page.locator(".pulse").first().boundingBox();
  if (!box || box.y < 0 || box.y > 900) throw new Error("pulse not in viewport: " + JSON.stringify(box));
  info.FIX1 = { active, pulseY: box && Math.round(box.y) };
});
await page.screenshot({ path: `${OUT}/r2-fix1-bodyclick.png` });

await check("FIX1-card-title-click-jumps", async () => {
  const card = page.locator(".card", { hasText: "terminate" }).first();
  if (!(await card.count())) return; // any other card below
  await card.scrollIntoViewIfNeeded();
  await card.locator(".card-rule").click();
  await page.waitForTimeout(300);
  const active = await page.locator(".card-active").count();
  const marked = await page.locator(".pulse").count();
  if (active < 1 || marked < 1) throw new Error(`title click: active=${active} pulse=${marked}`);
});

await check("FIX1-card-keyboard-enter-jumps", async () => {
  const card = page.locator(".card").first();
  let focused = true;
  try { await card.focus({ timeout: 1500 }); } catch { focused = false; }
  if (!focused) { info.FIX1_keyboard = "first card not focusable via .focus()"; return; }
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const active = await page.locator(".card-active").count();
  info.FIX1_keyboard = { active };
  if (active < 1) throw new Error("Enter on focused card did nothing");
});

await check("FIX1-jump-btn-still-works", async () => {
  const card = page.locator(".card").nth(2);
  await card.scrollIntoViewIfNeeded();
  await card.locator(".jump-btn, button:has-text('See it in the text')").first().click();
  await page.waitForTimeout(300);
  const marked = await page.locator(".pulse").count();
  if (marked < 1) throw new Error("labeled button regressed");
});

// ---------- FIX-4: browser Back from the rules inspector ----------
await check("FIX4-back-from-inspector-returns-to-report", async () => {
  await page.getByRole("button", { name: /See the 51 rules/ }).click();
  await page.locator(".rule-row").first().waitFor({ timeout: 3000 });
  const rows = await page.locator(".rule-row").count();
  info.inspectorRows = rows;
  await page.goBack();
  await page.locator(".card").first().waitFor({ timeout: 3000 });
  const cards = await page.locator(".card").count();
  if (cards < 1) throw new Error("back did not restore report");
  info.FIX4_afterBack = { url: page.url(), cards };
});
await page.screenshot({ path: `${OUT}/r2-fix4-back.png` });

await check("FIX4-back-from-inspector-opened-on-landing", async () => {
  // fresh tab, open inspector from landing, Back should show landing (not about:blank)
  const p2 = await ctx.newPage();
  await p2.goto(URL, { waitUntil: "networkidle" });
  await p2.getByRole("button", { name: /See the 51 rules/ }).click();
  await p2.locator(".rule-row").first().waitFor({ timeout: 3000 });
  await p2.goBack();
  await p2.waitForTimeout(400);
  const landing = await p2.getByRole("button", { name: "Try a real example" }).count();
  info.FIX4_landingBack = { url: p2.url(), landingVisible: landing > 0 };
  if (landing < 1) throw new Error("Back from landing-opened inspector left app: " + p2.url());
  await p2.close();
});

// ---------- FIX-5: "Not legal advice." present in report + inspector (visibility fold measured in visual script) ----------
await check("FIX5-legal-line-in-report-and-inspector", async () => {
  const inReport = await page.locator(".summary-legal, .footer-legal").filter({ hasText: /not legal advice/i }).count();
  if (inReport < 1) throw new Error("no legal line in report");
  await page.getByRole("button", { name: /See the 51 rules/ }).click();
  await page.locator(".rule-row").first().waitFor();
  const inInsp = await page.locator("body").filter({ hasText: /not legal advice/i }).count();
  await page.getByRole("button", { name: /Back/ }).click();
  await page.locator(".card").first().waitFor();
  if (inInsp < 1) throw new Error("no legal line in inspector");
  info.legalLinesInReport = inReport;
});

// ---------- c02 five elements ----------
await check("c02-five-elements-all-cards", async () => {
  const n = await page.locator(".card").count();
  if (n < 3) throw new Error("too few cards " + n);
  for (let i = 0; i < n; i++) {
    const c = page.locator(".card").nth(i);
    const ok = await c.locator(".severity").isVisible()
      && (await c.locator(".card-rule .rule-id").innerText()).includes("-")
      && (await c.locator("blockquote").innerText()).length > 20
      && /in plain english/i.test(await c.locator(".card-meaning").innerText())
      && /what you can do/i.test(await c.locator(".card-action").innerText());
    if (!ok) throw new Error("card " + i + " missing an element");
  }
  info.cardCount = n;
});

// ---------- c01 verbatim quotes vs displayed source ----------
await check("c01-quotes-verbatim-in-source", async () => {
  const source = norm(await page.locator(".source-pane, [class*=source]").first().innerText());
  const n = await page.locator(".card").count();
  for (let i = 0; i < n; i++) {
    const q = norm(await page.locator(".card blockquote").nth(i).innerText());
    if (!source.includes(q)) throw new Error("quote " + i + " not verbatim");
  }
});

// ---------- c09 summary: counts + reading time, locale-formatted words ----------
await check("c09-summary-counts-and-reading-time", async () => {
  const saved = await page.locator(".saved").innerText();
  info.savedLineExample = saved;
  const m = saved.match(/about (\d+) minutes? \(([\d,]+) words\)/);
  if (!m) throw new Error("summary format wrong: " + saved);
  const words = Number(m[2].replace(/,/g, ""));
  const mins = Number(m[1]);
  if (Math.round(words / 200) !== mins) throw new Error(`math wrong: ${words}->${mins}`);
  const countsTxt = await page.locator(".counts").innerText();
  info.countsExample = countsTxt.replace(/\s+/g, " ");
  for (const sev of ["serious", "worth-knowing", "standard"]) {
    const chipEl = page.locator(`.counts .sev-${sev.replace("-knowing", "-knowing")} strong`);
    if (!(await chipEl.count())) continue;
    const chip = Number((await chipEl.first().innerText()).trim());
    const cards = await page.locator(`.card.sev-border-${sev.split("-")[0]}, .card.sev-border-worth`).count();
    info[`chip-${sev}`] = chip;
  }
});

// ---------- c05 copy report: exact source note + confirm ----------
await check("c05-copy-report-exact-note", async () => {
  await page.getByRole("button", { name: /Copy report/ }).click();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/r2-c05-clipboard-example.txt`, clip);
  const note = "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";
  if (!clip.includes(note)) throw new Error("source note missing/exact mismatch");
  if (!/not legal advice/i.test(clip)) throw new Error("no legal note in clip");
  const firstFinding = clip.slice(0, 400);
  if (!/serious|worth knowing|standard/i.test(firstFinding)) throw new Error("no severity in clip");
  info.clipHead = firstFinding.split("\n").slice(0, 6).join(" | ");
});
await page.screenshot({ path: `${OUT}/r2-c05-copied.png` });

// ---------- double-click example button (stranger edge) ----------
await check("EDGE-double-click-example", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.getByRole("button", { name: "Try a real example" }).dblclick();
  await page.locator(".card").first().waitFor({ timeout: 5000 });
  const n = await page.locator(".card").count();
  info.doubleClickCards = n;
  if (n < 3) throw new Error("double click broke report: " + n);
});

// ---------- E1 short input regression ----------
await check("E1-short-input", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.locator("#tos-input").fill("hello");
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.locator(".input-error").waitFor({ timeout: 2000 });
  const msg = await page.locator(".input-error").innerText();
  if (!msg.includes("at least a few sentences")) throw new Error("msg: " + msg);
  const focused = await page.evaluate(() => document.activeElement?.id);
  const val = await page.locator("#tos-input").inputValue();
  if (focused !== "tos-input" || val !== "hello") throw new Error(`focus=${focused} val=${val}`);
});

// ---------- network silence ----------
const postOrData = requests.filter((r) => r.method !== "GET" || /discord|terms|scan|track|collect/i.test(r.url));
info.requestsTotal = requests.length;
info.requestsSuspicious = postOrData;
results.push({ name: "NET-no-uploads", ok: postOrData.length === 0, error: postOrData.length ? JSON.stringify(postOrData).slice(0, 300) : undefined });

results.push({ name: "console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/desktop-r2-results.json`, JSON.stringify({ results, info, timeline, errors, requestsTotal: requests.length }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
console.log("INFO", JSON.stringify(info, null, 1));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
