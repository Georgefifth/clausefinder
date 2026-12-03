# Claims ledger

Every number, benchmark, accuracy figure or "works with X" statement in the README, the Devpost text
or the video narration must have a row here. `python3 scripts/audit_claims.py` runs the evidence.
If you cannot write a row, you cannot make the claim.

Kind is one of: `cmd` (command that must exit 0), `file` (path that must exist), `url` (must return 200).

| Claim (exactly as written in public copy) | Evidence | Kind |
|---|---|---|
| 51 deterministic rules | `node scripts/smoke-ruleset.ts` exits 0 (asserts RULE_COUNT ≥ 50 and unique IDs) | cmd |
| 135 verified flags across six real policies | `evidence/ruleset-validation/report.md` (Results table: total 135) | file |
| 2.2% false positives | `evidence/ruleset-validation/report.md` (false-positive section: 3/135 = 2.2%) | file |
| every arbitration/indemnification/unilateral-change/termination clause caught | `evidence/ruleset-validation/report.md` (big-4 catch matrix: zero misses) | file |
| the ruleset was tested against six real policies: Apple, Discord, Google, Microsoft, Spotify, Steam | `evidence/ruleset-validation/corpus/` (six .txt files) | file |
| pasting the full Discord ToS yields findings for rules ARB-1, ARB-4, CAW-1, IND-1, TRM-1 | `node scripts/smoke-ruleset.ts` exits 0 (big-4 section asserts each) | cmd |
| ordinary prose produces no findings | `node scripts/smoke-ruleset.ts` exits 0 (benign-text check) | cmd |
