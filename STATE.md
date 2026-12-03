# State

- hackathon: devwoc
- url: https://devwoc.devpost.com/
- stage: 3
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-03

## Handoff

Stages 0–2 done; gate 2 exit 0. Idea A (ClauseFinder) spec'd with a validated engine: 51 deterministic rules in `src/engine/rules.ts` (+ `src/engine/scan.ts`) tested against 6 real policies BEFORE any UI — 135 findings, 2.2% false positives (kill criterion was 25%), zero misses of existing arbitration/indemnity/unilateral-change/termination clauses. Evidence: `evidence/ruleset-validation/report.md`; regression-locked by `node scripts/smoke-ruleset.ts` (exit 0). The evaluator approved the slice contract (3 rounds; final verdict PASS, digest `e6b2324b…`, truth 5, product value PASS) — report in `evaluation/contract-review-slice.md`. Design direction: product-grade (light, calm, ChatGPT/Kiro bar), tokens in `design/tokens.css`, UX contract in `design/ux-contract.md`, contract in `contracts/slice.md` (15 checks + 4 edge cases, all Given/When/Then).

Next: stage 3 (build the slice). Stack per spec: Vite + React + TypeScript at repo root, plain CSS from design/tokens.css, lucide-react icons, no backend/keys/uploads. The slice MUST satisfy every check in contracts/slice.md — including 390x760 mobile tap-to-scroll, the visible "not legal advice" line in all states, copy-report with the exact source-note string, 1366x625 fold, and the privacy/no-network claim. Build against contract digest `e6b2324b…`. Auto-deploy to Vercel is pre-authorized from Stage 3 onward (set `live_url` in project/config.json). After the build passes local checks, `/hack-review slice` (evaluator subagent) grades it; `human_approved_slice` flips only after the human sees the slice. Time budget: deadline 2026-12-04 17:00 EST. Web search is down (HTTP 402); use webfetch/curl.

## Log

- 2026-12-03 stage 1: evidence-first discovery → shortlisted Idea A (ClauseFinder, ToS red-flag scanner) and documented rejections (BasketPrint needs-validation, med-interactions, LLM wrappers) in project/ideas.md; independent cross-check by Qwen3.8 Flash Next wrote evaluation/idea-cross-check.md (A: supported with positioning rewrites applied; B: needs validation → moved to rejections). Gate 1: exit 10 waiting for human idea choice.
- 2026-12-03 stage 2: kill criterion validated FIRST (51-rule deterministic ruleset vs 6 real policies: 135 findings, 2.2% FP, all big-4 catches; evidence/ruleset-validation/report.md, smoke test exits 0). Spec + product-grade design direction + tokens + UX contract + slice contract + pitch written; evaluator contract review passed in 3 rounds (final PASS, digest e6b2324b…, product value PASS). Gate 2: exit 0.
