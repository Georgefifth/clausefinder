# Evaluation: clausefinder-slice round 1

- contract: slice
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=4 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: unrecorded
- evaluator_model: vultr/qwen3.8-flash-next (vision used for screenshot review)

All testing was against the live URL `https://devwoc.vercel.app` (HTTP 200) in headless Chromium via Playwright; no local-dev-server shortcuts. Scripts: `evaluation/scripts/eval-slice-r1-{desktop,discord,mobile,visual,debug}.mjs`; raw results in `evidence/eval/slice-r1/`.

## Defects first

1. **P2 — Finding cards look clickable but click/tap on the card body does nothing.** The card has `cursor: pointer` and a hover state (src/styles.css lines 395–403), and the contract (checks 3 and 10) and ux-contract ("Tapping a finding auto-scrolls") phrase the gesture as clicking/tapping the finding. Steps: load example → click anywhere on a finding card except the small "See it in the text" text button (e.g. the quote or the title) → nothing happens (`.card-active` count stays 0 on desktop and mobile). The labeled button inside the card works and is 44px, so recovery is fast, but the affordance lies and this was the stranger's only hesitation. Evidence: `evidence/eval/slice-r1/debug-verbatim.json` (`cardCursor: "pointer"`), `desktop-results.json` (`INFO-card-body-click-activates: activeAfterBody=0`), `mobile-results.json` (`INFO-m-card-body-tap: "body tap did nothing"`).
2. **P2 — Mobile (390px) summary bar looks undesigned next to the reference bar.** "Scan different text" wraps to three lines inside a 150×74 px button and "Copy report" wraps to two; ux-contract §Mobile promises "Copy report is full-width at the top" in the Report state — it is 150px wide. No overflow, heights ≥44px, so it functions, but this is the one visibly hand-finished surface. Evidence: `evidence/eval/slice-r1/v-390-report.png`, `mobile-results.json` (`INFO-m-report-buttons`).
3. **P2 — README states "135 flags, 2.2% false positives" (README.md:22); `python3 scripts/audit_claims.py` FAILS on it** ("number claim '2.2%' is not in project/claims.md"). The current engine yields 132 flags / 2.3% FP per the report's post-benchmark addendum and the claims ledger's own rows. UI copy itself is consistent (51 rules everywhere, verified). This is a failing repo check; must be fixed before any stage-4/7 copy work. Evidence: audit output captured 2026-12-04; `project/claims.md`; `evidence/ruleset-validation/report.md` addendum.
4. **P3 — Browser Back from the rules inspector leaves the app.** Views are component state with no history entries; opening the inspector and pressing Back goes to `about:blank` (or the previous site) and the in-memory report is gone. In-app "Back" button works. Evidence: `desktop-results.json` (`OBS-back-leaves-app`, histLen=2).
5. **P3 — "Not legal advice." is below the fold in the Report and Rules-inspector states at 1366x625.** It is on the page in all three states (contract check 11 passes as written) and in the copied report, but on a laptop the report footer sits under the full-height workspace. Evidence: `visual-metrics.json` (`legalVisibleInFold_1366: "below-fold"`), `v-1366-report.png`.
6. **P3 — Word-count formatting is inconsistent.** Landing uses locale commas ("9,769 words pasted"), the summary bar prints raw numbers ("· 9769 words", "17891 words"); the ux-contract glossary shows "about 49 minutes (9,769 words)". Evidence: `discord-results.json` (`INFO-discord-summary`), `v-1366-report.png`.
7. Not tested: clipboard-write failure path; very slow first load (simulated offline after load works — see Measurements); screen-reader announcements beyond ARIA presence.

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Example fills input, ranked report <10s, verbatim sentence per finding | **PASS** — report in 63 ms; 11 findings, all quotes verbatim in the shown source | `c01-example-report.png`, `desktop-results.json` |
| 2 | Five elements on every finding (severity word, rule name + ID, sentence, meaning, "What you can do") | **PASS** — all 11 cards (severity words render uppercase via CSS: SERIOUS etc.) | `v-1366-report.png`, desktop results |
| 3 | Click a finding → sentence scrolls into view, highlighted | **PASS (operational)** — via the card's "See it in the text" button: scrolls, `.pulse` highlight lands centered in viewport. Card-body click is a no-op → defect 1 | `c03-arbitration-highlight.png` |
| 4 | Paste full Discord ToS over the example → recomputed from their text; ARB-1, ARB-4, CAW-1, IND-1, TRM-1 | **PASS** — 22 findings (matches validation addendum), all 5 required rules present, all 22 quotes verbatim against `corpus/discord.txt`, scan 73 ms | `c04-discord-rule-ids.txt`, `c04-discord-report.png` |
| 5 | Copy report → plain text with severity/rule/sentence/meaning/action per finding + exact source note; button confirms "Report copied" | **PASS** — note matches byte-for-byte in example and Discord reports; empty-state copy works too | `c05-clipboard-report.txt`, `c04-clipboard-discord.txt`, `e2-clipboard-empty.txt` |
| 6 | Clear + scan new document → previous findings gone | **PASS** — Discord report replaced by benign fixture result (0 cards) | `e2-no-flags-state.png` |
| 7 | Page states text never leaves the tab; no request contains the pasted text | **PASS** — requests are only same-origin html/js/css + Google Fonts; zero requests after load during example scan, full Discord paste, copy, inspect; no POSTs; scan still works fully offline | `desktop-results.json` (`INFO-requests`), `v-offline-report.png` |
| 8 | "See the 51 rules" → every rule with ID, name, family, severity word, meaning | **PASS** — exactly 51 rows; sample: ARB-1 "Binding arbitration", family headings, severity chips | `c08-rules-inspector.png`, `v-1366-inspector.png` |
| 9 | Summary bar: counts by severity + reading time = words÷200 rounded, word count shown | **PASS** — 898→"about 4 minutes"; 9769→"about 49 minutes · 9769 words"; chips equal per-severity card counts | `desktop-results.json`, `discord-results.json` |
| 10 | 390x760: tap finding → scrolls + highlights in stacked source; no horizontal scroll; primary buttons ≥44px | **PASS (operational)** — tap on "See it in the text" scrolls ≥50px and the highlighted sentence is in-viewport; scrollWidth=390; buttons 44–74px. Card-body tap is a no-op → defect 1; summary bar layout → defect 2 | `m10-tap-highlight.png`, `mobile-results.json` |
| 11 | "Not legal advice" visible in landing/report/inspector + in copied report | **PASS** — in DOM-visible footer in all three states; copied report carries it. Below the fold on laptop in report/inspector → defect 5 | `desktop-results.json`, `visual-metrics.json` |
| 12 | Landing at 1366x625: heading, textarea and both buttons fully visible without scrolling | **PASS** — probe: 4/4 controls in fold at 1440/1366/390; screenshot confirms | `laptop-fold.png`, `latest.json` |
| E1 | Empty / <200 chars → exact message, cursor in field, text preserved | **PASS** — 0 and 199 chars rejected with the exact string, `#tos-input` focused, typed text intact; 201 accepted | `e1-short-error.png` |
| E2 | Winter-market fixture (317 chars, 0 engine findings) → "No red flags found in this text." + full text available | **PASS** — exact string, source pane shows the fixture verbatim, copy still works | `e2-no-flags-state.png`, `e2-clipboard-empty.txt` |
| E3 | Ordinary prose → no fabricated findings | **PASS** — lighthouse prose: 0 findings (no invented quotes) | `discord-results.json` (`INFO-prose-no-findings`) |
| E4 | Microsoft Services Agreement, 17,891 words → result <10s, click responds <500 ms during scan | **PASS** — total 886 ms to 27 findings; rules-link click answered in 99 ms. Caveat: the engine scan is synchronous (~tens of ms), so "during the scan" reduces to right-after-click; measured as such | `e4-microsoft-17891w.png` |

