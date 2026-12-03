# Bugs

Filed by the evaluator. The builder fixes them and ticks the box only after the evaluator re-tests.
P0 = core flow broken or data lost. P1 = a first-time user gets stuck or misled. P2 = rough edge. P3 = polish.
Format: `- [ ] P1 short title | how to reproduce | evidence file`

- [x] P2 slice contract has no mobile (390px) check though ux-contract §Mobile promises tap-to-scroll, stacked panes, 44px targets | add the exact check text in evaluation/contract-review-slice.md (M1) to contracts/slice.md | evaluation/contract-review-slice.md, design/ux-contract.md §Mobile — retested r2: fixed, contracts/slice.md line 20
- [x] P2 "not legal advice" note is declared in scope by contracts/slice.md line 29 but no check verifies it | add the check text in evaluation/contract-review-slice.md (M2) | evaluation/contract-review-slice.md — retested r2: fixed, contracts/slice.md line 21 + ux-contract glossary row
- [x] P3 Copy-report "source note" has no specified text (check 5) | apply rewrite A1 (quote the exact note string in the contract) | evaluation/contract-review-slice.md — retested r2: fixed, exact string quoted in contracts/slice.md line 15
- [x] P3 "~200 characters" input threshold is fuzzy (Edge case 1) | apply rewrite A2 (exact threshold in contract + ux-contract; test 0/199/201) | evaluation/contract-review-slice.md — retested r2: fixed, "fewer than 200 characters" in both files
- [x] P3 no-match edge case names no input fixture (Edge case 2) | apply rewrite A3 (pin the engine-verified winter-market fixture from scripts/smoke-ruleset.ts) | evaluation/contract-review-slice.md, scripts/smoke-ruleset.ts — retested r2: fixture pinned; but the quoted length is wrong — see new P3 below
- [x] P3 reading-time-saved formula is only implied (check 9) | apply rewrite A4 (words ÷ 200 wpm, rounded, show word count) | evaluation/contract-review-slice.md — retested r2: fixed, contracts/slice.md line 19; arithmetic re-verified
- [x] P3 "without the page freezing" has no operational criterion (Edge case 4) | apply rewrite A5 (click responds within 500 ms during scan, Playwright) | evaluation/contract-review-slice.md — retested r2: fixed, contracts/slice.md line 28
- [ ] P3 contracts/slice.md Edge case 2 says the "winter market" fixture is "377 characters"; the fixture in scripts/smoke-ruleset.ts is exactly 317 characters (round-1 evaluator miscount, copied verbatim into the contract) | change "377 characters" to "317 characters" in contracts/slice.md Edge case 2, then re-run the digest and /hack-review contract slice for round 3 | evidence/contract-review-slice-r2/fixture-and-counts.txt, evaluation/contract-review-slice.md
