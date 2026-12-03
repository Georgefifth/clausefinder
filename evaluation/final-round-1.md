# Evaluation: final round 1

- contract: final
- round: 1
- verdict: PASS
- scores: function=5 clarity=5 design=4 originality=4 craft=5 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS (evaluator-run representative case end-to-end on live)
- builder_model: vultr/glm-5.3 (per STATE.md)
- evaluator_model: vultr/qwen3.8-flash-next (vision used for screenshot review)

Full final evaluation on the live build `https://devwoc.vercel.app` against public repo HEAD `8cb624b` (remote == local == deployed product; commits after the deploy touch docs only — `git diff fbe77db..HEAD -- src/` empty, `evidence/eval/final-r1/quality-and-truth.txt`). Suite: `evaluation/scripts/eval-final-r1.mjs` (17 checks), `eval-final-r1-mobile.mjs`, `eval-final-r1-repcase.mjs` + `scripts/browser/probe.mjs`; evidence `evidence/eval/final-r1/`. Headline: **the product survived everything I threw at it — 0 failures, 0 console errors across five browsers contexts.** The only defect is a stale-number pair in a public repo doc. The real risk to the submission is not the product: the demo video and Devpost text do not exist yet.

## Defects first

1. **P3 — the public repo contradicts itself on two numbers.** `project/spec.md` (pushed, public) says "2.2% false positives" (lines 12, 22, 45) and that the representative Discord case "returns 24 findings" (line 20), while the README, claims ledger and the live app say **2.3%** and **22** findings. The change is documented in `evaluation/fixture-results.md` (24→22 after the benchmark guards), but spec.md was never updated. A hands-on judge comparing docs to app sees a mismatch in ~2 minutes. Fix: update the three "2.2%" mentions and "24 findings" in spec.md; re-run `git push`. Evidence: `evidence/eval/final-r1/quality-and-truth.txt`.

Not tested (recorded honestly): Firefox/Safari (no non-Chromium engine available here; the pre-mortem records the same); 200% browser zoom; screen-reader announcement quality (a `role="status"` live region exists on the copy button — observed, not audited); the OS clipboard permission-prompt deny path (headless Chromium auto-grants, so I forced rejection via init-script overrides instead — the true-prompt path is untested); the Devpost form itself.

## Stranger test (final protocol, task from design/ux-contract.md)

Only the URL + one-sentence pitch. Task: "find out what you'd be agreeing to if you accepted Discord's terms … then check whether their arbitration clause is really in the text." Budget: <2 min, ≤1 hesitation, correct product description.

- **Desktop 1440x900** (`evidence/eval/final-r1/stranger-desktop.json`): landed 0.86 s. 5-second read: "a tool that flags the risky sentences in terms of service you paste in, before you agree" — matches the pitch. Clicked "Try a real example" (5.99 s) → report +4 ms. Located the arbitration-family finding, clicked its quote → the verbatim sentence arrived highlighted **in-viewport** (top≈400) by **7.73 s**. Hesitations: **0. Wrong clicks: 0.** Correct description kept. PASS with 15x margin on the time budget.
- **Mobile 390x760** (`evidence/eval/final-r1/mobile-final-r1.json`, `m-00`–`m-02`): landing 0.76 s → tap example → report 0.88 s → tap card quote → highlighted sentence in-viewport at 2.58 s; `scrollWidth` 390; zero errors. PASS.
- **stranger_test: PASS.**

## Product use (representative case, `project/spec.md`, evaluator-run)

Independently replayed end-to-end on live (`evidence/eval/final-r1/rep-case.json`, `f-10-rep-case-trm1.png`): pasted the **full 9,769-word Discord ToS** from `evidence/ruleset-validation/corpus/discord.txt` → **22 findings** including all required rules ARB-1, ARB-4, CAW-1, IND-1, TRM-1 (`discord-r2-ruleids.txt`); clicked **TRM-1** → "we reserve the right to suspend or terminate your account …" scrolled into view and pulsed (`hasTerminate: true, inViewport: true`); **Copy report** → an **11,834-char** plain-text report carrying every finding plus the exact trailing source note and "Not legal advice" (`clipboard-discord.txt`). All 22 displayed quotes verified programmatically as verbatim substrings of the source pane. This is the promised payoff: evidence checkable against the user's own text, and a forwardable artifact. **product use: PASS.** Assumption labeled: that someone would actually run this *before* clicking "I agree" is adoption, not product behavior — untested, as always.

