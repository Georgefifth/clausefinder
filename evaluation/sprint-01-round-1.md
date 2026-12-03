# Evaluation: sprint-01 round 1

- contract: sprint-01
- round: 1
- verdict: FAIL
- scores: function=3 clarity=5 design=4 originality=4 craft=4 truth=5
- p0: 0
- p1: 1
- stranger_test: PASS
- product use: PASS (core flow spot-re-verified on live)
- builder_model: vultr/glm-5.3 (per STATE.md)
- evaluator_model: vultr/qwen3.8-flash-next (vision used for screenshot review)

Evaluated live at `https://devwoc.vercel.app` (HTTP 200, serving build of HEAD `67d779b`; no commits or remotes since Stage 3). Scripts: `evaluation/scripts/eval-sprint-01-r1.mjs`, `evaluation/scripts/eval-sprint-01-r1-mobile.mjs`; evidence in `evidence/eval/sprint-01-r1/`. Bottom line: **the contract was written but not executed.** The two checks covering the already-shipped r2 fixes pass (selection guard, click regression, inner-button single fire); everything the contract was supposed to newly deliver — keyboard parity on cards and the public repo — is absent on the live build and in the repo.

## Defects first

1. **P1 — The public GitHub repo deliverable does not exist.** `project/config.json` still has `"repo_url": ""`; `git remote -v` is empty; there is nothing to `curl`, `git ls-remote` or clone, and no clause/devwoc repo under the GitHub account (`gh repo list`, 200 entries). Contract checks 7–9 and Edge 3 all fail for want of the artifact. This is not just a contract miss: the submission plan (Devpost "links that work" rule; the rubric's "Source code repository … public, accessible link"; Stage 5 fresh-clone test; the human's explicit request) depends on it, and the deadline is 2026-12-04 17:00 EST. Evidence: `repo-probe.txt`, `audit-and-git.txt`.
2. **P3 — Keyboard parity on finding cards: none of it shipped** (the open r2 bug, now a failed contract check). On the live build the 11 `article.card` elements have no `tabIndex`/`role`/`onKeyDown`: tabbing from "Copy report" yields `button.jump-btn ×11 → button.link-btn → BODY` — 0 of 11 cards are tab stops (contract check 1 FAIL). Cards cannot receive focus, so Enter and Space checks (2, 3), the active-card idempotency edge (E1) and the landing→scan→card tab-order edge (E2) all fail at their precondition. Mitigation that keeps this P3, not P1: keyboard-only users are not stuck — Tab reaches the inner "See it in the text" button for every card (3 tabs from the textarea after a keyboard-only example scan) and Enter jumps correctly (`info-keyboard-flow-via-inner-buttons`, `tab-order-edge2.json`). Evidence: `keyboard-r1.json`, `tab-sequence-report.json`, `tab-order-edge2.json`, `c1-cards-are-tab-stops-FAIL.png`.

