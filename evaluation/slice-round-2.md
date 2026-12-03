# Evaluation: clausefinder-slice round 2

- contract: slice
- round: 2
- verdict: PASS
- scores: function=4 clarity=5 design=4 originality=4 craft=4 truth=5
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: vultr/glm-5.3 (per STATE.md)
- evaluator_model: vultr/qwen3.8-flash-next (vision used for screenshot review)

Focused round-2 evaluation of the fixed build on the live URL `https://devwoc.vercel.app` (HTTP 200), headless Chromium via Playwright. Scripts: `evaluation/scripts/eval-slice-r2-{desktop,discord,mobile,visual,keyboard,select,retry-title,retry-mtap,e2,e4}.mjs`; evidence in `evidence/eval/slice-r2/`. All six round-1 P2/P3 findings were re-tested and are **fixed**; two new P3 findings are filed below.

## Defects first

1. **P3 (new) — Selecting text inside a finding card triggers the jump.** Fix-1 made the whole card a click target, so a drag-select (e.g. to copy a quoted sentence) ends with a click on the card and the page unexpectedly scrolls to the source pane. Steps: load example → press mouse inside a card's quote → drag across words → release → `.card-active` goes 0→1 and the view scrolls away mid-selection. Expected: a drag with a non-empty selection should not fire the jump. Recovery is trivial (scroll back), so rough-edge only. Evidence: `edge-select.json` (`activeBefore:0, activeAfterSelect:1` with selection text captured), `edge-text-select.png`.
2. **P3 (new) — The clickable card itself has no keyboard affordance.** The card is an `<article onClick>` (`src/components/FindingCard.tsx:53-56`) with no `tabIndex`/`role`/`onKeyDown`: programmatic focus does not land and Enter on it does nothing (`keyboard-r2.json`: `activeAfterEnterOnCard: 0`). The per-card **See it in the text** button IS in tab order for every card (`jumpBtnInTabOrder: true`) and is a native button, so the flow stays keyboard-usable — but the mouse affordance (cursor:pointer on the whole card) has no keyboard equivalent on the card. Correction noted for honesty: my desktop script's `FIX1-card-keyboard-enter-jumps` reported ok — that was a false positive (`.card-active` was already 1 from the previous check's click); the dedicated keyboard probe shows the true result. Evidence: `keyboard-r2.json`, `src/components/FindingCard.tsx`.
3. Not tested this round: clipboard-write failure path; screen-reader announcements; click-during-scan response (re-measurement became impossible — the scan now completes in ~100 ms, so no click can land mid-scan; r1 measured 99 ms response, see Measurements).

### Round-1 findings — all six re-tested on the live build, all fixed

| r1 # | Finding | Retest result |
|---|---|---|
| 1 (P2) | Card body click/tap did nothing | **Fixed.** Desktop: clicking the quote, the rule title, the severity chip and the meaning text all activate the jump (`.card-active` 0→1, `.pulse` lands in viewport, `desktop-r2-results.json`, `retry-title-click.json` 3/3). Mobile tap on the quote: scrolls and the highlight arrives in-viewport in ~958 ms (`retry-m-tap.json`, `retry-m-tap-terminate.png`). See new defects 1–2 for the edges this fix introduced. |
| 2 (P2) | Mobile 390px summary bar undesigned | **Fixed.** Copy report 308×44 full-width at the top, Scan different text 308×44 below it, single-line labels (h=44, was 74/3-line), both ≥44px, zero sub-44px targets, no horizontal scroll. `mobile-r2-results.json` (`FIX2`), `r2-m01-report-top.png`. |
| 3 (P2) | README stale 135/2.2%, audit fails | **Fixed.** README.md:22 now reads 132 flags / 2.3% FP; `project/claims.md` rows exist (lines 12–13); `python3 scripts/audit_claims.py` exits 0 ("CLAIMS AUDIT OK"). |
| 4 (P3) | Browser Back from inspector left the app | **Fixed.** Back from inspector opened from report → report restored with all 11 cards, URL still the app; Back from inspector opened from landing → landing (`desktop-r2-results.json` `FIX4_afterBack`, `FIX4_landingBack`); in-app Back also works. |
| 5 (P3) | "Not legal advice." below fold at 1366x625 | **Fixed.** It is now in the summary bar: report in-fold `top=39`, inspector `top=68`, landing `top=580` at 1366x625 (`visual-r2-metrics.json`); on mobile at y=175 in the summary bar (`mobile-r2-results.json` `mLegal`), visible in `r2-m01-report-top.png`. |
| 6 (P3) | Word counts not locale-formatted | **Fixed.** Example: "Reading time saved: about 4 minutes (898 words)"; Discord: "about 49 minutes (9,769 words)" — comma present, number equals corpus count, ÷200 arithmetic re-verified. `discord-r2-results.json` `FIX6`, `desktop-r2-results.json`. |