## Contract and regression checks (slice contract + sprint-01, live)

| # | Check | Result | Evidence (`evidence/eval/final-r1/`) |
|---|---|---|---|
| 1 | Example → ranked report <10 s, verbatim sentences | **PASS** — report 4 ms after click; 11 cards | `final-r1.json` (`cards-five-elements`), `f-01-report-arb-verified.png` |
| 2 | Five elements on every finding | **PASS** — 11/11 | `final-r1.json` |
| 3 | Click finding → source scrolls + highlights | **PASS** — arbitration card and TRM-1 both verified in-viewport | `stranger-desktop.json`, `rep-case.json` |
| 4 | Discord paste → ARB-1/ARB-4/CAW-1/IND-1/TRM-1 | **PASS** — 22 findings, scan 3.5 s incl. my 300 ms settle, 0 non-GET requests | `final-r1.json` (`discord-paste-22-verbatim`), `discord-r2-ruleids.txt` |
| 5 | Copy report: exact source note + "Report copied" | **PASS** — byte-exact note in both example and Discord clips | `clipboard-example.txt`, `clipboard-discord.txt` |
| 6 | Clear + rescan wipes old findings | **PASS** — Discord→Microsoft→benign each recomputed (benign → 0 cards) | `final-r1.json` (`benign-no-flags-state`) |
| 7 | Text never leaves the tab | **PASS** — zero POST/PUT during the 9,769-word scan; static SPA | `final-r1.json` (nonGET=0) |
| 8 | Inspector lists all 51 rules; Back restores report | **PASS** — 51 `li.rule-row`; Back → 11 cards | `f-02-inspector.png` |
| 9 | Summary: counts + ÷200 + locale-formatted words | **PASS** — "about 49 minutes (9,769 words)" | `final-r1.json` |
| 10 | Mobile tap → highlight, no h-scroll, ≥44px | **PASS** — pulse top 293 in-viewport; scrollWidth 390; probe 0 small targets | `mobile-final-r1.json`, `latest.json` |
| 11 | "Not legal advice" in all states + copied report | **PASS** — landing footer, inspector, both clips | `f-00-landing-1440.png`, `clipboard-discord.txt` |
| 12 | Landing 1366x625: heading+textarea+both buttons in fold | **PASS** — probe 4/4 in fold; report state's Copy report also in fold (measured) | `latest.json`, `f-06-report-1366x625.png` |
| E1 | <200 chars → exact message, focus + text kept | **PASS** — "hello" → exact string, TEXTAREA focused, value preserved | `final-r1.json` (`short-input-exact-msg`) |
| E2 | Benign 317-char fixture → clean no-flags state | **PASS** — 0 cards, "winter market" still in source pane | `f-05-no-flags.png` |
| E3 | No fabricated findings | **PASS** — 0 quotes failed verbatim check across Discord (22) | `final-r1.json` (`badQuotes: 0`) |
| E4 | 17,891-word Microsoft <10 s, interactive | **PASS** — report 969 ms total; Copy click→confirmation <500 ms | `f-04-microsoft.png` |
| K | Sprint-01 keyboard parity (spot regression) | **PASS** — keyboard-only landing→Enter→Tab card→Enter→in-viewport pulse; drag-select guard intact (full 13-box suite passed today in sprint-01 r2) | `final-r1.json` (`keyboard-only-flow`, `drag-select-guard`) |

## Hostile-edge battery (all on live, fresh contexts)