Not tested this round: screen-reader announcements (out of contract scope); slow-network/offline (unchanged build since r2, offline verified in r1); clipboard failure path.

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Tab from "Copy report" → each card is a tab stop with 2px accent focus ring | **FAIL** — 0/11 cards in tab order; ring style exists on real buttons (2px solid `rgb(124,77,255)` = `--accent-primary`) but never lands on a card | `keyboard-r1.json` (`c1`), `tab-sequence-report.json` |
| 2 | Enter on focused card → source scrolls, sentence highlighted in-viewport | **FAIL** — card not focusable (no tabIndex); Enter unreachable | `keyboard-r1.json` (`c2`), `c2-enter-on-card-jumps-FAIL.png` |
| 3 | Space on focused card → jump, page-scroll suppressed | **FAIL** — same precondition | `keyboard-r1.json` (`c3`) |
| 4 | Enter on inner "See it in the text" → jump fires exactly once | **PASS** — 1 `scrollIntoView` call, pulse in-viewport (`siCalls: 1`); today's single-fire depends on the button's `stopPropagation` on click | `s1-c4-inner-btn-once.png`, `keyboard-r1.json` |
| 5 | Drag-select inside card body → no jump, selection kept | **PASS** — card-active stayed 0, selection non-collapsed and inside the card (`"Your content is yours, but…"`) — the r2 guard holds on the live build | `s1-c5-drag-select.png`, `keyboard-r1.json` (`c5`) |
| 6 | Plain click on card body → still jumps | **PASS** — click on the rule title activated card, pulse top=331 in-viewport with the verbatim flagged sentence | `s1-c6-plain-click.png`, `keyboard-r1.json` (`c6`) |
| 7 | `repo_url` recorded; anonymous curl → 200 | **FAIL** — `repo_url` is `""`; curl on empty URL returns `000` | `repo-probe.txt` |
| 8 | `git ls-remote <repo_url> HEAD` == local HEAD | **FAIL** — no remote configured; `ls-remote ""` exits 128 | `repo-probe.txt`, `audit-and-git.txt` |
| 9 | Fresh clone: zero `.env`, zero secret patterns | **FAIL** — not executable, nothing is pushed. Informative: a fresh local `file://` clone of HEAD has zero `.env` files and zero secret matches, and `npm install && npm run build` succeeds (628 ms) — the tree itself is clean and self-contained | `local-clone-build.txt`, `repo-probe.txt` |
| 10 | Post-redeploy live: checks 1–4 pass AND `probe.mjs --out evidence/probe` exits 0 | **FAIL** — probe portion passes (exit 0, 0 console errors, 0 failed requests, 4/4 controls in fold at 1440/1366/390); keyboard portion fails as above | `latest.json`, `probe-stdout.txt`, `keyboard-r1.json` |
| E1 | Enter again on active card → idempotent | **FAIL** — card not focusable | `keyboard-r1.json` (`e1`) |
| E2 | Keyboard-only landing → scan → first card tabbed before its inner button | **FAIL** — after a fully keyboard scan, the next tab stops are 6× `button.jump-btn`; no card is a tab stop. (The keyboard-only scan itself works: textarea → Tab → example button → Enter) | `tab-order-edge2.json`, `keyboard-r1.json` |
| E3 | Fresh clone builds (`npm install && npm run build`) | **FAIL** — no public repo to clone. Informative: local git clone of HEAD builds clean | `local-clone-build.txt` |

## Stranger test (round 1, this build)

Only the pitch + live URL in hand, per `design/ux-contract.md` task ("Try a real example").
- **Desktop 1440x900** (`stranger-timeline.json`): landing loaded 0.7 s; at 5 s my one-sentence read: "paste terms of service, it shows you the exact sentences that are risky before you agree" — matches the pitch. Clicked "Try a real example" → full report + summary bar immediately. Read two cards; no unknown words ("In plain English" / "What you can do" do the work). Clicked a card body → source scrolled, sentence underlined/highlighted. No wrong clicks. **Hesitations: 0.**
- **Mobile 390x760** (`mobile-r1.json`, `m-00`/`m-01`/`m-02`): landing loads 0.74 s; tap example → report 0.87 s; tap a card quote → highlighted sentence lands in-viewport (top 293) within ~1.7 s; no horizontal scroll (`scrollWidth` 390). **Hesitations: 0.**
- Not a stranger-side failure, but recorded honestly: with keyboard only, the cards themselves respond to nothing — the flow survives only via the small inner buttons.

## Design review

No visual changes were in scope and none appeared. Side-by-side with `taste/mine/` at 1366x625 (`laptop-fold.png` vs `chatgpt-web.png`) and 390x760 (`m-01-report-top-390x760.png` vs `kiro-docs.png`): the report workspace still holds up next to the references — the tinted 24px-radius container, one violet doing one job, the verbatim-quote cards carrying the page, severity red/gold used semantically with icon + word. Nothing looks less finished than the references at these viewports; no model-drawn illustration anywhere; the primary action is in-fold at 1366x625, so no design cap applies. Three most generic things, unchanged from slice r2: (1) the landing headline is bold-black-centered-on-white — the most default headline treatment on an otherwise distinctive page; (2) the stacked uppercase micro-labels inside a card (SERIOUS / YOUR CONTENT / IN PLAIN ENGLISH / WHAT YOU CAN DO) are dense and the one element adjacent to the slop catalog; (3) the rules inspector is plain rows. design stays 4; the keyboard gap is counted in function/craft, not design.

