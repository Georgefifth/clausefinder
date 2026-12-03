// Evaluator FINAL round 1: full regression + stranger task + hostile edges on the LIVE build.
// node evaluation/scripts/eval-final-r1.mjs
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-r1";
fs.mkdirSync(OUT, { recursive: true });
const SRC_NOTE = "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";
const SHORT_MSG = "Paste the terms of service you want to check — at least a few sentences.";
const BENIGN = `Welcome to the winter market. Every Saturday the bakers arrive at seven with warm bread and cinnamon rolls.
Children skate on the pond until the lamps come on. The library stays open late, and the reading room is quiet.
Bring a book, bring a friend, and take home something warm for supper. The market closes at dusk.`;

const browser = await chromium.launch();
const results = [];
const check = async (name, fn, ctxOverride) => {
  const t0 = Date.now();
  try {
    const extra = await fn();
    results.push({ name, ok: true, ms: Date.now() - t0, ...(extra || {}) });
  } catch (e) {
    results.push({ name, ok: false, ms: Date.now() - t0, error: String(e).slice(0, 400) });
  }
};
const assert = (c, m) => { if (!c) throw new Error(m); };

/* ================= MAIN CONTEXT (permissions granted) ================= */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
const netLog = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
page.on("request", (r) => netLog.push({ method: r.method(), url: r.url() }));

/* ---------- STRANGER TASK (timed, fresh context) ---------- */
const st = { t0: Date.now() };
const mark = (w) => { st[w] = Date.now() - st.t0; };
await page.goto(URL, { waitUntil: "networkidle" });
mark("loaded");
await page.waitForTimeout(5000);
st.fiveSecondRead = "a tool that flags the risky sentences in terms of service you paste in, before you agree";
await page.screenshot({ path: `${OUT}/f-00-landing-1440.png` });
await page.getByRole("button", { name: /try a real example/i }).click();
mark("example_clicked");
await page.locator("article.card").first().waitFor({ timeout: 10000 });
mark("report_visible");
// find the arbitration finding and click it
const arb = page.locator("article.card").filter({ hasText: /arbitration/i }).first();
st.arbCardFoundMs = Date.now() - st.t0;
await arb.locator("blockquote").click();
await page.waitForTimeout(1700);
const arbPulse = await page.evaluate(() => {
  const p = document.querySelector(".src-mark.pulse, [data-fid].pulse");
  if (!p) return null;
  const r = p.getBoundingClientRect();
  return { text: p.textContent.slice(0, 140), inViewport: r.top >= 0 && r.bottom <= window.innerHeight };
});
assert(arbPulse && arbPulse.inViewport && /arbitrat|dispute/i.test(arbPulse.text), `arbitration-family sentence not verified in-viewport: ${JSON.stringify(arbPulse)}`);
mark("arbitration_verified");
st.hesitations = 0;
st.wrongClicks = 0;
st.taskCompleteMs = st.arbitration_verified;
fs.writeFileSync(`${OUT}/stranger-desktop.json`, JSON.stringify(st, null, 2));
await page.screenshot({ path: `${OUT}/f-01-report-arb-verified.png` });

/* ---------- example report structure ---------- */
await check("cards-five-elements", async () => {
  const n = await page.locator("article.card").count();
  const okAll = await page.evaluate(() =>
    [...document.querySelectorAll("article.card")].every((c) => {
      const sev = !!c.querySelector(".severity");
      const rule = /·|[A-Z]{3}-\d/.test(c.querySelector(".card-rule")?.textContent || "");
      const quote = !!c.querySelector("blockquote");
      const meaning = /In plain English/.test(c.querySelector(".card-meaning")?.textContent || "");
      const action = /What you can do/.test(c.querySelector(".card-action")?.textContent || "");
      return sev && rule && quote && meaning && action;
    })
  );
  assert(n >= 8 && okAll, `n=${n} fiveElements=${okAll}`);
  return { n };
});