- **Clipboard fully denied** (async clipboard rejects AND execCommand false): "Copy failed" shown, no crash, report intact (`f-07-copy-failed.png`). Pre-mortem claim #12 independently confirmed.
- **Fonts CDN blocked**: full report renders, 0 errors, no overflow (`f-08-fonts-blocked.png`). Confirms the fonts-fallback claim.
- **Slow network** (400 ms latency, ~1.6 Mbps): interactive in ~2.0 s (`f-09-slow-3g.png`).
- **Offline after load** (every subsequent request aborted): example still scans — the client-side promise is real (`final-r1.json` `offline-scan-works`).
- **Double-click Copy**, **refresh mid-report** (documented clean reset with the "refreshing clears it" line), **11-char paste**: all handled (`final-r1.json`).
- Console/page errors: **0** in every context, including the degraded ones.

## Design review

Side-by-side at 1366x625 (`f-06-report-1366x625.png`) against `taste/mine/kiro-docs.png` and `taste/mine/chatgpt-web.png`: the report workspace holds up — same tinted rounded container, one violet doing one job, white cards with generous padding, real content; the wall of verbatim quote cards is the signature and it lands. Mobile 390x760 stacks cleanly with the designed summary bar. Caps not triggered: no model-drawn imagery, primary actions in fold at 1366x625. Three most generic things: (1) the landing headline is bold-black-centered-on-white — plainer than the product behind it; (2) the stacked uppercase micro-labels inside a card are dense (Kiro's sidebar uses uppercase labels, so it's semi-sanctioned, but four on one card is a lot); (3) the rules inspector is a plain row list. design 4, originality 4 — unchanged and re-verified.

## Truth review

- `python3 scripts/audit_claims.py` exits 0; README numbers (51 rules, 132 flags, 2.3%) match ledger rows and the report addendum (`quality-and-truth.txt`).
- Example banner date "effective December 15, 2026" traces to the corpus document itself ("Effective: December 15, 2026" in `evidence/ruleset-validation/corpus/discord.txt`).
- Live build == public repo: no `src/` diff between the deployed commit and pushed HEAD `8cb624b`; remote HEAD == local HEAD.
- Public repo: zero `.env` files, zero secret-pattern matches (`quality-and-truth.txt`).
- Fresh clone builds: verified this stage by `scripts/fresh_clone_test.sh` (`evidence/fresh-clone.json`, status ok, install/build/start/probe all ok) and by my own clone+build in sprint-01 r2.
- The one stain: stale "2.2%" ×3 and "24 findings" in public `project/spec.md` (Defect 1). Everything on screen is real; every UI number re-derived correctly today. **truth 4** — one minor public-doc inconsistency prevents a 5 under the "every public claim backed with a passing check" anchor.

## Measurements

- probe (`evidence/eval/final-r1/latest.json`, `probe-stdout.txt`): exit 0; 0 console errors, 0 failed requests, no h-overflow at 1440/1366/390, 0% text <12/<14px, 0 low-contrast, 0 sub-44px targets, 4/4 controls in fold (all viewports).
- Quality commands: `npx tsc --noEmit` clean; `npm test` SMOKE TEST PASSED; claims audit green (`quality-and-truth.txt`).
- Timing summary: landing 0.76–0.86 s; example report <20 ms; Discord 9,769 w ~0.5–3.5 s incl. harness waits; Microsoft 17,891 w 969 ms; mobile tap→highlight 1.7–2.6 s (deliberate smooth scroll).
- Specialist QA (single candidate): `evidence/review/slice-attempt-01/result.json` — **status: passed** (precheck OK, shared browser task OK, visual review pass; re-passed after benchmark fixes per STATE log).
- Fixtures: `evaluation/fixture-results.md` claims 8/8 PASS on live — consistent with my independent runs (Discord 22, Microsoft 27 observed, benign 0, short-input message exact).

## Rubric scoring (project/rubric.md; no published weights — each criterion as the 20-minute judge)

