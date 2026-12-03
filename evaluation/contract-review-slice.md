# Evaluation: contract-review-slice round 1

- contract: contract-review-slice
- round: 1
- reviewed slice digest: 606fc31135f5f5774bc9ff402d9c930ecbb1ad5f6a9297f94d866ada39894e3f
- verdict: FAIL
- product value: PASS
- scores: function=n/a clarity=n/a design=n/a originality=n/a craft=n/a truth=4
- p0: 0
- p1: 0
- p2: 2
- stranger_test: n/a
- builder_model: not recorded in STATE.md (stage-2 builder session)
- evaluator_model: vultr/qwen3.8-flash-next (fresh session)

This is a pre-build contract review of `contracts/slice.md` (no product exists yet; `live_url` in `project/config.json` is empty, so no browser probing was possible or required). Product scores are not applicable before the build; `truth` here grades only the written documents and the pre-build engine evidence, every number of which I re-ran or re-counted today (see Measurements). The verdict is FAIL because the contract has two genuinely missing checks and five loose pass/fail criteria that must be tightened in the contract text before the build starts; the fixes are ~20 minutes of editing, after which `python3 scripts/gate.py slice-review-digest` will change and `/hack-review contract slice` must be re-run for round 2.

## Defects first

1. **P2 — The mobile promise in `design/ux-contract.md` §Mobile has no contract check.** The UX contract commits to specific 390px behaviour (panes stack summary → findings → source; full-width 48px primary; tapping a finding auto-scrolls to the highlighted sentence, highlight persists ~2s; tap targets ≥44px; no horizontal scroll). `contracts/slice.md` contains zero mobile checks. As written, the slice could pass all 13 boxes with mobile finding-tap scroll completely broken — `probe.mjs` only measures mechanical layout facts (overflow, tap-target sizes), not the tap-to-scroll interaction. The slice is judged by the contract; the UX contract's word must be made checkable. Fix: add the check under M1 below.
2. **P2 — The "not legal advice" note is declared in scope but never checked.** `contracts/slice.md` line 29 says the visible "not legal advice" note "is in scope", the spec risk table treats it as the unauthorized-practice-of-law mitigation, and the pitch ends with it — yet no check in Checks or Edge cases verifies it appears on screen. A contract that declares something in scope without a check is internally inconsistent and lets the note silently miss the build. Fix: add the check under M2 below.
3. **P3 — Check 5 "plus a source note" has no defined text.** Everything else in the copied report is enumerated (severity, rule name+ID, verbatim sentence, meaning, action); "a source note" has no required content, so pass/fail for that fragment is the evaluator's mood. Fix with the exact string under A1 below.
4. **P3 — "under ~200 characters" (Edge case 1, and ux-contract "under ~200 characters") is a fuzzy boundary.** A 199-character paste sits in undefined territory and an honest evaluator cannot state pass/fail there. Fix: pick an exact threshold (A2).
5. **P3 — Edge case 2 ("text that matches no rules") does not name an input.** The evaluator must improvise text that the engine truly leaves clean; if their improvised prose accidentally matches a rule, the check fails for the wrong reason. A verified fixture already exists: the benign 377-character "winter market" prose in `scripts/smoke-ruleset.ts`, engine-verified 0 findings and above the ~200-character floor. The contract should pin it (A3).
6. **P3 — The reading-time-saved formula is only implied.** Check 9 says "computed from the pasted word count"; the glossary example "about 49 minutes (9,769 words)" implies words ÷ 200 wpm but the contract never states the constant, so any formula technically passes check 9. State the formula (A4).
7. **P3 — Edge case 4's "without the page freezing" has no operational criterion.** "Within 10 seconds" is measurable; "not freezing" is a feeling. Operationalize it (A5).

## Exact rewrites needed (apply, then re-run the review)

Append to `## Checks`:

