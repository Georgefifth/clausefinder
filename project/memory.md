# Project memory


Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-03 Idea A (ClauseFinder) approved by human; brief stands as written in project/brief.md.
- 2026-12-03 Kill criterion PASSED before any UI: 51 deterministic regex rules (src/engine/rules.ts) + scan engine (src/engine/scan.ts) tested against 6 real policies (evidence/ruleset-validation/): 135 findings, 2.2% FP (kill threshold 25%), zero misses of existing arbitration/indemnity/unilateral-change/termination clauses. See evidence/ruleset-validation/report.md.
- 2026-12-03 Design direction: product-grade (light, calm, ChatGPT/Kiro bar per taste/mine/mine.md). Single accent #7C4DFF for primary action only.
- 2026-12-03 Stack: Vite + React + TypeScript, plain CSS with design/tokens.css variables, lucide-react icons. No backend, no API keys, everything client-side.
- 2026-12-03 processes_user_input=true (users paste arbitrary text); gate 5 real-input fixtures = the validated 6-policy corpus already in evidence/ruleset-validation/corpus/.

## Gotchas
- Web search is DOWN (HTTP 402 provider credit) — do not retry; use webfetch or curl.
- Node 22.22 runs .ts natively (type stripping) — no tsx needed for scripts; .ts imports must use explicit extensions and erasable-only syntax (no enums).
- curl to instagram.com/whatsapp.com returns a Meta bot-wall error page — use other policies for corpora/tests.
- JS regex lookbehind is fine in Node+V8 (used in LIC-3 for "non-sublicensable").
- Guard windows in scan.ts are 160 chars before / 80 after a match (locality matters; sentence-scope guards exist too, e.g. user-prohibition guards on LIC-3/LIC-4).
- Discord ToS text contains "IMPORTANT NOTE" with a zero-width char prefix — sentence trimming handles it.

## Commands that work
- Ruleset validation: `node scripts/validate-ruleset.ts` (reads evidence/ruleset-validation/corpus/*.txt, writes findings.json, prints every flag for review)
- Direction picker: `python3 scripts/pick_direction.py --domain "<words>" --seed clausefinder`, record with `--record <id>`
- Design lint: `python3 scripts/ui_lint.py --design-only`