## Contract checks (re-verified or spot-checked this round)

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Example → ranked report <10 s, verbatim sentences | **PASS** — report in 92 ms; all 11 quotes verbatim in displayed source | `r2-c01-report.png`, `desktop-r2-results.json` |
| 2 | Five elements per finding | **PASS** — all 11 cards | `desktop-r2-results.json` |
| 3 | Click a finding → source scrolls, highlight | **PASS** — now also via card body (r1 required the small button) | `r2-fix1-bodyclick.png` |
| 4 | Full Discord ToS paste → ARB-1, ARB-4, CAW-1, IND-1, TRM-1 | **PASS** — 22 findings in 65 ms, all 5 rules present, all 22 quotes verbatim vs `corpus/discord.txt` | `r2-c04-discord-report.png`, `r2-c04-rule-ids.txt`, `discord-r2-results.json` |
| 5 | Copy report → exact source note + "Report copied" | **PASS** — note byte-exact in example, Discord and mobile clipboard captures | `r2-c05-clipboard-example.txt`, `r2-c05-clipboard-discord.txt` |
| 6 | Clear + rescan wipes old findings | **PASS** (via scan-different path in desktop + discord runs) | `desktop-r2-results.json` |
| 7 | Text never leaves the tab | **PASS** — 6 GET requests total (app + fonts), zero POSTs, zero suspicious requests during scan/copy/paste | `desktop-r2-results.json` |
| 8 | Rules inspector lists all 51 rules | **PASS** — 51 rows | `r2-v-1366-inspector.png` |
| 9 | Summary: counts + words÷200 + word count | **PASS** — 898→4 min, 9,769→49 min, locale-formatted | `desktop-r2-results.json`, `discord-r2-results.json` |
| 10 | 390x760 tap → scroll + highlight, no h-scroll, ≥44px | **PASS** — body tap now works; arrival ~958 ms; scrollWidth 390; no sub-44px targets | `retry-m-tap.json`, `retry-m-tap-terminate.png`, `mobile-r2-results.json` |
| 11 | "Not legal advice" visible in all states + in copied report | **PASS** — and now in the fold (r1 P3 fixed) | `visual-r2-metrics.json` |
| 12 | Landing at 1366x625: heading+textarea+both buttons in fold | **PASS** — probe: 4/4 controls in fold at 1440/1366/390 | `latest.json`, `r2-v-1366-landing.png` |
| E1 | <200 chars → exact message, focus kept, text kept | **PASS** — "hello" rejected, focus on `#tos-input`, value preserved | `desktop-r2-results.json` |
| E2 | Winter-market fixture (317 chars) → no-flags state | **PASS** — exact message, source pane keeps text | `r2-e2-no-flags.png`, `e2-offline-r2.json` |
| E3 | Ordinary prose → no fabricated findings | **PASS (r1)** — not re-run this round; E2/E4 re-runs show no invented quotes | r1 `discord-results.json` |
| E4 | 17,891-word Microsoft ToS <10 s, interactive | **PASS** — report in 100 ms total, 27 findings; click-during-scan no longer re-measurable (scan <100 ms); r1 measured 99 ms response | `r2-e4-microsoft.png`, `e4-r2.json` |

## Stranger test (round 2)

Live URL, only pitch + URL in hand.
- **Desktop 1440x900** (timeline `desktop-r2-results.json`): 0.8s loaded → at 5s: "a tool that finds the risky sentences in terms of service you paste in" — correct. 0.9s clicked Try a real example → report +92 ms. Read two cards, no unknown words. **Clicked the quote on the arbitration card — it jumped and highlighted immediately. r1's only hesitation is gone.** Copied report ("Report copied"), opened the 51-rules inspector, pressed browser Back → landed back on the report. Total < 1 min. **Hesitations: 0. Wrong clicks: 0.**
- **Mobile 390x760** (`r2-m00-landing.png`, `r2-m01-report-top.png`, `retry-m-tap-*.png`): both buttons full-width on landing; tap example → report 95 ms; tap a card's quote → page smooth-scrolls ~1 s and the sentence arrives highlighted in-viewport; summary bar with full-width Copy report on top. **Hesitations: 0.**
- Correct product description afterwards; task well under 2 min on both viewports. **stranger_test: PASS** (improved from r1: 1 hesitation → 0).

## Product use (representative case, live build)

Independently re-run: example loaded, then `evidence/ruleset-validation/corpus/discord.txt` (9,769 words) pasted over it and scanned — 22 findings in 65 ms; required rules ARB-1, ARB-4, CAW-1, IND-1, TRM-1 all present (`r2-c04-rule-ids.txt`); all 22 quoted sentences verified programmatically as verbatim substrings of the corpus file; card-body click on TRM-1 ("we reserve the right to suspend or terminate …") scrolled it into view highlighted (`r2-c04-trm1-highlight.png`, pulse text contains "terminate"); copied report (11,834 chars) carries every finding with severity, rule + ID, sentence, meaning, action and the exact source note — the forwardable artifact. Adoption (a user actually doing this before clicking "I agree") remains an untested assumption. **product use: PASS.**