## Truth review

Nothing new is claimed on screen, because nothing new shipped — which is itself the truthful state: the live build matches HEAD `67d779b`, the example is labelled as Discord's real ToS, "51 rules" matches the inspector, and `python3 scripts/audit_claims.py` exits 0 ("CLAIMS AUDIT OK", `audit-and-git.txt`). No simulated values, no fake status lines. truth=5.

## Measurements

- `probe.mjs` live (`latest.json`, `probe-stdout.txt`): exit 0; 0 console errors; 0 failed requests; no horizontal overflow at 1440/1366/390; 0 % text <12px/<14px; 0 low-contrast; 0 small tap targets; 4/4 controls in fold at all viewports.
- Evaluator scripts: 0 console/page errors across all desktop + mobile runs.
- Timings: report immediate (<0.2 s); desktop card-click→highlight ~1.6 s observed (smooth scroll incl. my settle wait); mobile tap→highlight-in-viewport ~1.7 s.
- Jump-fire counter: inner button Enter = exactly 1 `scrollIntoView`.

## What to fix first

1. **Create and push the public repo, record `repo_url`, and verify checks 7–9 verbatim** (`curl` → 200, `git ls-remote` HEAD match, fresh-clone secret scan). The tree is already proven clean and buildable from the local clone, so this is GitHub-side work only. This is the only defect that can lose the hackathon outright — do it before the video.
2. **Ship keyboard parity per checks 1–4**: `tabIndex={0}` + `role="button"` is wrong here (nested button) — keep the card an `article` with `tabIndex={0}` and an `onKeyDown`, and add a `.card:focus-visible { outline: 2px solid var(--accent-primary) }` rule. **Pitfall that will break check 4:** `keydown` bubbles from the inner `.jump-btn` to the card, so a naive card `onKeyDown` makes Enter-on-button fire the jump twice — guard with `if (e.target !== e.currentTarget) return`. Space must call `e.preventDefault()` to stop the default page scroll, and the existing selection guard applies to click only, so keyboard jumps are unaffected.
3. **Redeploy and re-run checks 1–4 + E1/E2 on the live URL, plus `probe.mjs`** (check 10), then tick the boxes — the r2 selection-guard and click-regression checks (5, 6) are already green and should stay green; re-run them after the code change.

## Scores rationale

- **function 3** (was 4): anchor 3 is "some contract checks fail" — checks 1–3, 10 and edges 1–2 fail. Everything shipped still works (4, 5, 6, mobile tap, probe).
- **clarity 5**: stranger test re-run, 0 hesitations on both viewports; unchanged and still earned.
- **design 4 / originality 4**: unchanged; verified against taste references this round.
- **craft 4**: probe/explore-clean build, token focus ring on real controls, console-clean flows; the pointer affordance still has no keyboard equivalent (this bug, filed r2, is the reason not 5).
- **truth 5**: claims audit green; nothing overstated.
- PASS thresholds: function 3 < 4 and p1 = 1 → **FAIL**.

## Evidence

- `evidence/eval/sprint-01-r1/keyboard-r1.json`, `tab-sequence-report.json`, `tab-order-edge2.json`, `stranger-timeline.json`, `mobile-r1.json`, `repo-probe.txt`, `local-clone-build.txt`, `audit-and-git.txt`, `latest.json`, `probe-stdout.txt`
- Screenshots: `s1-00-landing.png`, `s1-01-report.png`, `s1-c4-inner-btn-once.png`, `s1-c5-drag-select.png`, `s1-c6-plain-click.png`, `c1-cards-are-tab-stops-FAIL.png`, `c2-enter-on-card-jumps-FAIL.png`, `c3-space-on-card-jumps-no-scrollfirst-FAIL.png`, `e1-enter-on-active-card-idempotent-FAIL.png`, `e2-tab-order-card-before-button-FAIL.png`, `m-00-landing-390x760.png`, `m-01-report-top-390x760.png`, `m-02-after-card-tap-390x760.png`, `laptop-fold.png`
- Scripts: `evaluation/scripts/eval-sprint-01-r1.mjs`, `evaluation/scripts/eval-sprint-01-r1-mobile.mjs`