- **Innovation and Originality — 4/5.** "ToS readers exist — ToS;DR grades rated services. This flips it: paste anything, get the verbatim sentence rather than a black-box letter grade, an open 51-rule list you can actually read, and zero upload. Real differentiation on the axes the criteria name (uniqueness, differentiation), honestly argued against the incumbent; not a new category, so not 5."
- **Technical Implementation — 5/5.** "I broke nothing: keyboard parity, drag-select guard, offline, denied clipboard, blocked CDN, slow network, 18k words in under a second, zero console errors, deployed build byte-equal to a public repo that builds clean. A judge can verify all of it in five minutes — which is the point."
- **Creativity and Design — 4/5.** "The quote-card wall is memorable and the one-accent discipline holds; the landing's default-looking headline is the first 20 minutes' weakest frame and the inspector is flat. Would not look out of place next to shipped products, but a designer would still touch the hero."
- **Practical Relevance — 4/5.** "Everyone has clicked 'I agree'. The output is evidence you can check word-for-word plus a report you can forward. Docked one: nobody outside this repo has actually changed a decision with it yet — adoption is asserted, not observed."
- **Impact and Potential — 4/5.** "Zero marginal cost, no data to breach, plausible next steps (version diffing, more families, i18n). The ruleset's coverage is the ceiling; an LLM competitor could out-match it on odd phrasing, which makes 'inspectable and free' the durable story."
- **Overall Presentation — 4/5 as of now.** "Live URL, honest README pointing at real evidence, public repo, claims audit green. The rubric explicitly grades a demo video and a complete description — those are Stage 6/7 and do not exist yet. Completing them is worth more than any remaining polish."

## The three weaknesses a judge will notice first

1. **No demo video and no submission description yet** — "Overall Presentation: completeness" is an explicit criterion and the deadline is today; this is the only thing between this project and a strong submission.
2. **The landing hero looks more default than the product behind it** — it's what appears in every screenshot and the video's first frame; the report screen is the one worth selling.
3. **Repo docs contradict the app on two numbers** (`project/spec.md`: 2.2% vs 2.3%, 24 vs 22 findings) — a 2-minute catch for the engineering judge, and exactly the kind of thing the "truthful claims" story should not carry.

## What to fix first

1. **Record the video and finish the Devpost text today** (Stage 6/7) — rubric-graded, currently the only major gap; the product and evidence base for it already exist.
2. **Correct the stale numbers in `project/spec.md`** (2.2→2.3 in three places, 24→22 findings) and push — one-minute fix that closes the only defect.
3. Optional, video-relevant only: if any frame of the landing makes it into the video, spend the headline weight (lighter/quieter like the ChatGPT reference) — otherwise skip; do not touch the product under freeze for cosmetics.

## Evidence

- `evidence/eval/final-r1/final-r1.json`, `stranger-desktop.json`, `mobile-final-r1.json`, `rep-case.json`, `quality-and-truth.txt`, `clipboard-example.txt`, `clipboard-discord.txt`, `discord-r2-ruleids.txt`, `latest.json`, `probe-stdout.txt`
- Screenshots: `evidence/eval/final-r1/f-00-landing-1440.png`, `f-01-report-arb-verified.png`, `f-02-inspector.png`, `f-03-discord-report.png`, `f-04-microsoft.png`, `f-05-no-flags.png`, `f-06-report-1366x625.png`, `f-07-copy-failed.png`, `f-08-fonts-blocked.png`, `f-09-slow-3g.png`, `f-10-rep-case-trm1.png`, `m-00-landing-390x760.png`, `m-01-report-top-390x760.png`, `m-02-after-card-tap-390x760.png`
- Prior rounds: `evaluation/slice-round-2.md`, `evaluation/sprint-01-round-1.md`, `evaluation/sprint-01-round-2.md`; fixtures `evaluation/fixture-results.md`; pre-mortem `evidence/premortem/stage-5.md`; specialist QA `evidence/review/slice-attempt-01/result.json`; fresh clone `evidence/fresh-clone.json`
- Scripts: `evaluation/scripts/eval-final-r1.mjs`, `evaluation/scripts/eval-final-r1-mobile.mjs`, `evaluation/scripts/eval-final-r1-repcase.mjs`
