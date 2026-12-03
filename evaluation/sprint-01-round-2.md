# Evaluation: sprint-01 round 2

- contract: sprint-01
- round: 2
- verdict: PASS
- scores: function=4 clarity=5 design=4 originality=4 craft=5 truth=5
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS (core flow re-verified on live via mouse, keyboard and touch)
- builder_model: vultr/glm-5.3 (per STATE.md)
- evaluator_model: vultr/qwen3.8-flash-next (vision used for screenshot review)

Re-ran all contract checks 1–10 and edge cases E1–E3 against the LIVE build `https://devwoc.vercel.app` (HTTP 200) and the public repo `https://github.com/Georgefifth/clausefinder` (pushed HEAD `13c48a4`, identical to local HEAD). Scripts: `evaluation/scripts/eval-sprint-01-r2{,-mobile,-space,-prevent}.mjs`; evidence in `evidence/eval/sprint-01-r2/`. **All 10 checks and all 3 edge cases pass.** Both defects from round 1 (keyboard parity, public repo) are fixed and verified live. The one transient FAIL this round was my own script's measurement artifact on check 3, resolved on the flake-rule retry with two targeted probes (documented under Defects first).

## Defects first

None. 0 P0, 0 P1, 0 P2, 0 P3 filed this round.

Honest note on one non-defect: check 3 initially FAILED in my suite (`Space scrolled the page first: 32→162px in 90ms`). Per the flake rule I retested with a control experiment (`space-discriminator.json`: unsuppressed Space on this page — which uses smooth scrolling — moves +304 px within 310 ms and keeps going toward a full-viewport jump; Space on a card converges at +179 px, exactly centering the target sentence, with exactly 1 `scrollIntoView`) and a mechanism probe (`space-preventdefault.json`: the Space and Enter keydowns on a card reach the document bubble listener with `defaultPrevented: true`). The app suppresses the default and the observed motion is the jump's own animation. Check 3: **PASS**; the `c3-…-FAIL.png` is kept as evidence of the artifact.

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Tab from "Copy report" → each card its own tab stop, 2px `--accent-primary` ring visible | **PASS** — 11/11 `article.card` are tab stops; every card stop computed `2px solid rgb(124, 77, 255)` = `#7c4dff` = `--accent-primary`; ring clearly visible on the card's rounded corners in the keyboard-only capture | `keyboard-r2.json` (`c1`), `tab-sequence-report.json`, `r2-c1-card-focus.png` |
| 2 | Enter on focused card → source sentence scrolled into viewport + highlighted | **PASS** — 1 jump fire; `[data-fid="2"]` pulse top=401 in-viewport; pulse text verified to contain the card's flagged sentence (normalized substring match) | `keyboard-r2.json` (`c2`), `r2-c2-enter-jump.png` |
| 3 | Space on focused card → jumps; default page-scroll suppressed | **PASS** — `defaultPrevented: true` at document bubble phase (after React's handler); 1 jump fire; sentence lands in-viewport highlighted; control probe shows this is not the default scroll shape | `space-preventdefault.json`, `space-discriminator.json`, `keyboard-r2.json` (c3 resolution note) |
| 4 | Enter on inner "See it in the text" → jump fires exactly once | **PASS** — 1 `scrollIntoView` call (`e.target !== e.currentTarget` guard in `src/components/FindingCard.tsx:67` works for keydown bubble; mouse path still 1 call — `info-click-fires-once`) | `keyboard-r2.json` (`c4`, `info-click-fires-once`), `r2-c4-inner-btn-once.png` |
| 5 | Drag-select inside card body → no jump, selection kept | **PASS** — card-active stayed 0; selection non-collapsed and inside the card | `r2-c5-drag-select.png`, `keyboard-r2.json` (`c5`) |
| 6 | Plain click on card body → jump still happens | **PASS** — click on rule title activated card; pulse top=331 in-viewport, verbatim flagged sentence | `r2-c6-plain-click.png`, `keyboard-r2.json` (`c6`) |
| 7 | `repo_url` recorded; anonymous curl → 200 | **PASS** — `repo_url` = `https://github.com/Georgefifth/clausefinder` in `project/config.json`; anonymous `curl` returns **HTTP 200** | `repo-probe.txt` |
| 8 | `git ls-remote HEAD` == local `git rev-parse HEAD` | **PASS** — both `13c48a482f206136d2f9f4ea65668aaa47feb4cd` (master ref matches too) | `repo-probe.txt` |
| 9 | Fresh clone: zero `.env`, zero secret patterns | **PASS** — fresh clone of the public URL (HEAD identical): `git ls-files | grep .env` empty, secret-pattern `git grep` empty (both exit 1) | `clone-r2.txt` |
| 10 | Live post-redeploy: checks 1–4 pass AND `probe.mjs` exits 0 | **PASS** — checks 1–4 all passed on `https://devwoc.vercel.app` this round; probe exit 0 with 0 console errors, 0 failed requests, no overflow at 1440/1366/390, 0% sub-14px text, 0 low-contrast, 0 small tap targets, 4/4 controls in fold | `probe-stdout.txt`, `latest.json`, `keyboard-r2.json` |
| E1 | Enter again on active card → re-jumps, idempotent | **PASS** — card still active, exactly 1 jump, pulse in-viewport, no console errors | `r2-e1-reenter.png`, `keyboard-r2.json` (`e1`) |
| E2 | Keyboard-only landing → scan → first card before its inner button, DOM order, no focus trap | **PASS** — Tab → Enter on "Try a real example" (keyboard-only scan) → stops: Scan, Copy report, then `CARD, BTN, CARD, BTN, CARD…` (every card before its button, in DOM order LIC-1, LIC-1, LIC-2, TRM-1…); sequence terminates at BODY (no trap) | `tab-order-edge2.json`, `keyboard-r2.json` (`e2`) |
| E3 | Fresh clone builds (`npm install && npm run build`) | **PASS** — public clone builds: `tsc --noEmit && vite build` OK, 1581 modules, built in 637 ms | `clone-r2.txt` |

## Stranger test (round 2, this build)

Desktop quick pass (`keyboard-r2.json` timeline, `r2-00-landing.png`, `r2-01-report.png`): landing → "Try a real example" → report; correct 5-second read; no hesitations, no wrong clicks. Mobile 390x760 (`mobile-r2.json`): landing 0.7 s, tap example → report 0.9 s, tap card quote → highlighted sentence in-viewport (top 293) ~2.6 s incl. settle; `scrollWidth` 390; zero errors. Full keyboard-only flow (no mouse at all): textarea → Tab → Enter on example → 3 Tabs to first card → Enter → sentence highlighted in-viewport, single jump fire (`r2-info-keyboard-flow.png`). **stranger_test: PASS.**

## Regression suite (beyond the contract, this round)

- Mouse click fires exactly 1 jump; card Enter exactly 1; inner-button Enter exactly 1; Space exactly 1 — the r1 double-fire pitfall did not materialize.
- Drag-select guard intact (check 5) after the keyboard change — `window.getSelection()` early-return still present.
- Console/page errors: 0 across all five probe runs (desktop keyboard suite, space discriminator, preventDefault probe, mobile, probe).
- Mobile tap-to-jump unchanged (P3 from slice r2 re-verified again).

## Design review

No visual regressions: the new focus ring is exactly the direction file's role for the violet ("the focused finding" is a named use of `--accent-primary`) and matches the existing button ring; the active card keeps its red severity edge; nothing else moved. Side-by-side with `taste/mine/` at 1366x625 (`laptop-fold.png`) and 390x760 (`m-01-report-top-390x760.png`) is unchanged from slice r2 (still 4): tinted container, one icon set, real content, no model-drawn imagery, primary actions in fold. The three generic things also unchanged (landing h1 treatment, dense uppercase micro-labels in-card, plain inspector) — all explicitly out of scope for this contract ("no visual redesign").

## Truth review

The repo is public and byte-identical to what's deployed (HEAD match), so "the ruleset is inspectable in the repo" (README:20) is now literally true for a judge. Live claims re-verified: 11 findings on the labelled Discord excerpt, "51 rules" consistent, reading-time line unchanged. `python3 scripts/audit_claims.py` exits 0 ("CLAIMS AUDIT OK", `audit-and-readme.txt`). Nothing simulated or overstated found.

## Measurements

- `probe.mjs` on live (`latest.json`, `probe-stdout.txt`): exit 0; desktop/laptop/mobile all 0 console errors, 0 failed requests, no h-overflow, 0% text <12/<14px, 0 low-contrast, 0 sub-44px targets, 4/4 controls in fold.
- Timings: report instant; desktop keyboard Enter→highlight ~1.6–1.7 s (smooth-scroll animation dominates); mobile tap→highlight ~2.6 s incl. my settle wait, highlight arrival same as r1.
- Jump-fire counter: exactly 1 in all four activation paths (card click, card Enter, card Space, inner button Enter).

## Scores rationale

- **function 4**: anchor 4 exactly — every contract check and listed edge case passes, errors handled, no regressions on mobile/mouse/keyboard. Not 5: I did not re-run the hostile-corpus battery (17,891-word E4, no-match input) this round — that evidence is from slice r2 on the unchanged engine, and this round's scope was keyboard + repo.
- **clarity 5**: stranger 0 hesitations desktop + mobile; keyboard-only users now get the same affordance the pointer advertises.
- **design 4**: unchanged, re-checked against the references; the focus ring is on-direction.
- **originality 4**: unchanged.
- **craft 5**: r1 held craft at 4 solely because the pointer affordance had no keyboard equivalent. That's now closed with visible care — tab order parity, token-exact focus-visible ring, preventDefault on Space, a `currentTarget` guard that keeps the nested button single-fire, idempotent re-activation, and zero console noise across five scripts. Anchor 5 ("fine detail: states") is met for this product's scope.
- **truth 5**: claims audit green; repo == deployed HEAD; every claim re-checkable.
- PASS thresholds: function 4≥4, clarity 5≥4, truth 5≥4, design 4≥3, originality 4≥3, craft 5≥3, p0=0, p1=0 → **PASS**.

## What to fix first

Nothing blocking. For the record, only optional polish outside this contract: (1) the landing headline weight (slice r2 note, cosmetic, skip if time is short — deadline today); (2) README could name the repo URL in its header so the GitHub page and README agree at a glance (the link is recorded in `project/config.json`, which is what the contract required).

## Evidence

- `evidence/eval/sprint-01-r2/keyboard-r2.json`, `evidence/eval/sprint-01-r2/tab-sequence-report.json`, `evidence/eval/sprint-01-r2/tab-order-edge2.json`, `evidence/eval/sprint-01-r2/space-discriminator.json`, `evidence/eval/sprint-01-r2/space-preventdefault.json`, `evidence/eval/sprint-01-r2/mobile-r2.json`, `evidence/eval/sprint-01-r2/repo-probe.txt`, `evidence/eval/sprint-01-r2/clone-r2.txt`, `evidence/eval/sprint-01-r2/audit-and-readme.txt`, `evidence/eval/sprint-01-r2/latest.json`, `evidence/eval/sprint-01-r2/probe-stdout.txt`
- Screenshots: `evidence/eval/sprint-01-r2/r2-00-landing.png`, `evidence/eval/sprint-01-r2/r2-01-report.png`, `evidence/eval/sprint-01-r2/r2-c1-card-focus.png`, `evidence/eval/sprint-01-r2/r2-c2-enter-jump.png`, `evidence/eval/sprint-01-r2/r2-c4-inner-btn-once.png`, `evidence/eval/sprint-01-r2/r2-c5-drag-select.png`, `evidence/eval/sprint-01-r2/r2-c6-plain-click.png`, `evidence/eval/sprint-01-r2/r2-e1-reenter.png`, `evidence/eval/sprint-01-r2/r2-info-keyboard-flow.png`, `evidence/eval/sprint-01-r2/m-00-landing-390x760.png`, `evidence/eval/sprint-01-r2/m-01-report-top-390x760.png`, `evidence/eval/sprint-01-r2/m-02-after-card-tap-390x760.png`, `evidence/eval/sprint-01-r2/laptop-fold.png`; `evidence/eval/sprint-01-r2/c3-space-on-card-jumps-no-scrollfirst-FAIL.png` (evaluator script artifact, resolved)
- Scripts: `evaluation/scripts/eval-sprint-01-r2.mjs`, `evaluation/scripts/eval-sprint-01-r2-mobile.mjs`, `evaluation/scripts/eval-sprint-01-r2-space.mjs`, `evaluation/scripts/eval-sprint-01-r2-prevent.mjs`
