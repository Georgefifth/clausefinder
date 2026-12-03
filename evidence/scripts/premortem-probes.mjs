// Stage 5 pre-mortem probes: (a) clipboard denied -> "Copy failed" state, no crash;
// (b) Google Fonts CDN blocked -> app still functional. Run from project root.
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/final-fixtures";
fs.mkdirSync(OUT, { recursive: true });
const results = [];

// (a) clipboard permission denied
{
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: [] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.click("text=Try a real example");
  await page.waitForSelector("article.card");
  // Stub BOTH copy paths: async clipboard rejects AND execCommand returns false,
  // simulating a fully hardened browser. The app should show "Copy failed" and keep working.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
    document.execCommand = () => false;
  });
  await page.click("text=Copy report");
  await page.waitForTimeout(500);
  const state = await page.evaluate(() => ({
    btnLabel: document.querySelector(".btn-primary")?.textContent.replace(/\s+/g, " ").trim(),
    feedback: document.querySelector(".btn-primary ~ *, .copy-feedback, [class*=feedback]")?.textContent?.trim(),
    bodyText: document.body.textContent.includes("Copy failed"),
    cardsStillRendered: document.querySelectorAll("article.card").length,
  }));
  const pass = state.bodyText && state.cardsStillRendered === 11 && errors.length === 0;
  results.push({ probe: "clipboard-denied", pass, state, pageErrors: errors });
  console.log(`${pass ? "PASS" : "FAIL"} clipboard-denied: feedback=${state.bodyText}, cards=${state.cardsStillRendered}, errors=${errors.length}`);
  await browser.close();
}

// (b) fonts blocked
{
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.route("**/fonts.googleapis.com/**", (route) => route.abort());
  await page.route("**/fonts.gstatic.com/**", (route) => route.abort());
  await page.goto(URL, { waitUntil: "load" });
  await page.click("text=Try a real example");
  await page.waitForSelector("article.card");
  const state = await page.evaluate(() => {
    const h1 = getComputedStyle(document.querySelector("h1") || document.body);
    return {
      cards: document.querySelectorAll("article.card").length,
      fontFamily: h1.fontFamily.slice(0, 80),
      bodyOverflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  const pass = state.cards === 11 && errors.length === 0 && !state.bodyOverflow;
  results.push({ probe: "fonts-cdn-blocked", pass, state, pageErrors: errors });
  console.log(`${pass ? "PASS" : "FAIL"} fonts-cdn-blocked: cards=${state.cards}, font=${state.fontFamily}, overflow=${state.bodyOverflow}, errors=${errors.length}`);
  await browser.close();
}

fs.writeFileSync(`${OUT}/premortem-probes.json`, JSON.stringify(results, null, 2));
process.exit(results.every((r) => r.pass) ? 0 : 1);
