// Evaluator round-1 representative case: full Discord ToS pasted over the example
// (check 4), re-scan replaces findings (check 6), plus edge cases 1-4.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r1";
fs.mkdirSync(OUT, { recursive: true });
const discord = fs.readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf8");
const ms = fs.readFileSync("evidence/ruleset-validation/corpus/microsoft.txt", "utf8");
const benign = `Welcome to the winter market. Every Saturday the bakers arrive at seven with warm bread and cinnamon rolls.
Children skate on the pond until the lamps come on. The library stays open late, and the reading room is quiet.
Bring a book, bring a friend, and take home something warm for supper. The market closes at dusk.`;
const prose = `The old lighthouse stood at the edge of the cliff, and every evening the keeper climbed the ninety steps to light the lamp. Sailors counted on its beam to guide them past the rocks. In autumn the gulls gathered in such numbers that the whole tower seemed to tremble with their calling. One winter night the lamp went dark, and the keeper's daughter, who had learned his routines by heart, climbed the steps herself and kept the light burning until dawn.`;
console.log("benign fixture chars:", benign.length);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const results = [];
const check = async (name, fn) => {
  const s = Date.now();
  try { await fn(); results.push({ name, ok: true, ms: Date.now() - s }); }
  catch (e) { results.push({ name, ok: false, ms: Date.now() - s, error: String(e).slice(0, 400) }); await page.screenshot({ path: `${OUT}/FAIL-${name}.png` }).catch(() => {}); }
};
const norm = (s) => s.replace(/[\u201c\u201d"]/g, "").replace(/\s+/g, " ").trim();
const cardIds = () => page.evaluate(() => [...document.querySelectorAll(".card-rule .rule-id")].map((e) => e.textContent));

await page.goto(URL, { waitUntil: "networkidle" });

// ---- load example, then paste real Discord ToS OVER it (contract wording) ----
await check("c04-example-loaded-then-own-paste", async () => {
  await page.getByRole("button", { name: "Try a real example" }).click();
  await page.locator(".card").first().waitFor();
  const exampleCards = await page.locator(".card").count();
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.locator("#tos-input").waitFor();
  const kept = await page.locator("#tos-input").inputValue();
  results.push({ name: "INFO-example-kept-on-edit-back", ok: true, exampleCards, keptLen: kept.length });
  const t0 = Date.now();
  await page.locator("#tos-input").fill(discord);
  const fillMs = Date.now() - t0;
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  const scanMs = Date.now() - t0 - fillMs;
  results.push({ name: "INFO-discord-scan-timing", ok: true, fillMs, scanMs });
  if (scanMs > 10000) throw new Error("scan > 10s");
});
await page.screenshot({ path: `${OUT}/c04-discord-report.png` });

await check("c04-discord-expected-rules", async () => {
  const ids = await cardIds();
  const uniq = [...new Set(ids)];
  fs.writeFileSync(`${OUT}/c04-discord-rule-ids.txt`, ids.join("\n"));
  const need = ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"];
  const missing = need.filter((r) => !uniq.includes(r));
  results.push({ name: "INFO-discord-findings", ok: true, total: ids.length, uniq });
  if (missing.length) throw new Error("missing rules: " + missing.join(","));
});

await check("c04-all-discord-quotes-verbatim", async () => {
  const source = norm(await page.locator(".source").innerText());
  const srcNorm = norm(discord);
  const n = await page.locator(".card").count();
  const bad = [];
  for (let i = 0; i < n; i++) {
    const q = norm(await page.locator(".card blockquote").nth(i).innerText());
    if (!srcNorm.includes(q) || !source.includes(q)) bad.push(q.slice(0, 70));
  }
  if (bad.length) throw new Error(JSON.stringify(bad).slice(0, 400));
});

await check("c04-trm1-click-highlights", async () => {
  const card = page.locator(".card", { has: page.locator(".rule-id:text-is('TRM-1')") }).first();
  await card.locator("button.jump-btn").click();
  await page.waitForTimeout(1300);
  const box = await page.locator(".pulse").first().boundingBox();
  if (!box || box.y < 0 || box.y > 900) throw new Error("TRM-1 highlight not visible: " + JSON.stringify(box));
});
await page.screenshot({ path: `${OUT}/c04-trm1-highlight.png` });

await check("c09-discord-summary-math", async () => {
  const saved = await page.locator(".saved").innerText();
  const m = saved.match(/about (\d+) minutes?[\s\S]*?([\d,]+) words/i);
  if (!m) throw new Error(saved);
  const words = Number(m[2].replace(/,/g, ""));
  if (words !== 9769) throw new Error("word count " + words + " != 9769 (discord corpus)");
  if (Number(m[1]) !== Math.round(9769 / 200)) throw new Error("minutes wrong: " + saved);
  results.push({ name: "INFO-discord-summary", ok: true, saved });
});

await check("c05-copy-after-discord", async () => {
  await page.getByRole("button", { name: /Copy report/ }).click();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/c04-clipboard-discord.txt`, clip);
  const note = "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";
  if (!clip.includes(note) || !/suspend or terminate/i.test(clip) || !/arbitration/i.test(clip)) throw new Error("clipboard incomplete");
});

// ---- check 6: clear + new doc replaces all findings ----
await check("c06-clear-then-new-doc", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.locator("#tos-input").fill("");
  await page.locator("#tos-input").fill(benign);
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.locator(".empty-title").waitFor({ timeout: 5000 });
  const cards = await page.locator(".card").count();
  if (cards > 0) throw new Error("old findings persisted: " + cards);
  const emptyTxt = await page.locator(".empty").innerText();
  if (!/No red flags found in this text\./.test(emptyTxt)) throw new Error(emptyTxt);
  const src = norm(await page.locator(".source").innerText());
  if (!src.includes(norm(benign))) throw new Error("benign text not shown in source pane");
  results.push({ name: "INFO-empty-state-text", ok: true, emptyTxt });
});
await page.screenshot({ path: `${OUT}/e2-no-flags-state.png` });

// ---- edge 2 copy still works in empty state ----
await check("e2-copy-empty-state", async () => {
  await page.getByRole("button", { name: /Copy report/ }).click();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  if (!clip.includes("No red flags found in this text.") || !clip.includes("Not legal advice.")) throw new Error(clip.slice(0, 200));
  fs.writeFileSync(`${OUT}/e2-clipboard-empty.txt`, clip);
});

// ---- edge 3: ordinary prose, no fabricated findings ----
await check("e3-ordinary-prose-no-fabrication", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.locator("#tos-input").fill(prose + " " + prose);
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.waitForTimeout(600);
  const ids = await cardIds();
  const srcNorm = norm(prose + " " + prose);
  if (ids.length > 0) {
    const n = await page.locator(".card").count();
    const bad = [];
    for (let i = 0; i < n; i++) {
      const q = norm(await page.locator(".card blockquote").nth(i).innerText());
      if (!srcNorm.includes(q)) bad.push(q.slice(0, 70));
    }
    if (bad.length) throw new Error("fabricated: " + JSON.stringify(bad));
    results.push({ name: "INFO-prose-findings-all-verbatim", ok: true, ids });
  } else {
    results.push({ name: "INFO-prose-no-findings", ok: true });
  }
});

// ---- edge 1: short input thresholds 0 / 199 / 201 ----
await check("e1-short-input-0-199-201", async () => {
  const back = async () => { await page.getByRole("button", { name: /Scan different text/ }).click().catch(() => {}); await page.locator("#tos-input").waitFor(); };
  await back();
  await page.locator("#tos-input").fill("");
  await page.getByRole("button", { name: "Find the red flags" }).click();
  const msg = await page.locator(".input-error").innerText();
  if (msg !== "Paste the terms of service you want to check — at least a few sentences.") throw new Error("msg: " + msg);
  const focused = await page.evaluate(() => document.activeElement?.id);
  if (focused !== "tos-input") throw new Error("focus not in field: " + focused);
  await page.screenshot({ path: `${OUT}/e1-short-error.png` });
  const s199 = "a".repeat(199);
  await page.locator("#tos-input").fill(s199);
  await page.getByRole("button", { name: "Find the red flags" }).click();
  const stillErr = await page.locator(".input-error").isVisible();
  const kept = await page.locator("#tos-input").inputValue();
  if (!stillErr) throw new Error("199 chars accepted");
  if (kept !== s199) throw new Error("typed text lost");
  await page.locator("#tos-input").fill("x".repeat(201));
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.locator(".card, .empty").first().waitFor({ timeout: 5000 });
});

// ---- edge 4: very large paste, responsive ----
await check("e4-microsoft-large-paste", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  const ta = page.locator("#tos-input");
  const t0 = Date.now();
  await ta.fill(ms);
  await page.getByRole("button", { name: "Find the red flags" }).click();
  // measure interactivity: immediately click the rules link during/after scan, expect response < 500ms
  const clickStart = Date.now();
  let responded = false;
  try {
    await page.getByRole("button", { name: /See the 51 rules/ }).click({ timeout: 1500 });
    await page.locator(".rule-row").first().waitFor({ timeout: 1500 });
    responded = Date.now() - clickStart < 500;
    await page.getByRole("button", { name: /Back/ }).click();
  } catch (e) { /* handled below */ }
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  const totalMs = Date.now() - t0;
  const ids = await cardIds();
  results.push({ name: "INFO-msft", ok: true, totalMs, findings: ids.length, responded, respondMs: Date.now() - clickStart });
  if (totalMs > 10000) throw new Error("large scan took " + totalMs);
  if (!responded) throw new Error("control unresponsive during large paste scan (>500ms or threw)");
});
await page.screenshot({ path: `${OUT}/e4-microsoft-17891w.png` });

results.push({ name: "repro-console-clean", ok: errors.length === 0, errors });
fs.writeFileSync(`${OUT}/discord-results.json`, JSON.stringify({ results, errors }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
