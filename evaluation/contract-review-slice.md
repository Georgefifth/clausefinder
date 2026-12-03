# Evaluation: contract-review-slice round 3

- contract: contract-review-slice
- round: 3
- reviewed slice digest: e6b2324b1effca03c43ecdc4bfb245d98a5767257a8f5b2955f78ebeb3d9fa98
- verdict: PASS
- product value: PASS
- scores: function=n/a clarity=n/a design=n/a originality=n/a craft=n/a truth=5
- p0: 0
- p1: 0
- p2: 0
- p3: 0
- stranger_test: n/a
- builder_model: not recorded in STATE.md (stage-2 builder session)
- evaluator_model: vultr/qwen3.8-flash-next (fresh session)

Round-3 close-out of the pre-build contract review (no product exists yet; `live_url` in `project/config.json` is empty, so no browser probing was possible or required; product scores remain n/a). As foretold in round 2, this is a one-number diff check plus digest re-recording. Both requested edits landed in commit `47aa21e`, exactly and only as specified; every pinned number re-verified today; the digest moved from `cb4ebc65…` to `e6b2324b1effca03c43ecdc4bfb245d98a5767257a8f5b2955f78ebeb3d9fa98` and is stable across two runs. All defects from rounds 1 and 2 are closed — the contract is approved as written and ready to build against.

## Defects first

None. Zero open defects. The round-2 blocker is fixed and independently re-verified:

1. **R2 blocker (fixture miscount) — FIXED.** `contracts/slice.md` Edge case 2 now reads `the "winter market" prose in scripts/smoke-ruleset.ts, 317 characters, 0 engine findings`. I re-extracted the template-literal fixture from `scripts/smoke-ruleset.ts` today with Node: **exactly 317 characters** — the contract now states the truth. The engine re-confirmed 0 findings on it (`node scripts/smoke-ruleset.ts` exit 0, "ordinary prose produces no findings (found 0)"), and 317 > 200 keeps it above the Edge case 1 input floor. Evidence: `evidence/contract-review-slice-r3/measurements.txt`, `evidence/contract-review-slice-r3/smoke-and-rules.txt`.
2. **R2 optional operationalization (E4 input naming) — APPLIED AND CORRECT.** Edge case 4 now names "the full Microsoft Services Agreement, `evidence/ruleset-validation/corpus/microsoft.txt`, 17,891 words". `wc -w` today: microsoft.txt = **17,891 words**, and it is the only corpus file near 18k (next largest: discord 9,769). The E4 line is now fully pinned — input, budget and interactivity criterion all objective. The post-build evaluator cannot improvise the wrong input.

## Scope of this round (what changed since the approved round-2 text)

`git show 47aa21e` touches only: `contracts/slice.md` (the two lines above), `evaluation/bugs.md`, my round-2 report, and evidence files. `design/ux-contract.md` untouched (correct — round 2 established it never mentioned the fixture). Working tree is clean vs HEAD. No other contract line changed, so all round-2 per-line testability verdicts carry forward unchanged: checks 1–12 and edge cases E1–E4 are all Given/When/Then, all browser- or command-checkable, all with pinned strings, numbers or named fixtures (round-2 table, sections "Contract checks" and "Evaluator operationalizations", stands verbatim; E2 moves from "testable once the correction lands" to fully testable, and the E4 operationalization note is now in the contract itself).

New in this round: the saved fixture `evidence/fixtures/benign-prose.txt` is **byte-identical** to the smoke-test template literal (both 317 characters, verified by direct string comparison), so whichever artifact a post-build evaluator pastes, the contract's pinned fixture is one and the same input.

## Contract checks (carried forward from round 2; changes only where round 3 touched a line)

| Check | Verifiable how | Verdict |
|---|---|---|
| 1 example → report ≤10s, verbatim | Playwright: click, timestamp render; every displayed quote `includes()` the textarea value | testable |
| 2 five elements per finding | DOM: severity word ∈ {Serious, Worth knowing, Standard}, `XXX-N · Name`, quote, meaning, action | testable |
| 3 click → scroll + highlight (desktop) | Playwright: click card; highlighted node exists and is in viewport | testable |
| 4 own paste (full Discord ToS) recomputes | Set textarea from `corpus/discord.txt` (9,769 words, re-measured today); assert ARB-1, ARB-4, CAW-1, IND-1, TRM-1; engine side re-reproduced today | testable, IDs pinned |
| 5 Copy report → clipboard + confirmation | Playwright `clipboard-read`; diff per-finding fields; diff trailing note against the quoted exact string; button state | testable, string pinned |
| 6 clear → rescan → old findings gone | Ctrl+A, Delete, paste new text, assert old rule IDs absent | testable |
| 7 privacy claim on page + no upload | String check + network capture: no request body/query contains a nonce from the pasted text | testable |
| 8 "See the 51 rules" inspector | Assert 51 cards; every ID in `src/engine/rules.ts` in DOM (51 unique re-counted today) | testable |
| 9 summary counts + reading time | Compare counts to cards; compare minutes to words ÷ 200 rounded; word count shown | testable, formula pinned |
| 10 mobile 390x760 tap-scroll | Playwright at 390x760: tap card, assert scroll + highlight in stacked source; `scrollWidth ≤ clientWidth`; primary button height ≥44 | testable |
| 11 visible "not legal advice" in all 3 states + copy text | DOM per state + clipboard diff | testable |
| 12 fold at 1366x625 | Playwright: heading, textarea and both buttons' rects fully within viewport | testable |
| E1 0/199/201 characters | Type 0, 199, 201 chars; assert message text, focus, preserved text | testable, boundary exact |
| E2 no-match state | Paste the pinned 317-char benign fixture (now byte-identical in two locations), assert exact string + source pane intact | **testable, fully pinned (round-2 blocker closed)** |
| E3 no fabricated findings | Substring assertion on every quote, any input | testable |
| E4 17,891-word paste ≤10s + interactive | `corpus/microsoft.txt` named in the contract (17,891 words re-measured today); render ≤10s; control click during scan responds ≤500 ms | testable, input and criterion pinned |

