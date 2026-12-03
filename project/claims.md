# Claims ledger

Every number, benchmark, accuracy figure or "works with X" statement in the README, the Devpost text
or the video narration must have a row here. `python3 scripts/audit_claims.py` runs the evidence.
If you cannot write a row, you cannot make the claim.

Kind is one of: `cmd` (command that must exit 0), `file` (path that must exist), `url` (must return 200).

| Claim (exactly as written in public copy) | Evidence | Kind |
|---|---|---|
| 51 deterministic rules | node scripts/smoke-ruleset.ts | cmd |
| 132 verified flags across six real policies | evidence/ruleset-validation/report.md | file |
| 2.3% false positives | evidence/ruleset-validation/report.md | file |
| every arbitration/indemnification/unilateral-change/termination clause caught | evidence/ruleset-validation/report.md | file |
| the ruleset was tested against six real policies: Apple, Discord, Google, Microsoft, Spotify, Steam | evidence/ruleset-validation/corpus | file |
| pasting the full Discord ToS yields findings for rules ARB-1, ARB-4, CAW-1, IND-1, TRM-1 | node scripts/smoke-ruleset.ts | cmd |
| ordinary prose produces no findings | node scripts/smoke-ruleset.ts | cmd |
| the ruleset's kill threshold was 25% false positives — validation measured 2.3% | evidence/ruleset-validation/report.md | file |
| pasting the full Discord Terms of Service returns 22 findings | evaluation/fixture-results.md | file |
| pasting Steam's Subscriber Agreement (7,726 words) catches the unilateral-change rule (UNI-1) and termination without notice (TRM-2) | evaluation/fixture-results.md | file |
| nothing you paste leaves the browser tab — no uploads, no accounts, no API keys, no analytics | evidence/eval/slice-r2/desktop-r2-results.json | file |
| no AI model calls and no backend — the scan is a deterministic ruleset running client-side | src/engine/rules.ts | file |
| a 9,769-word policy takes about 49 minutes to read at 200 words per minute — the report shows the reading time it saves | evidence/eval/final-fixtures/fixtures-live-rerun.json | file |
| the example report appears in under three seconds — measured at 291 ms on a cold load | evidence/eval/final-fixtures/pitch-rehearsal.json | file |
| the largest policy in the validation corpus, Microsoft's Services Agreement, is 17,891 words | evaluation/fixture-results.md | file |
| the demo video runs about 117 seconds | evidence/demo-verify/verification.json | file |