## Design review

Side-by-side at 1366x625 with `taste/mine/` (chatgpt-web, kiro-docs) and at 390px: the report state now holds up — tinted rounded container like the Kiro reference, one violet accent doing one job, the quote-card signature is the page, summary bar designed at both viewports (the r1 hand-made tell is gone). This lifts design 3→4 and un-caps originality to 4: the verbatim-quote wall with mono rule IDs and the "what you can do" copy ("check the adjectives") are product-specific decisions, not template output. Remaining generic things: (1) the landing hero is still bold-black-centered-h1-on-white, the most default headline treatment; (2) stacked uppercase micro-labels inside cards (SERIOUS / YOUR CONTENT / IN PLAIN ENGLISH / WHAT YOU CAN DO) remain the most slop-catalog-adjacent element, sanctioned by the direction file but dense on one card; (3) the rules inspector is plain rows — fine as a reference view, least designed screen.

## Truth review

All verified real this round: the README/claims mismatch that failed `audit_claims.py` in r1 is fixed and the audit exits 0; UI claims re-checked (51 inspector rows = 51 rules; word counts = corpus counts; 22 Discord findings matches the validation addendum; reading-time arithmetic exact). The example is labelled ("Example: an excerpt of Discord's real Terms of Service (effective December 15, 2026)"). No simulated values, no fake telemetry; the offline scan works because there is no server. truth=5: every public number traces to `project/claims.md` with the check passing.

## Measurements

- `probe.mjs` (`latest.json`): 0 console errors, 0 failed requests, no h-overflow at 1440/1366/390, 0% text <12/14px, 0 low-contrast, 0% mono, 4/4 controls in fold at all viewports. Exit 0.
- `explore.mjs` seed 42, 40 steps desktop+mobile: **OK, no invariant violations, not flaky** (`explore/latest.json`).
- Evaluator scripts: 0 console/page errors across desktop, discord, mobile, e2, keyboard and select probes.
- Timings: example 92 ms; Discord 9,769 w 65 ms; Microsoft 17,891 w 100 ms; mobile tap-to-highlight arrival ~958 ms.
- Network: 6 GETs total, no POSTs, nothing containing pasted text (also offline-verified in r1).
- One product-behavior note, not a defect: the ~1 s smooth-scroll arrival on mobile for a far finding is deliberate motion and the highlight is still visible on arrival.

## Scores rationale (vs round 1)

function 4 (was 4 — nothing regressed, but new selection-drag misfire keeps it at 4 not 5); clarity 5 (was 4 — stranger test now 0 hesitations on both viewports, labels in the user's words, every result says what it means and what to do); design 4 (was 3 — the mobile summary bar, the last undesigned surface, is designed); originality 4 (was 3 — cap removed; quote-card signature lands); craft 4 (unchanged — clean probe/explore, but two new interaction rough edges); truth 5 (was 4 — claims audit now green, every public number traceable). PASS: function≥4, clarity≥4, truth≥4, design≥3, originality≥3, craft≥3, p0=p1=0.

## What to fix first

1. Suppress the card jump when a text selection was just made (check `window.getSelection().isCollapsed` in the card's onClick) — one line, removes the only new misfire.
2. Give the card keyboard parity (tabIndex+Enter, or make the card a real button wrapping everything but keep the inner button's stopPropagation) so the pointer affordance isn't mouse-only.
3. Optional polish only if time allows before the freeze: lighten the landing h1 weight (the ChatGPT reference's quieter headline) — the one remaining default-looking surface.

## Evidence

- `evidence/eval/slice-r2/latest.json` (+ probe PNGs), `explore/latest.json`
- `evidence/eval/slice-r2/desktop-r2-results.json`, `discord-r2-results.json`, `mobile-r2-results.json`, `visual-r2-metrics.json`, `keyboard-r2.json`, `edge-select.json`, `retry-title-click.json`, `retry-m-tap.json`, `e4-r2.json`, `e2-offline-r2.json`
- Screenshots: `r2-00-landing.png`, `r2-c01-report.png`, `r2-fix1-bodyclick.png`, `r2-fix4-back.png`, `r2-c04-discord-report.png`, `r2-c04-trm1-highlight.png`, `r2-c05-copied.png`, `r2-e2-no-flags.png`, `r2-offline-rescan.png`, `r2-e4-microsoft.png`, `r2-m00-landing.png`, `r2-m01-report-top.png`, `retry-m-tap-arbitration.png`, `retry-m-tap-terminate.png`, `r2-v-1366-landing.png`, `r2-v-1366-report.png`, `r2-v-1366-inspector.png`, `edge-text-select.png`
- Text artifacts: `r2-c05-clipboard-example.txt`, `r2-c05-clipboard-discord.txt`, `r2-c04-rule-ids.txt`
- Scripts: `evaluation/scripts/eval-slice-r2-*.mjs`