## Stranger test

Protocol run on the live URL with only the pitch + URL; timeline from `desktop-results.json`.
- 0.0s open URL; 0.7s rendered. At 5s: "a tool that finds the risky sentences in terms of service you paste in" — matches the pitch. No hesitation reading the landing; every label plain.
- 0.9s clicked **Try a real example** → report at +63 ms. Read two cards with no unknown words.
- ~15s **Hesitation #1 (~5 s): clicked the quote on a finding card to check the sentence — nothing happened.** Scanned the card, found "See it in the text", clicked it → source scrolled and the sentence pulsed. Understood thereafter.
- Summary bar, "Copy report" → "Report copied" (~40s mark); opened and closed the 51-rules inspector; total well under 2 minutes. Correct product description afterwards: "it shows the risky sentences in a pasted contract, with the exact wording."
- Repeat at 390x760 (`m00-landing.png`, `m10-tap-highlight.png`): both primary buttons visible and full-width on landing; example tap reaches the report; same single hesitation (card-body tap is a no-op). **Result: PASS** (correct 5-second description, task done <2 min on both viewports, exactly 1 hesitation).

## Product use (representative case)

Evaluator-run on the live build, independent of the bundled example: pasted `evidence/ruleset-validation/corpus/discord.txt` (9,769 words) over the loaded example, clicked "Find the red flags". 73 ms later: 22 findings including all contract-required rules (ARB-1, ARB-4, CAW-1, IND-1, TRM-1); every quoted sentence verified programmatically as a verbatim substring of the pasted corpus file; clicked TRM-1 ("suspend or terminate … for any reason") → highlighted in the source pane in-viewport; copied the report — the plain-text artifact is self-contained (severity, rule + ID, sentence, meaning, action, source note), which is the spec's forwardable payoff. Assumption label: adoption claims (a user would actually do this before clicking "I agree") are not tested — this is product-behavior evidence only. **product use: PASS** (`c04-discord-report.png`, `c04-trm1-highlight.png`, `c04-clipboard-discord.txt`, `c04-discord-rule-ids.txt`).