Round-2 evaluator operationalizations (check 11 footer-scroll reading; the "deterministic" copy watch on the quoted source note — plain "fixed rules" would read better at build time, allowed as the builder's one A1 wording adjustment, not required) carry forward unchanged.

## Product value findings

- current workflow: Re-confirmed today: the target user clicks "I agree" blind (first-person HN 2021 account in `project/ideas.md`); the diligent alternative is reading 4,725–17,891 words by hand (`wc -w` re-run today across the six corpus policies: apple 8,647 / discord 9,769 / google 4,725 / microsoft 17,891 / spotify 6,814 / steam 7,726 = 24–90 min at 200 wpm); lawyer review costs "hundreds per review"; ToS;DR grades only its ~rated services and its document-analysis tool needs contributor login. The baseline is evidenced, not invented.
- representative case: A user pastes their own document — the full Discord ToS (9,769 words) — over the bundled example. I re-ran `node scripts/smoke-ruleset.ts` today: exit 0, Discord 24 findings, "every quote is verbatim at its recorded offsets", and the big-4 section directly asserts Discord ARB-1, CAW-1, IND-1, UNI-1, TRM-1; ARB-4 is backed by `evidence/ruleset-validation/report.md` and the round-1 findings.json tally (ARB-4×2). Contract check 4 names exactly these five IDs and the corpus path, forcing the evaluator to run the user's-own-document path, not the instant example. PASS.
- required capabilities: paste/load → deterministic client-side scan → ranked findings (severity word, rule name+ID, verbatim sentence, matched phrase, meaning, action line) → click-to-highlight in the user's own text → copy report → clear for the next document. Every capability is a named check; the engine behind them re-reproduced today (51 unique rule IDs counted; corpus scans run in milliseconds, so the 10 s budgets have ~100× headroom).
- observable payoff: Within seconds the user knows which rights-affecting clauses are in the exact document in front of them, each verifiable against their own text by one click. Spec falsification criteria and their coverage: fabricated quotes → check 1 + E3 substring assertions; >25% arguable-flag noise → measured 2.2% FP (3/135, all manually reviewed pre-build in `evidence/ruleset-validation/report.md`); slower than skimming → ≤10 s budgets in check 1 and E4. Standing caveat, unchanged: the noise rate is proven by pre-build validation over six policies, not by one runtime check; E3 forbids fabrication for any input, which bounds trust risk on unseen documents.
- next use or one-off payoff: One-shot in a single session (scan → click to verify → copy a plain-text report a colleague can read without the tool, check 5), and check 6 proves the next-document loop in the same session. No account, no state — and the UX contract says so on screen ("nothing is saved — refreshing clears it"). Payoff lands in the same session, as required for a one-off task.
- contract coverage: example/paste ingestion → checks 1, 4, E1; scan of the user's own document → check 4 (+ E4 on the now-named 17,891-word file); five-element ranked finding → checks 2, 9; verifiability (the differentiator) → checks 1, 3, 10, E3; no-match and short-input honesty → E1, E2 (fixture pinned, count now true); sharing artifact → check 5; next-document use → check 6; privacy promise → check 7; inspectability promise → check 8; legal-safety note → check 11; mobile leg of the task → check 10. The useful task (paste a real policy → see, verify and forward the flags) is fully exercised by named checks at both viewports; nothing in the mapped chain is unchecked, and the two round-1 scope holes (mobile, legal note) stay closed.

What would invalidate the proposed advantage (unchanged): findings the user cannot locate in their own text — prevented structurally (offset-indexed verbatim quotes, smoke-asserted today) and checked by E3; arguable-flag noise on unseen documents — bounded by the measured 2.2% and the quiet "Standard" lane; a payoff weaker than ToS;DR letter grades for rated services — the wedge (any text + verbatim evidence + inspectable rules + privacy) is exactly what checks 3, 7, 8, 10 demonstrate. The slice tests the promise, not a demo trick.

## Scope-cut review

Unchanged and still sound: the cut list (history, PDF export, i18n, diffing, server) touches none of the mapped checks. The risk-table fallback "cut the rule inspector" would remove check 8 only — supporting positioning, not the payoff path — and would require amending the "See the 51 rules" link and the source-note "51 rules" consistently if taken. No capability the representative case needs has been cut in favor of the instant example.

## First/result states, both viewports

Unchanged from round 2 and enforced: first state (1366x625) centered ≤720px column with heading, textarea, primary "Find the red flags" + quieter example button — fold owned by check 12. Report state (1366x625): summary bar, findings left / tinted source pane right, "Copy report" single primary — matches direction.md and the taste references. At 390x760: stacked summary → findings → source, full-width ≥44px primary, tap-to-scroll with highlight — owned by check 10.

## Truth review

Every quantitative statement in the contract, ux-contract, spec and claims ledger has now been independently measured by this evaluator at least once, and the contract's numbers were all re-measured today: 51 unique rule IDs; fixture exactly 317 characters with 0 findings (both copies byte-identical); microsoft.txt exactly 17,891 words; Discord 9,769 words with the five check-4 IDs reproduced; reading-time arithmetic (9,769 ÷ 200 → 49); 2.2% FP = 3/135 in report.md; claims ledger rows all point at reproducible commands or existing files. The single round-2 truth defect — the contract's own "377 characters" — is gone, and nothing else moved in the diff. truth=5 under the anchor: everything the contract asks the build to state or assert is real and re-verified. (Stage-5 copy watch, unchanged, not a contract defect: keep "tested against six real policies" adjacent to the "every … clause caught" pitch line so it reads exactly as evidenced.)

## Measurements

- `git show 47aa21e` — commit touches `contracts/slice.md` (the two approved edits only), `evaluation/bugs.md`, prior report/evidence files; `design/ux-contract.md` untouched; working tree clean vs HEAD.
- Fixture re-extraction: template literal in `scripts/smoke-ruleset.ts` = **317 characters**; `evidence/fixtures/benign-prose.txt` = **317 characters, byte-identical** to it. Saved: `evidence/contract-review-slice-r3/measurements.txt`.
- `wc -w` on all six corpus files: microsoft **17,891** (only file near 18k); apple 8,647 / discord 9,769 / google 4,725 / spotify 6,814 / steam 7,726. Saved: same file.
- Rule IDs in `src/engine/rules.ts`: **51 unique** (double-quote grep, `evidence/contract-review-slice-r3/smoke-and-rules.txt`).
- `node scripts/smoke-ruleset.ts` → SMOKE TEST PASSED, exit 0, incl. Discord big-4 assertions and benign 0-findings. Saved: `evidence/contract-review-slice-r3/smoke-and-rules.txt`.
- `python3 scripts/gate.py slice-review-digest` → `e6b2324b1effca03c43ecdc4bfb245d98a5767257a8f5b2955f78ebeb3d9fa98`, run twice, identical (round 1 `606fc311…`, round 2 `cb4ebc65…` — moved as required by the edit). Saved: `evidence/contract-review-slice-r3/digest.txt`.
- Not tested: every browser-side behaviour (rendering, fold, clipboard, network silence, timing, mobile) — the product is not built; that is exactly what these 16 checks will be executed against in the post-build slice evaluation.

## What to fix first

Nothing in the contract. Build against this text now:

1. Start the slice build against `contracts/slice.md` at digest `e6b2324b…` (record that digest so the post-build evaluator can prove the contract did not drift under it).
2. Human gate still open: `STATE.md` shows `human_approved_slice: no` — the pipeline requires the human's approval of this slice before the build runs long. Flag it, it is not a defect.
3. Build-time reminders already recorded (not defects): the "deterministic rules" wording in the quoted copy-report note may be requoted once, plainly, if the builder chooses — any change to that string must be a contract amendment before acceptance.

## Evidence

- `evidence/contract-review-slice-r3/measurements.txt` (fixture 317 chars + byte-identity check; corpus word counts; digest)
- `evidence/contract-review-slice-r3/smoke-and-rules.txt` (51 unique rule IDs; smoke rerun exit 0 incl. benign 0-findings and Discord big-4)
- `evidence/contract-review-slice-r3/digest.txt` (new digest, stable across two runs)
- `contracts/slice.md` commit `47aa21e` (read via `git show`; exactly two contract lines changed)
- `evidence/contract-review-slice-r2/*` (round-2 verification, still valid; `fixtures/benign-prose.txt` now cross-checked byte-identical)
- `evidence/ruleset-validation/report.md`, `findings.json`, `corpus/` (135/2.2% figures; six policies re-word-counted)
- `design/ux-contract.md`, `design/direction.md`, `project/spec.md`, `project/brief.md`, `project/claims.md`, `evaluation/bugs.md` (updated: round-2 P3 ticked after retest), `scripts/smoke-ruleset.ts`, `src/engine/rules.ts`, `STATE.md` (read-only)