```
- [ ] Given the report at a 390x760 viewport, when the user taps any finding, then the page scrolls to that finding's sentence in the stacked source pane and the sentence is visibly highlighted; there is no horizontal scrolling and the primary buttons are at least 44px tall.
- [ ] Given any state of the app (landing, report, rules inspector), then a visible "not legal advice" line is on the page, and the copied report text also carries it.
```

Tighten existing lines (A-items):

- A1 — Check 5, replace "plus a source note" with: `plus a trailing source note that reads exactly "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice."` (builder may adjust the wording once, but it must be quoted in the contract so the evaluator can diff it).
- A2 — Edge case 1: replace "under ~200 characters" with "fewer than 200 characters" in both `contracts/slice.md` and `design/ux-contract.md`; the evaluator then tests 0, 199 (message) and 201 (scan) characters.
- A3 — Edge case 2: append ` (evaluator uses the engine-verified benign fixture: the "winter market" prose in scripts/smoke-ruleset.ts, 377 characters, 0 engine findings)`. Copying it to `evidence/fixtures/benign-prose.txt` is welcome but optional.
- A4 — Check 9: append `; reading time = pasted word count ÷ 200 words per minute, rounded to the nearest minute, and the word count is shown alongside`.
- A5 — Edge case 4: append ` and the page stays interactive: a click on a visible control during the scan responds within 500 ms (measured with Playwright)`.
- Optional polish (not required to pass): in check 4, name the five expected rule IDs (`ARB-1, ARB-4, CAW-1, IND-1, TRM-1`) instead of clause-type words, and add a line to check 1 or a new check: `at 1366x625 the heading, the textarea and both buttons are fully visible without scrolling` (probe.mjs's fold-actions metric already blocks a no-control first screen, so this is belt-and-braces).

Nothing else in the contract needs to change. The 13 existing boxes are all Given/When/Then, all browser- or command-checkable, and the scope is right for a 31-hour runway.

## Contract checks (testability verdict per line)

| Check | Verifiable how | Verdict |
|---|---|---|
| 1 example → report ≤10s, verbatim | Playwright: click, timestamp render; assert every displayed quote `includes()` in the textarea value | testable |
| 2 five elements per finding | DOM: severity word ∈ {Serious, Worth knowing, Standard}, `XXX-N · Name` pattern, quote, meaning, action line | testable |
| 3 click → scroll + highlight | Playwright: click card, assert highlighted node exists and `getBoundingClientRect()` in viewport | testable |
| 4 own paste (full Discord ToS) recomputes | Set textarea to `corpus/discord.txt` via script; assert ARB-1, ARB-4, CAW-1, IND-1, TRM-1 cards; engine output independently reproduced by me today (see Product value findings) | testable; name the 5 rule IDs (optional polish) |
| 5 Copy report → clipboard + "Report copied" | Playwright `clipboard-read` permission; diff content against findings; confirm button state | loose — A1 (source note) |
| 6 clear → rescan → old findings gone | Ctrl+A, Delete, paste new text, assert old rule IDs absent | testable |
| 7 privacy claim on page + no upload | String check + Playwright network capture: assert no request body/query contains a nonce from the pasted text | testable, good check |
| 8 "See the 51 rules" inspector | Assert 51 cards, every ID in `src/engine/rules.ts` present in DOM (51 confirmed by count today) | testable |
| 9 summary counts + reading time | Compare counts to cards; compare minutes to words ÷ 200 | loose — A4 |
| E1 short/empty input | Types at 0/199/201 chars; assert message text, focus, preserved text | loose — A2 |
| E2 no-match state | Paste fixture, assert exact empty-state string, source pane intact | loose — A3 (input not pinned) |
| E3 no fabricated findings | Substring assertion on every quote over any pasted text | testable |
| E4 18k-word paste ≤10s | `corpus/microsoft.txt` (17,891 words, confirmed); render timing under Playwright | loose — A5 |

## Product value findings

- current workflow: Verified against `project/ideas.md` (fetched links, independently cross-checked at stage 1): the target user clicks "I agree" blind (first-person HN 2021 account, rkagerer/Blackboard, took months of avoidance before "hitting the Accept button"); the diligent read 6,000–18,000 words by hand (the six corpus policies measure 4,725–17,891 words — `wc -w` confirmed today = 24–90 min at 200 wpm); lawyers cost "hundreds per review" (HN 25733678 cited in ideas.md); ToS;DR grades only ~rated services and its document-analysis tool is contributor-login-only (verified on edit.tosdr.org). The baseline is honestly evidenced, not invented.
- representative case: A user pastes the full Discord ToS (9,769 words — measured 9,769 today) into the input over the example. I traced this independently without the UI: `node scripts/smoke-ruleset.ts` exits 0 ("discord.txt: at least 5 findings (found 24)", "every quote is verbatim at its recorded offsets"), and my own tally of `evidence/ruleset-validation/findings.json` confirms 24 Discord findings containing ARB-1×3 (arbitration), ARB-4×2 (jury waiver), CAW-1×2 (class action), IND-1 (indemnification), TRM-1 (at-will termination), UNI-1 (unilateral changes). Grep confirms the quoted sentences ("for any reason", "WAIVE YOUR RIGHT TO A JURY TRIAL") exist in the corpus file. The case is genuinely the user's own input, not the bundled excerpt, and contract check 4 forces the evaluator to run exactly this. PASS.
- required capabilities: paste/load → deterministic scan → ranked findings (severity, rule name+ID, verbatim sentence, matched phrase, meaning, action) → click-to-highlight in source → copy report → clear for next scan. All present in the contract; the engine that backs them already exists and reproduces (51 rules counted in `src/engine/rules.ts`; scans 6–25 ms on the real corpus).
- observable payoff: In seconds the user learns which rights-affecting clauses exist in the exact document in front of them, with each flag checkable against their own text. I echo the spec's falsification criteria and checked each is covered: fabricated quotes → check 1 + E3 substring assertions; >25% noise → validated pre-build at 2.2% FP on 6 policies (my rerun reproduces the run; residual risk is UI-side rendering, covered by checks 2–3); slower than skimming → 10 s budgets in checks 1 and E4. One caveat recorded under Truth: the noise criterion for documents outside the six-policy corpus is proven pre-build by validation, not by any single contract check — acceptable, since E3 forbids fabrication for any text.
- next use or one-off payoff: One-shot in a single session (scan → click to verify → copy), plus a forwardable plain-text artifact (check 5) that a colleague can read without the tool; no account, no state, so a returning user just scans the next policy. Echoes spec; consistent with the one-off-task requirement — the payoff lands in the same session.
- contract coverage: example/paste ingestion → checks 1, 4, E1; deterministic scan on the user's own document → check 4 (+ E4 on 17,891 words); five-element ranked finding → checks 2, 9; verifiability (the differentiator) → checks 1, 3, E3; sharing artifact → check 5; next-document use → check 6; privacy promise → check 7; inspectability promise → check 8. The useful task (paste a real policy → see, verify and forward the flags) is fully exercised by checks 1–6 + E3; the mobile leg of that task is not exercised at all (defect 1) and the legal-safety note is unchecked (defect 2).

What would invalidate the proposed advantage: findings the user cannot locate in their own text (kills trust) — prevented structurally (offset-indexed verbatim quotes, smoke-asserted) and checked by E3; arguable-flag noise on unseen documents — bounded by the 2.2% measured rate and the "Standard" severity lane, watch during build; the payoff being weaker than ToS;DR letter grades for rated services — the wedge (any text + verbatim evidence + inspectable rules) is exactly the axis checks 3, 7 and 8 demonstrate, so the slice tests the promise, not a demo trick.

## Scope-cut review

No cut removes a capability the representative case needs. Cut list (history, PDF export, i18n, diffing, server) touches none of the mapped checks. The risk-table fallback "cut the rule inspector, keep the core loop" would drop check 8 only — inspectability is supporting positioning, not the payoff path, so that fallback remains coherent, provided the contract is amended if taken. Refresh loses the scanned text; that is a deliberate privacy property (spec Data section), not a defect — I recommend one UI sentence stating nothing is saved so a later evaluator cannot file it as data loss.

## First/result states, both viewports

First state (1366x625): centered ≤720px column — headline, one supporting sentence, textarea with soft shadow, primary "Find the red flags" + quieter example button, privacy line and rules link below fold; priorities match the taste references (ChatGPT's centered input as the whole product). One risk: direction.md says "tall textarea" — at 625px viewport height a tall textarea plus button row could push the primary action below the fold; probe.mjs fold-actions will block that, and the optional check above makes it an acceptance criterion. Report state (1366x625): summary bar across the top, findings left / source right in one tinted container, Copy report as the single primary — matches the Kiro tint-container reference. At 390px the UX contract pins the order summary → findings → source and full-width primary, but as filed it is unenforced (defect 1).

## Truth review

Every quantitative claim in brief/spec/pitch/contract was re-checked today and is reproducible: 51 rules (counted), 6 corpus files with exact word counts (4,725–17,891, wc), Discord 24 findings with the five named clause types (findings.json tally saved as evidence), benign prose → 0 findings, scan times 6–25 ms ("3-second" and "under 10 s" budgets have ~100x headroom), 2.2% FP (1 hard FP / 135, matches the manual review doc). The 200-wpm "49 minutes" example computes (9,769 ÷ 200 = 48.8 → 49). Watch item, not a defect at stage 2: `project/claims.md` is still an empty table while pitch.md already carries "135 verified flags, 2.2% false positives, 51 rules" — rows (kind: cmd `node scripts/smoke-ruleset.ts`, kind: file `evidence/ruleset-validation/report.md`) must be added before stage-5 copy is written, or audit_claims will block.

## Measurements

- `node scripts/smoke-ruleset.ts` → SMOKE TEST PASSED, exit 0 (output saved to `evidence/contract-review-slice-r1/smoke-ruleset-rerun.txt`).
- Discord findings tally: `evidence/contract-review-slice-r1/discord-rule-ids.txt` (24 total; ARB-1×3, ARB-4×2, CAW-1×2, IND-1, TRM-1, UNI-1).
- Corpus word counts vs spec claims: `evidence/contract-review-slice-r1/corpus-wordcount.txt` (exact match on all six).
- Rule count 51: `evidence/contract-review-slice-r1/rule-count.txt`.
- Not tested: every browser-side behaviour (rendering, fold, clipboard, network silence, timing, mobile) — the product is not built; that is exactly what `contracts/slice.md` will be executed against in the post-build slice evaluation. The ruleset engine behind those claims was tested via the commands above.

## What to fix first

1. Add the two missing checks (M1 mobile 390px tap-scroll, M2 visible "not legal advice") — 5 minutes, removes the two acceptance holes.
2. Apply the five A1–A5 tightenings so every box has a crisp pass/fail — 10 minutes.
3. Re-run `/hack-review contract slice` for round 2 (the digest changes with the edits; round 1's approval does not carry), then build against the amended contract.

## Evidence

- `evidence/contract-review-slice-r1/smoke-ruleset-rerun.txt` (evaluator-run engine smoke test, exit 0)
- `evidence/contract-review-slice-r1/discord-rule-ids.txt` (independent tally of the representative case)
- `evidence/contract-review-slice-r1/corpus-wordcount.txt` (spec word-count claims vs measured)
- `evidence/contract-review-slice-r1/rule-count.txt`
- `evidence/ruleset-validation/report.md`, `evidence/ruleset-validation/findings.json`, `evidence/ruleset-validation/corpus/discord.txt`
- `contracts/slice.md`, `project/spec.md`, `project/brief.md`, `project/ideas.md`, `project/pitch.md`, `design/direction.md`, `design/ux-contract.md`, `taste/mine/mine.md`, `scripts/smoke-ruleset.ts`, `src/engine/rules.ts` (read)
