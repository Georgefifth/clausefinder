# Evaluation: contract-review-slice round 2

- contract: contract-review-slice
- round: 2
- reviewed slice digest: cb4ebc65c2092dbbc4fe938fc31d5965888162703af45c05c288845550d2ac3a
- verdict: FAIL
- product value: PASS
- scores: function=n/a clarity=n/a design=n/a originality=n/a craft=n/a truth=3
- p0: 0
- p1: 0
- p2: 0
- p3: 1
- stranger_test: n/a
- builder_model: not recorded in STATE.md (stage-2 builder session)
- evaluator_model: vultr/qwen3.8-flash-next (fresh session)

Round-2 pre-build re-review of the amended `contracts/slice.md` + `design/ux-contract.md` (no product exists yet; `live_url` in `project/config.json` is empty, so no browser probing was possible or required; product scores remain n/a). All seven round-1 defects (2 P2 missing checks, 5 P3 tightenings) are genuinely fixed in the text — I verified each against the diff `77a6251..HEAD` and against the files themselves, and the optional polish was applied too. The digest changed as required: round 1 `606fc31135f5f5774bc9ff402d9c930ecbb1ad5f6a9297f94d866ada39894e3f` → now `cb4ebc65c2092dbbc4fe938fc31d5965888162703af45c05c288845550d2ac3a`. The verdict is FAIL for one reason only: the pinned no-match fixture carries a wrong character count ("377 characters"; the fixture is exactly 317). That miscount is mine from round 1, transcribed verbatim by the builder — which does not make it acceptable in an acceptance contract. It is a five-second fix; after it the digest changes again, so a short round 3 is required to approve the final text.

## Defects first

1. **P3 — Edge case 2 pins the benign fixture with a false number.** `contracts/slice.md` line 26 says: `the "winter market" prose in scripts/smoke-ruleset.ts, 377 characters, 0 engine findings`. I extracted the exact template-literal string from the file today: it is **317 characters**, not 377 (verified by Node extraction, `evidence/contract-review-slice-r2/fixture-and-counts.txt`; the string is unchanged since its creation in commit `77a6251`). The substance of the check is unaffected — the fixture is uniquely identified by name and file path, its 0-findings claim reproduces (smoke rerun exit 0), and 317 > 200 keeps it above the input floor — but an acceptance contract must not state a number that fails verification. A post-build evaluator who measures the fixture will find 377 ≠ 317 and cannot tick the box cleanly. Root cause: my own round-1 A3 rewrite miscounted; the builder copied it faithfully. Exact rewrite: in `contracts/slice.md` Edge case 2 replace `377 characters` with `317 characters`. (`design/ux-contract.md` does not mention the fixture; no other file needs this fix.) That single edit is the only thing standing between this contract and approval.

## Round-1 fix verification (every item, against the amended text)

| R1 defect | Required fix | Where applied | Verified |
|---|---|---|---|
| P2-1 no mobile check | M1 check text, verbatim | contracts/slice.md line 20 | YES — check reads exactly the round-1 M1 text (390x760, tap → scroll + highlight in stacked source pane, no horizontal scroll, primary buttons ≥44px); consistent with ux-contract §Mobile (48px primary ≥ 44px floor) |
| P2-2 "not legal advice" unchecked | M2 check text, verbatim | contracts/slice.md line 21; ux-contract glossary line added (`Not legal advice.` / persistent footer line) | YES — and it is now mutually reinforcing with A1: the quoted copy-report note ends "Not legal advice." so checks 5 and the new check corroborate each other |
| A1 source-note string | quote exact text in check 5 | contracts/slice.md line 15 | YES — `'Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.'`; the "51" matches the engine (RULE_COUNT 51 re-counted today) |
| A2 exact threshold | "fewer than 200 characters" in both files | contracts/slice.md line 25; design/ux-contract.md States row | YES — both files amended; evaluator now tests 0 / 199 / 201 |
| A3 pin no-match fixture | name the winter-market fixture | contracts/slice.md line 26 | YES, except the character count (defect 1) |
| A4 reading-time formula | words ÷ 200 wpm, rounded, word count shown | contracts/slice.md line 19 | YES — formula stated; glossary example recomputed: 9,769 ÷ 200 = 48.845 → 49 ✓ |
| A5 interactivity criterion | click responds ≤500 ms, Playwright | contracts/slice.md line 28 | YES — measurable as written |
| Optional: rule IDs in check 4 | name 5 IDs | contracts/slice.md line 14 | YES — ARB-1, ARB-4, CAW-1, IND-1, TRM-1; each independently backed (ARB-4 was the only one the smoke test does not assert directly — confirmed in `evidence/ruleset-validation/report.md` line 55 "ARB-4, high" and my r1 `findings.json` tally of ARB-4×2 for Discord) |
| Optional: 1366x625 fold check | heading + textarea + both buttons above fold | contracts/slice.md line 22 | YES — closes the round-1 "tall textarea at 625px height" risk with a crisp pass/fail |
| UX: nothing-saved sentence | one UI sentence on non-persistence | ux-contract glossary privacy row | YES — "Your text never leaves this tab, and nothing is saved — refreshing clears it." Check 7's privacy wording still matches |
| Claims ledger rows | fill `project/claims.md` | project/claims.md | YES — 7 rows; I executed/verified every pointer: the two `cmd` rows match today's smoke output (51 rules; Discord ARB-1/CAW-1/IND-1/UNI-1/TRM-1 asserted; benign 0 findings) and the `file` rows exist with the cited figures (report.md line 25 total 135; line 27 "3/135 = 2.2%"; six corpus files present) |

