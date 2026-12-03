# Project memory


Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-03 Idea A (ClauseFinder) approved by human; brief stands as written in project/brief.md.
- 2026-12-03 Kill criterion PASSED before any UI: 51 deterministic regex rules (src/engine/rules.ts) + scan engine (src/engine/scan.ts) tested against 6 real policies (evidence/ruleset-validation/): 135 findings, 2.2% FP (kill threshold 25%), zero misses of existing arbitration/indemnity/unilateral-change/termination clauses. See evidence/ruleset-validation/report.md. (Post-benchmark-guard engine: 132 findings, 2.3% FP — the numbers in all public copy.)
- 2026-12-03 Design direction: product-grade (light, calm, ChatGPT/Kiro bar per taste/mine/mine.md). Single accent #7C4DFF for primary action only.
- 2026-12-03 Stack: Vite + React + TypeScript, plain CSS with design/tokens.css variables, lucide-react icons. No backend, no API keys, everything client-side.
- 2026-12-03 processes_user_input=true (users paste arbitrary text); gate 5 real-input fixtures = the validated 6-policy corpus already in evidence/ruleset-validation/corpus/.
- 2026-12-03 Stage 7 package complete: fields.md/checklist.md/bonus drafts + demo.mp4/thumbnail.png/5 gallery shots in submission/; gallery captured by evidence/scripts/capture-gallery.mjs (3:2, dpr2), thumbnail by evidence/scripts/make-thumbnail.mjs; all images VLM-reviewed PASS. Only human steps remain: YouTube upload, Devpost form, Submit, set human_submitted: yes. Do NOT submit or upload — human-only.

## Gotchas
- Web search is DOWN (HTTP 402 provider credit) — do not retry; use webfetch or curl.
- Public GitHub repo: https://github.com/Georgefifth/clausefinder (gh account Georgefifth, remote `origin`, branch master). Push after every passing contract; `repo_url` in project/config.json must stay reachable (gate 5 fresh-clone test clones it and requires HEAD == local HEAD).
- `pkill -f vite` kills your own shell (the pattern matches the bash cmdline) — kill by PID instead.
- Playwright's programmatic `.focus()` does NOT trigger `:focus-visible` in headless Chromium — use real Tab presses when testing focus rings (see evidence/scripts/verify-sprint-01-local.mjs).
- A vite dev server already running on :5173 from a previous session serves the same source dir with HMR; a second `npm run dev` silently moves to :5174. Check the port before probing.
- Node 22.22 runs .ts natively (type stripping) — no tsx needed for scripts; .ts imports must use explicit extensions and erasable-only syntax (no enums).
- curl to instagram.com/whatsapp.com returns a Meta bot-wall error page — use other policies for corpora/tests.
- JS regex lookbehind is fine in Node+V8 (used in LIC-3 for "non-sublicensable").
- Guard windows in scan.ts are 160 chars before / 80 after a match (locality matters; sentence-scope guards exist too, e.g. user-prohibition guards on LIC-3/LIC-4).
- Discord ToS text contains "IMPORTANT NOTE" with a zero-width char prefix — sentence trimming handles it.

## Commands that work
- Ruleset validation: `node scripts/validate-ruleset.ts` (reads evidence/ruleset-validation/corpus/*.txt, writes findings.json, prints every flag for review)
- Direction picker: `python3 scripts/pick_direction.py --domain "<words>" --seed clausefinder`, record with `--record <id>`
- Design lint: `python3 scripts/ui_lint.py --design-only`
- Sprint-01 keyboard/guard self-check: `node evidence/scripts/verify-sprint-01-local.mjs <url> [evidence-out-dir]` (8 checks: tab stops, Enter/Space jump, inner-btn single fire, drag-select guard, click regression, idempotency, tab order)
