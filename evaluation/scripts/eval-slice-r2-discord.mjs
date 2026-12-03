// Round-2 representative case (product use): paste the FULL real Discord ToS over the
// loaded example on the live build; verify required rules, verbatim quotes, locale-formatted
// word count, card-body jump to TRM-1, copy-report note. Live URL only.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/slice-r2";
fs.mkdirSync(OUT, { recursive: true });
const corpus = fs.readFileSync("evidence/ruleset-validation/corpus/discord.txt", "utf8");
const words = corpus.trim().split(/\s+/).length;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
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
    await page.screenshot({ path: `${OUT}/FAIL-${name}.png` }).catch(() => {});
  }
};
const norm = (s) => s.replace(/[\u201c\u201d"]/g, "").replace(/\s+/g, " ").trim();

await page.goto(URL, { waitUntil: "networkidle" });

// load example first, then overwrite with the full ToS (tests "recomputed from their text alone")
await page.getByRole("button", { name: "Try a real example" }).click();
await page.locator(".card").first().waitFor();
const exampleCards = await page.locator(".card").count();

let scanMs = 0;
await check("C04-paste-full-discord-tos", async () => {
  await page.getByRole("button", { name: /Scan different text/ }).click();
  await page.locator("#tos-input").fill(corpus);
  const s = Date.now();
  await page.getByRole("button", { name: "Find the red flags" }).click();
  await page.locator(".card").first().waitFor({ timeout: 10000 });
  scanMs = Date.now() - s;
  if (scanMs > 10000) throw new Error("scan > 10s: " + scanMs);
});
await page.screenshot({ path: `${OUT}/r2-c04-discord-report.png` });
info.exampleCardsBefore = exampleCards;
info.scanMs = scanMs;

await check("C04-required-rules-present", async () => {
  const ids = await page.locator(".card .rule-id").allInnerTexts();
  fs.writeFileSync(`${OUT}/r2-c04-rule-ids.txt`, ids.join("\n"));
  info.discordFindings = ids.length;
  for (const need of ["ARB-1", "ARB-4", "CAW-1", "IND-1", "TRM-1"])
    if (!ids.includes(need)) throw new Error("missing " + need + " in " + ids.join(","));
});

await check("C04-all-quotes-verbatim-vs-corpus-file", async () => {
  const src = norm(corpus);
  const n = await page.locator(".card").count();
  const quotes = [];
  for (let i = 0; i < n; i++) quotes.push(norm(await page.locator(".card blockquote").nth(i).innerText()));
  for (const q of quotes) if (!src.includes(q)) throw new Error("NOT verbatim: " + q.slice(0, 80));
  info.quotesChecked = n;
});

await check("FIX6-word-count-locale-formatted", async () => {
  const saved = await page.locator(".saved").innerText();
  info.savedLineDiscord = saved;
  const expected = words.toLocaleString("en-US");
  if (expected.includes(",") && !saved.includes(expected))
    throw new Error(`expected "${expected}" in: ${saved}`);
  const m = saved.match(/\(([\d,]+) words\)/);
  if (!m) throw new Error("no word count: " + saved);
  if (Number(m[1].replace(/,/g, "")) !== words) throw new Error(`word count ${m[1]} != corpus ${words}`);
});

await check("C04-card-body-click-jumps-to-TRM1", async () => {
  const trm = page.locator(".card", { hasText: "TRM-1" }).first();
  await trm.scrollIntoViewIfNeeded();
  await trm.locator("blockquote").click(); // body click — the fixed path
  await page.locator(".card-active").first().waitFor({ timeout: 2000 });
  await page.locator(".pulse").first().waitFor({ timeout: 2000 });
  const box = await page.locator(".pulse").first().boundingBox();
  const txt = await page.locator(".pulse").first().innerText();
  info.trmPulse = { y: box && Math.round(box.y), text: txt.slice(0, 90) };
  if (!box || box.y < 0 || box.y > 900) throw new Error("pulse offscreen");
  if (!/terminate/i.test(txt)) throw new Error("pulsed text not the TRM sentence: " + txt.slice(0, 80));
});
await page.screenshot({ path: `${OUT}/r2-c04-trm1-highlight.png` });

await check("C05-copy-discord-report-note", async () => {
  await page.getByRole("button", { name: /Copy report/ }).click();
  await page.getByRole("button", { name: /Report copied/ }).waitFor({ timeout: 3000 });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  fs.writeFileSync(`${OUT}/r2-c05-clipboard-discord.txt`, clip);
  const note = "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.";
  if (!clip.includes(note)) throw new Error("note missing");
  for (const need of ["ARB-1", "TRM-1"]) if (!clip.includes(need)) throw new Error("clip missing " + need);
  info.clipDiscordLen = clip.length;
});

results.push({ name: "console-clean", ok: errors.length === 0, error: errors[0] });
fs.writeFileSync(`${OUT}/discord-r2-results.json`, JSON.stringify({ results, info, errors }, null, 2));
console.table(results.map(({ name, ok, ms }) => ({ name, ok, ms })));
console.log("INFO", JSON.stringify(info, null, 1));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