## Contract checks (testability verdict per line, amended text)

| Check | Verifiable how | Verdict |
|---|---|---|
| 1 example → report ≤10s, verbatim | Playwright: click, timestamp render; every displayed quote `includes()` the textarea value | testable |
| 2 five elements per finding | DOM: severity word ∈ {Serious, Worth knowing, Standard}, `XXX-N · Name`, quote, meaning, action | testable |
| 3 click → scroll + highlight (desktop) | Playwright: click card; highlighted node exists and is in viewport | testable |
| 4 own paste (full Discord ToS) recomputes | Set textarea from `corpus/discord.txt`; assert the 5 named rule IDs; engine side independently reproduced by me today (smoke rerun + r1 tally) | testable, IDs pinned |
| 5 Copy report → clipboard + confirmation | Playwright `clipboard-read`; diff per-finding fields; **diff the trailing note against the now-quoted exact string**; button state | testable, string pinned |
| 6 clear → rescan → old findings gone | Ctrl+A, Delete, paste new text, assert old rule IDs absent | testable |
| 7 privacy claim on page + no upload | String check + network capture: no request body/query contains a nonce from the pasted text | testable |
| 8 "See the 51 rules" inspector | Assert 51 cards; every ID in `src/engine/rules.ts` in DOM (51 re-confirmed today) | testable |
| 9 summary counts + reading time | Compare counts to cards; compare minutes to words ÷ 200 rounded; word count shown | testable, formula pinned |
| 10 mobile 390x760 tap-scroll | Playwright at 390x760: tap card, assert scroll + highlight in stacked source; `scrollWidth ≤ clientWidth`; primary button height ≥44 | testable (was the r1 hole) |
| 11 visible "not legal advice" in all 3 states + copy text | DOM per state + clipboard diff | testable (was the r1 hole); operationalization below |
| 12 fold at 1366x625 | Playwright: heading, textarea and both buttons' rects fully within viewport | testable |
| E1 0/199/201 characters | Type 0, 199, 201 chars; assert message text, focus, preserved text | testable, boundary exact |
| E2 no-match state | Paste pinned fixture, assert exact string + source pane intact | testable once the 377→317 correction lands (defect 1) |
| E3 no fabricated findings | Substring assertion on every quote, any input | testable |
| E4 18k-word paste ≤10s + interactive | `corpus/microsoft.txt` (17,891 words — the only ~18k file; recommended that the post-build evaluator name it); render ≤10s; a control click during scan responds ≤500 ms | testable, criterion operational |

Evaluator operationalizations (recorded so these lines cannot be argued at acceptance time; not defects):
- Check 11 "visible … on the page": the line is rendered as normal visible text in all three states (it may sit in a footer requiring scroll — the evaluator scrolls; `display:none`/`aria-hidden`/tooltip-only = FAIL). Direction places the privacy line below the fold on landing, so "on the page", not "above the fold", is the correct reading; check 12 separately owns the fold.
- E4 input: `evidence/ruleset-validation/corpus/microsoft.txt` (17,891 words) is the designated "full 18,000-word policy". Optional (may ride along with the defect-1 edit): name the path in the contract; it is unambiguous either way because no other corpus file is near 18k.
- Copy watch (build-time, not contract): the quoted source note uses "deterministic", borderline jargon in user-facing text; A1 allowed the builder one wording adjustment — plain "fixed rules" or similar would satisfy the plain-language rule. Not required to pass.

