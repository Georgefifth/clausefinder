// sprint-01 r2: c3 discriminator — is the Space-induced scroll the suppressed default
// (huge immediate page jump) or the jump's own smooth scrollIntoView animation?
import { chromium } from "../../scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const URL = JSON.parse(fs.readFileSync("project/config.json", "utf8")).live_url;
const OUT = "evidence/eval/sprint-01-r2";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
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

const traj = (ms) =>
  page.evaluate(
    (ms) =>
      new Promise((res) => {
        const ys = [];
        const t0 = performance.now();
        const f = () => {
          ys.push({ t: Math.round(performance.now() - t0), y: Math.round(window.scrollY) });
          if (performance.now() - t0 < ms) requestAnimationFrame(f);
          else res(ys);
        };
        requestAnimationFrame(f);
      }),
    ms
  );

async function loadExample() {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /try a real example/i }).click();
  await page.locator("article.card").first().waitFor({ timeout: 10000 });
}

const out = {};

/* CONTROL A: unsuppressed Space — focus body (nothing that handles Space), press Space. */
await loadExample();
await page.evaluate(() => document.activeElement?.blur());
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
const ctl = await traj(300).then((t) => t); // baseline frames, no key
await page.evaluate(() => document.activeElement?.blur());
const y0 = await page.evaluate(() => Math.round(window.scrollY));
await page.keyboard.press("Space");
const ctlTraj = await traj(300);
out.control_bodySpace = { y0, traj: ctlTraj };
out.control_idle = ctl;

/* TEST: focus a far card, press Space, sample trajectory. */
await loadExample();
await page.evaluate(() => window.scrollTo(0, 32));
await page.waitForTimeout(300);
await page.evaluate(() => {
  window.__siv = 0;
  document.querySelectorAll("article.card")[5].focus();
});
const t0y = await page.evaluate(() => Math.round(window.scrollY));
await page.keyboard.press("Space");
const testTraj = await traj(800);
await page.waitForTimeout(1000);
const st = await page.evaluate(() => {
  const p = document.querySelector(".src-mark.pulse, [data-fid].pulse");
  const r = p?.getBoundingClientRect();
  return {
    siCalls: window.__siv,
    active: [...document.querySelectorAll("article.card")].filter((c) => c.classList.contains("card-active")).length,
    pulse: p ? { fid: p.getAttribute("data-fid"), top: Math.round(r.top), inViewport: r.top >= 0 && r.bottom <= window.innerHeight, text: p.textContent.slice(0, 120) } : null,
  };
});
out.test_cardSpace = { t0y, traj: testTraj, ...st };

fs.writeFileSync(`${OUT}/space-discriminator.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 2200));
console.log("errors", errors);
await browser.close();