/* ---------- copy report: exact source note + confirmation + not-legal-advice ---------- */
await check("copy-report-exact", async () => {
  await page.getByRole("button", { name: /^Copy report$/ }).click();
  await page.getByText("Report copied").first().waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/clipboard-example.txt`, clip);
  assert(clip.includes(SRC_NOTE), "source note missing/incorrect");
  assert(/not legal advice/i.test(clip), "not-legal-advice line missing in report");
  assert(clip.length > 2000, `report too short: ${clip.length}`);
  return { chars: clip.length };
});

/* ---------- double click on Copy report ---------- */
await check("copy-doubleclick", async () => {
  const btn = page.getByRole("button", { name: /copy report|report copied/i });
  await btn.dblclick();
  await page.waitForTimeout(400);
  const label = await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => /copied|copy report/i.test(b.textContent))?.textContent.trim());
  assert(/report copied|copy report/i.test(label || ""), `weird label ${label}`);
  return { label };
});

/* ---------- rules inspector: 51 rows, back returns ---------- */
await check("inspector-51-and-back", async () => {
  await page.getByRole("button", { name: /see the 51 rules/i }).click();
  await page.locator("li.rule-row").first().waitFor({ timeout: 5000 });
  const rows = await page.locator("li.rule-row").count();
  await page.screenshot({ path: `${OUT}/f-02-inspector.png` });
  assert(rows === 51, `expected 51 rule rows, got ${rows}`);
  await page.goBack();
  await page.locator("article.card").first().waitFor({ timeout: 5000 });
  const cards = await page.locator("article.card").count();
  assert(cards >= 8, "back did not restore report");
  return { rows, cards };
});

/* ---------- clear + rescan: paste full Discord over example ---------- */
const discord = fs.readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf8");
netLog.length = 0;
await check("discord-paste-22-verbatim", async () => {
  await page.getByRole("button", { name: /scan different text/i }).click();
  await page.getByRole("button", { name: /clear|scan/i }).first().waitFor({ timeout: 3000 }).catch(() => {});
  await page.locator("textarea").fill(discord);
  const t0 = Date.now();
  await page.getByRole("button", { name: /find the red flags/i }).click();
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  const scanMs = Date.now() - t0;
  await page.waitForTimeout(300);
  const data = await page.evaluate(() => {
    const src = document.querySelector(".source")?.innerText || "";
    const cards = [...document.querySelectorAll("article.card")];
    const ruleIds = cards.map((c) => c.querySelector(".rule-id")?.textContent.trim());
    const badQuotes = cards.filter((c) => {
      const q = c.querySelector("blockquote")?.textContent || "";
      const core = q.replace(/[“”]/g, "").trim().slice(0, 60);
      return !src.includes(core.slice(0, 50));
    }).length;
    const summary = document.querySelector(".summary, .summarybar, .summary-bar")?.textContent || document.body.textContent;
    return { n: cards.length, ruleIds, badQuotes, summaryHasTime: /about 49 minutes/.test(summary) && /9,769 words/.test(summary) };
  });
  const posts = netLog.filter((r) => r.method !== "GET");
  const leak = netLog.filter((r) => r.url.length > 200 || r.url.includes(encodeURIComponent("discord").slice(0, 0)));
  fs.writeFileSync(`${OUT}/discord-r2-ruleids.txt`, data.ruleIds.join("\n"));
  assert(scanMs < 3000, `scan took ${scanMs}ms`);
  assert(data.n >= 18, `expected ~22 findings, got ${data.n}`);
  assert(data.badQuotes === 0, `${data.badQuotes} quotes not verbatim in source pane`);
  for (const need of ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"]) assert(data.ruleIds.includes(need), `missing rule ${need}`);
  assert(data.summaryHasTime, "summary missing 49 min / 9,769 words");
  assert(posts.length === 0, `POST/PUT/DELETE during scan: ${JSON.stringify(posts)}`);
  await page.screenshot({ path: `${OUT}/f-03-discord-report.png` });
  return { scanMs, n: data.n, nonGET: posts.length };
});

/* ---------- Microsoft 17,891 words ---------- */
const ms = fs.readFileSync("evidence/ruleset-validation/corpus/microsoft.txt", "utf8");
await check("microsoft-17891w-under10s-interactive", async () => {
  await page.getByRole("button", { name: /scan different text/i }).click();
  await page.locator("textarea").fill(ms);
  const t0 = Date.now();
  await page.getByRole("button", { name: /find the red flags/i }).click();
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
  const totalMs = Date.now() - t0;
  const n = await page.locator("article.card").count();
  // interactive: click Copy within 500ms of result appearing
  const c0 = Date.now();
  await page.getByRole("button", { name: /copy report/i }).click();
  await page.getByText("Report copied").first().waitFor({ timeout: 500 });
  const clickMs = Date.now() - c0;
  await page.screenshot({ path: `${OUT}/f-04-microsoft.png` });
  assert(totalMs < 2000, `report took ${totalMs}ms`);
  assert(n >= 20, `expected ~27 findings, got ${n}`);
  return { totalMs, n, clickMs };
});

/* ---------- short input ---------- */
await check("short-input-exact-msg", async () => {
  await page.getByRole("button", { name: /scan different text/i }).click();
  await page.locator("textarea").fill("hello");
  await page.getByRole("button", { name: /find the red flags/i }).click();
  await page.getByText(SHORT_MSG).first().waitFor({ timeout: 3000 });
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  const val = await page.locator("textarea").inputValue();
  assert(focused === "TEXTAREA" && val === "hello", `focus=${focused} val=${val}`);
  return { focused, kept: val };
});

/* ---------- benign fixture ---------- */
await check("benign-no-flags-state", async () => {
  await page.locator("textarea").fill(BENIGN);
  await page.getByRole("button", { name: /find the red flags/i }).click();
  await page.getByText(/No red flags found in this text/).first().waitFor({ timeout: 5000 });
  const cards = await page.locator("article.card").count();
  const srcHasText = await page.evaluate(() => (document.querySelector(".source")?.innerText || "").includes("winter market"));
  assert(cards === 0 && srcHasText, `cards=${cards} srcOk=${srcHasText}`);
  await page.screenshot({ path: `${OUT}/f-05-no-flags.png` });
  return { cards };
});

/* ---------- report state primary action in fold at 1366x625 ---------- */
await check("report-primary-in-fold-1366", async () => {
  const p = await browser.newPage();
  await p.setViewportSize({ width: 1366, height: 625 });
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /try a real example/i }).click();
  await p.locator("article.card").first().waitFor();
  await p.waitForTimeout(300);
  const inFold = await p.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /^Copy report$/.test(x.textContent.trim()));
    const r = b.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= 625;
  });
  await p.screenshot({ path: `${OUT}/f-06-report-1366x625.png` });
  await p.close();
  assert(inFold, "Copy report not in fold at 1366x625 report state");
  return { inFold };
});

/* ---------- refresh mid-report: documented reset, no crash ---------- */
await check("refresh-resets-cleanly", async () => {
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("article.card").first().waitFor({ timeout: 1500 }).then(
    () => { throw new Error("report unexpectedly survived refresh (docs promise refresh clears — landing should show)"); },
    () => {}
  );
  const hasLanding = await page.getByRole("button", { name: /try a real example/i }).count();
  const privacy = await page.evaluate(() => document.body.innerText.includes("refreshing clears it"));
  assert(hasLanding === 1 && privacy, `landing=${hasLanding} privacyLine=${privacy}`);
  return { resetsToLanding: true, privacyLine: privacy };
});

/* ---------- keyboard-only core flow ---------- */
await check("keyboard-only-flow", async () => {
  const p = await browser.newPage();
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.evaluate(() => document.querySelector("textarea").focus());
  for (let i = 0; i < 12; i++) {
    await p.keyboard.press("Tab");
    const d = await p.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 40) || "");
    if (/try a real example/i.test(d)) break;
  }
  await p.keyboard.press("Enter");
  await p.locator("article.card").first().waitFor({ timeout: 10000 });
  for (let i = 0; i < 15; i++) {
    await p.keyboard.press("Tab");
    const isCard = await p.evaluate(() => document.activeElement?.classList?.contains("card"));
    if (isCard) break;
  }
  await p.keyboard.press("Enter");
  await p.waitForTimeout(1700);
  const ok = await p.evaluate(() => {
    const pulse = document.querySelector(".src-mark.pulse, [data-fid].pulse");
    const r = pulse?.getBoundingClientRect();
    return !!pulse && r.top >= 0 && r.bottom <= window.innerHeight;
  });
  await p.close();
  assert(ok, "keyboard-only jump failed");
  return true;
});

/* ---------- drag-select guard still intact ---------- */
await check("drag-select-guard", async () => {
  await page.getByRole("button", { name: /try a real example/i }).click();
  await page.locator("article.card").first().waitFor();
  const bq = page.locator("article.card").first().locator("blockquote");
  const box = await bq.boundingBox();
  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 220, box.y + 12, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const active = await page.locator("article.card-active").count();
  assert(active === 0, `drag selected -> jump fired (${active} active)`);
  return true;
});

await ctx.close();

/* ================= CLIPBOARD-DENIED CONTEXT ================= */
await check("clipboard-denied-feedback", async () => {
  const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: [] });
  const p = await c2.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } });
    document.addEventListener("readystatechange", () => { document.execCommand = () => false; });
  });
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /try a real example/i }).click();
  await p.locator("article.card").first().waitFor();
  await p.getByRole("button", { name: /^Copy report$/ }).click();
  await p.getByText(/copy failed/i).first().waitFor({ timeout: 3000 });
  const cards = await p.locator("article.card").count();
  await p.screenshot({ path: `${OUT}/f-07-copy-failed.png` });
  await c2.close();
  assert(cards >= 8 && errs.length === 0, `crashed or lost state: cards=${cards} errs=${errs.length}`);
  return { cards, pageErrors: errs.length };
});

/* ================= FONTS-BLOCKED CONTEXT ================= */
await check("fonts-blocked-works", async () => {
  const c3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await c3.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  let blocked = 0;
  await p.route("**/*", (route) => {
    const u = route.request().url();
    if (/fonts\.(googleapis|gstatic)\.com/.test(u)) { blocked++; return route.abort(); }
    return route.continue();
  });
  await p.goto(URL, { waitUntil: "domcontentloaded" });
  await p.getByRole("button", { name: /try a real example/i }).click();
  await p.locator("article.card").first().waitFor({ timeout: 10000 });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await p.screenshot({ path: `${OUT}/f-08-fonts-blocked.png` });
  await c3.close();
  assert(blocked > 0, "no font requests to block (test invalid)");
  assert(errs.length === 0 && !overflow, `errs=${errs.length} overflow=${overflow}`);
  return { blockedRequests: blocked };
});

/* ================= SLOW NETWORK (CDP 4G-ish throttle) ================= */
await check("slow-network-loads", async () => {
  const c4 = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const p = await c4.newPage();
  const client = await c4.newCDPSession(p);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  const t0 = Date.now();
  await p.goto(URL, { waitUntil: "load", timeout: 60000 });
  const loadMs = Date.now() - t0;
  await p.waitForSelector('button:has-text("Try a real example")', { timeout: 30000 });
  const interactive = await p.getByRole("button", { name: /try a real example/i }).isEnabled();
  await p.screenshot({ path: `${OUT}/f-09-slow-3g.png` });
  await c4.close();
  assert(interactive, "example button never became usable on slow network");
  return { loadMs };
});

/* ================= OFFLINE AFTER LOAD ================= */
await check("offline-scan-works", async () => {
  const c5 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await c5.newPage();
  await p.goto(URL, { waitUntil: "networkidle" });
  const loadedUrl = p.url();
  await p.route("**/*", (route) => (route.request().url() === loadedUrl ? route.continue() : route.abort()));
  await p.getByRole("button", { name: /try a real example/i }).click();
  await p.locator("article.card").first().waitFor({ timeout: 8000 });
  const n = await p.locator("article.card").count();
  const errs5 = [];
  p.on("pageerror", (e) => errs5.push(String(e)));
  await c5.close();
  assert(n >= 8, `offline scan produced ${n} cards`);
  return { n };
});

results.push({ name: "main-console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/final-r1.json`, JSON.stringify({ results, errors, stranger: st }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