## Product value findings

- current workflow: Re-verified today against `project/ideas.md` evidence (fetched links, cross-checked at stage 1): people click "I agree" blind (first-person HN 2021 account); the diligent read the document by hand — the six corpus policies measure 4,725–17,891 words (`wc -w` re-run today: apple 8,647 / discord 9,769 / google 4,725 / microsoft 17,891 / spotify 6,814 / steam 7,726 = 24–90 min at 200 wpm); lawyers cost "hundreds per review"; ToS;DR grades only ~rated services and its document-analysis tool needs contributor login. The baseline is evidenced, not invented.
- representative case: A user pastes the full Discord ToS (9,769 words) over the example. I re-ran `node scripts/smoke-ruleset.ts` today: exit 0, "discord.txt: at least 5 findings (found 24)", "every quote is verbatim at its recorded offsets", and the big-4 section now asserts Discord ARB-1, CAW-1, IND-1, UNI-1, TRM-1 directly (`evidence/contract-review-slice-r2/smoke-ruleset-rerun.txt`); ARB-4 confirmed via report.md line 55 and my r1 findings.json tally (ARB-4×2). Contract check 4 names exactly these five IDs, so the evaluator is forced to run the user's own-document path, not the bundled excerpt. PASS.
- required capabilities: paste/load → deterministic client-side scan → ranked findings (severity word, rule name+ID, verbatim sentence, matched phrase, meaning, action) → click-to-highlight in the user's own text → copy report → clear for next document. All in the contract; engine reproduces today (51 unique rule IDs re-counted; scans run in ms, giving the 10s budgets ~100x headroom).
- observable payoff: In seconds the user learns which rights-affecting clauses are in the exact document in front of them, each checkable against their own text. Falsification criteria from the spec and their coverage: fabricated quotes → check 1 + E3 substring assertions; >25% noise → measured 2.2% FP (3/135) with all 135 manually reviewed pre-build (residual risk is UI-side rendering, covered by checks 2–3); slower than skimming → ≤10s budgets in checks 1 and E4. Caveat unchanged from r1: the noise rate is proven by pre-build validation across six policies, not by any single runtime check; E3 forbids fabrication for any text, which bounds the trust risk for unseen documents.
- next use or one-off payoff: One-shot in a single session (scan → click to verify → copy), plus a forwardable plain-text artifact (check 5) readable by a colleague without the tool. No account, no state — and the UX contract now says so on screen ("nothing is saved — refreshing clears it"), converting the privacy property into a designed message rather than an implicit one. Payoff lands in the same session, as required for a one-off task.
- contract coverage: example/paste ingestion → checks 1, 4, E1; scan of the user's own document → check 4 (+ E4 at 17,891 words); five-element ranked finding → checks 2, 9; verifiability (the differentiator) → checks 1, 3, 10, E3; sharing artifact → check 5; next-document use → check 6; privacy promise → check 7; inspectability promise → check 8; legal-safety note → check 11; mobile leg of the task → check 10. The useful task (paste a real policy → see, verify and forward the flags) is now fully exercised by named checks at both viewports; nothing in the mapped chain is unchecked.

What would invalidate the proposed advantage (unchanged): findings the user cannot locate in their own text — prevented structurally (offset-indexed verbatim quotes, smoke-asserted) and checked by E3; arguable-flag noise on unseen documents — bounded by the measured 2.2% and the quiet "Standard" lane; a payoff weaker than ToS;DR letter grades for rated services — the wedge (any text + verbatim evidence + inspectable rules + privacy) is exactly what checks 3, 7, 8, 10 demonstrate. The slice tests the promise, not a demo trick.

## Scope-cut review

No change since round 1 and still sound: the cut list (history, PDF export, i18n, diffing, server) touches none of the mapped checks. The risk-table fallback "cut the rule inspector, keep the core loop" would remove check 8 only — supporting positioning, not the payoff path — but then the "See the 51 rules" link and the source-note "51 rules" mention must be amended consistently if taken. No capability the representative case needs has been cut in favor of the instant example: check 4 runs the user's own full document independently of the excerpt.

## First/result states, both viewports