## Design review

Against `design/direction.md`: direction is followed — light `#FCFCFC` ground, one violet reserved for primary actions, tinted rounded workspace mirroring the kiro-docs reference, Lucide at one stroke width, Geist with mono only for rule IDs/numbers, and the signature verbatim-quote card genuinely lands (the wall of quotes is the product). Side-by-side with `taste/mine/` at 1366x625 it holds up (ChatGPT-bar calm landing, Kiro-grade tinted container). At 390x760 the summary bar is the one surface that looks less finished than the references: wrapped button labels and a non-full-width primary action (defect 2); that is why design is 3, and originality is capped at 3 accordingly. No model-drawn imagery, no dark-neon default, primary action above the fold — the scoring caps do not apply; 3 is judgment, not a cap.

Three most generic or hand-made things: (1) the mobile summary-bar button cluster with wrapping labels (hand-made tell); (2) the bold-black-centered-h1-on-white hero, the most default AI headline treatment (the ChatGPT reference uses a lighter weight — a cheap differentiation); (3) three stacked uppercase micro-labels inside each card (SERIOUS / IN PLAIN ENGLISH / WHAT YOU CAN DO + YOUR CONTENT) — sanctioned by the direction file's label spec, but bordering the slop catalog's all-caps tell when four appear on one card.

## Truth review

Everything on screen is real: the scan is the validated deterministic engine (`src/` contains zero fetch/XHR/beacon/storage calls; runtime network log confirms; full app works offline); the example is real Discord ToS text and the "effective December 15, 2026" banner matches the corpus; word counts, minutes and severity chips are computed and arithmetic-checked (898→4, 9,769→49); "51 rules" matches the 51 `id:` entries in `src/engine/rules.ts` and the 51 rendered rows; findings count on Discord (22) matches the validation addendum. One truth failure outside the UI: the README's "135 flags, 2.2% false positives" is stale against the current ruleset (132/2.3%) and not in the claims ledger — `scripts/audit_claims.py` exits non-zero on it today (defect 3).

## Measurements

- `probe.mjs` (`evidence/eval/slice-r1/latest.json`): 0 console errors, 0 failed requests, no horizontal overflow at 1440/1366/390, 0% text under 12px or 14px, 0 low-contrast text, 0% monospace share, all 4 controls in fold at every viewport, title/lang/h1 present. Exit 0, no findings.
- `explore.mjs` seed 42, 40 steps desktop+mobile: **OK, no invariant violations, not flaky** (`explore/latest.json`).
- Evaluator scripts: 0 console errors and 0 page errors across desktop, Discord, mobile and visual runs.
- Network: only 5–6 requests per cold load (same-origin html/js/css, Google Fonts css + one font file); zero requests during any scan/copy/paste; no non-GET requests ever.
- Timing: example report 63 ms; Discord (9,769 w) scan 73 ms, full Playwright path 319 ms; Microsoft (17,891 w) total 886 ms, control response 99 ms; offline scan works.
- 200%-zoom proxy (683x312 CSS px): no horizontal overflow; controls require scrolling at that extreme height — observation only, contract fold is 1366x625.

## What to fix first

1. Make the whole finding card activate the jump (mouse, touch and keyboard), or drop `cursor:pointer` + hover and make the button visually primary — and give the 390px summary bar the designed layout (full-width "Copy report", no wrapped labels). This removes the only stranger hesitation and the only un-finished-looking state.
2. Update README numbers to the current validated figures (132 flags / 2.3% FP) and add the matching `project/claims.md` row so `audit_claims.py` exits 0.
3. Surface "Not legal advice." where results are seen (summary bar line or workspace footer) so it is visible at 1366x625 without scrolling past the workspace; print word counts with thousands separators.

## Evidence

- `evidence/eval/slice-r1/latest.json` (+ probe PNGs), `explore/latest.json`
- `evidence/eval/slice-r1/desktop-results.json`, `discord-results.json`, `mobile-results.json`, `visual-metrics.json`, `debug-verbatim.json`
- Screenshots: `c01-example-report.png`, `c03-arbitration-highlight.png`, `c04-discord-report.png`, `c04-trm1-highlight.png`, `c05-copied-confirm.png`, `c08-rules-inspector.png`, `e1-short-error.png`, `e2-no-flags-state.png`, `e4-microsoft-17891w.png`, `m00-landing.png`, `m10-tap-highlight.png`, `v-1366-report.png`, `v-390-report.png`, `v-390-landing.png`, `v-1366-inspector.png`, `v-offline-report.png`, `v-zoom200-landing.png`, `laptop-fold.png`
- Text artifacts: `c04-discord-rule-ids.txt`, `c05-clipboard-report.txt`, `c04-clipboard-discord.txt`, `e2-clipboard-empty.txt`, `labels-landing.txt`, `labels-report.txt`
- Scripts: `evaluation/scripts/eval-slice-r1-desktop.mjs`, `-discord.mjs`, `-mobile.mjs`, `-visual.mjs`, `-debug.mjs`