First state (1366x625): centered ≤720px column — headline, one supporting sentence, textarea, primary "Find the red flags" + quieter example button; privacy line, rules link and footer note below the fold; matches the ChatGPT centered-input reference, and the round-1 fold risk is now an acceptance line (check 12). Report state (1366x625): summary bar across the top, findings left / tinted source pane right, "Copy report" as the single primary — matches the Kiro tint-container reference and direction.md's signature verbatim-quote card. At 390x760: stacked order summary → findings → source, full-width primary, tap-to-scroll with ~2s highlight, ≥44px targets — now enforced by check 10, so the mobile promise can no longer silently miss the build.

## Truth review

Re-verified every quantitative statement today: 51 rules (counted in `src/engine/rules.ts`); six corpus files with exact word counts (match spec and contract wording); Discord 24 findings with the five IDs named in check 4; benign prose → 0 findings, exactly 317 characters; 2.2% FP = 3/135 in report.md; reading-time arithmetic (9,769 ÷ 200 → 49). The round-1 watch item is resolved: `project/claims.md` now carries 7 rows and every pointer executes or exists as cited. One truth defect remains, in the contract itself: the "377 characters" figure (defect 1) — hence truth=3 under the "everything shown is real" anchor; it becomes a clean 4–5 after the one-word fix (the claims ledger itself is already at anchor-5 quality). Stage-5 copy watch (not a contract defect): the pitch line "every arbitration/indemnity/unilateral-change/termination clause caught" is proven zero-miss across the six validated policies; public copy should keep the "tested against six real policies" scoping adjacent to it so the claim reads exactly as evidenced.

## Measurements

- `python3 scripts/gate.py slice-review-digest` → `cb4ebc65c2092dbbc4fe938fc31d5965888162703af45c05c288845550d2ac3a` (round 1: `606fc311…` — changed, as required by the amendments; digest covers brief, spec, direction, ux-contract, slice.md). Saved: `evidence/contract-review-slice-r2/digest.txt`.
- `node scripts/smoke-ruleset.ts` → SMOKE TEST PASSED, exit 0, including the big-4 Discord assertions. Saved: `evidence/contract-review-slice-r2/smoke-ruleset-rerun.txt`.
- Benign fixture exact length: **317 characters** (Node template-literal extraction), 0 engine findings; rule IDs in `rules.ts`: 51 unique; 9,769 ÷ 200 = 48.845 → 49. Saved: `evidence/contract-review-slice-r2/fixture-and-counts.txt`.
- Amendment diff (`77a6251..HEAD`, contracts + ux-contract): `evidence/contract-review-slice-r2/fix-verification.diff`.
- Not tested: every browser-side behaviour (rendering, fold, clipboard, network silence, timing, mobile) — the product is not built; that is exactly what the amended contract will be executed against in the post-build slice evaluation.

## What to fix first

1. `contracts/slice.md` Edge case 2: `377 characters` → `317 characters` (only remaining blocker). Optionally fold in the E4 corpus path and, if you want plainer copy, the one-time requote of the source note — all in the same edit.
2. Re-run `python3 scripts/gate.py slice-review-digest` and `/hack-review contract slice` for a short round 3 (the edit changes the digest; a PASS this round would be invalidated by the fix anyway). Expect round 3 to be a diff check of one number plus digest re-recording — everything else is already approved in substance.
3. Then build against the amended contract; per the pipeline, the human also still owes `human_approved_slice` before the build runs long.

## Evidence

- `evidence/contract-review-slice-r2/digest.txt` (new digest vs round-1 digest, covered files)
- `evidence/contract-review-slice-r2/fix-verification.diff` (full amendment diff verified line by line)
- `evidence/contract-review-slice-r2/fixture-and-counts.txt` (fixture = 317 chars; 51 rule IDs; reading-time arithmetic)
- `evidence/contract-review-slice-r2/smoke-ruleset-rerun.txt` (engine rerun incl. big-4 Discord assertions, exit 0)
- `evidence/contract-review-slice-r1/*` (round-1 engine rerun, Discord ID tally, corpus word counts, rule count — still valid, files unchanged)
- `evidence/ruleset-validation/report.md`, `findings.json`, `corpus/` (135/2.2% figures and six policies re-checked)
- `contracts/slice.md`, `design/ux-contract.md`, `design/direction.md`, `project/spec.md`, `project/brief.md`, `project/claims.md`, `project/pitch.md`, `project/config.json`, `STATE.md`, `scripts/smoke-ruleset.ts`, `src/engine/rules.ts`, `evaluation/bugs.md`, `pipeline/templates/evaluation-report.md`, `scripts/gate.py` (read-only)
