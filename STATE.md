# State

- hackathon: devwoc
- url: https://devwoc.devpost.com/
- stage: 6
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: yes
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-04

## Handoff

Stages 0-5 done, all gates exit 0. Product frozen, deployed at https://devwoc.vercel.app (HEAD e90fa4a == public repo https://github.com/Georgefifth/clausefinder). Final evaluation: PASS (function 5, clarity 5, design 4, originality 4, craft 5, truth 4; stranger test 7.7 s, 0 hesitations; hostile battery green) — evaluation/final-round-1.md. Fresh-clone test ok on the current commit. Fixtures 8/8, pre-mortem 14/14 testable, pitch rehearsal: every pitch claim verified live. Evaluator's advice: record the video off the 7.7-second stranger path (example -> arbitration clause verified verbatim). NEXT: stage 6 demo video with /home/yap/tools/demo-recorder (director-kit branch — kit/tts-prep.py, kit/retime-clips.mjs, kit/remotion/, kit/verify-demo.mjs). VULTR_INFERENCE_API_KEY / DASHSCOPE_API_KEY / DASHSCOPE_REGION are exported; Remotion 4 already in /home/yap/tools/demo-recorder/node_modules (symlink for rendering). Video ≤180 s, ≥50% live product, first live beat ≤45 s (unless preset: editorial-classic), ≥1280px wide, must render to submission/assets/demo.mp4. Gotcha: fresh_clone_test.sh orphans a vite child on /tmp port 5173 — kill `pgrep -f '^node /tmp'` processes before re-running it or the next run fails to bind. Deadline 2026-12-04 17:00 EST; video in the morning, submission package by 14:00 EST.

Engine: 51 rules in src/engine/rules.ts (132 findings on 6 real policies, 2.3% FP, big-4 all caught; evidence/ruleset-validation/report.md incl. post-benchmark addendum). Commands that work: `npm test` (smoke), `node scripts/validate-ruleset.ts`, `python3 scripts/gate.py 3`. Web search is down (HTTP 402); use webfetch/curl.
## Log
- 2026-12-04 stage 5: fresh-clone test ok on the public repo end-to-end (clone/install/build/start/probe); 8/8 fixtures re-run on live, counts refreshed to the post-guard engine (Discord 22, Microsoft 27); pre-mortem — 14 judge-failure modes tested incl. clipboard-denied ("Copy failed", no crash) and fonts-blocked (system fallback); pitch rehearsal — every project/pitch.md claim verified on live, stale numbers aligned (132/2.3%); final evaluation PASS (function 5, clarity 5, design 4, originality 4, craft 5, truth 4; stranger 7.7 s / 0 hesitations / 0 wrong clicks; hostile battery green incl. offline, throttled network, double-click, refresh mid-report); its one P3 (stale spec.md numbers) fixed. Gate 5: exit 0.

- 2026-12-04 stage 4: sprint-01 built-out per human guidance (keyboard parity on FindingCard + public repo). Round-1 FAIL (deliverables absent, P1 repo missing), then fix built+deployed: article cards tabIndex/Enter/Space with currentTarget guard + focus-visible ring (all 8 checks pass live); public repo https://github.com/Georgefifth/clausefinder pushed clean (fresh clone: zero secrets/.env, build OK, HEAD match), repo_url set; production redeployed, probe clean. Round-2 PASS (function 4, clarity 5, design 4, originality 4, craft 5, truth 5; p0=p1=0; stranger PASS; product use PASS); both open P3s closed, bugs ledger 0 open. Gate 4: exit 0.

- 2026-12-04 stage 3: slice built, QA'd and deployed to https://devwoc.vercel.app. Kill-criterion engine wired into Vite+React+TS UI; specialist review PASSED (functional+visual); competitor-UX benchmark ours 4/4/5/5 vs ToS;DR 3/3/3/2 (baseline->retest fixes: announcement-card guards, paste feedback, fold fit); slice evaluation round 1 PASS, all 6 findings fixed, round 2 PASS (clarity 5, design 4, truth 5, stranger 0 hesitations) + selection-guard fix redeployed. Gate 3: exit 10, waiting for human slice approval.

- 2026-12-03 stage 1: evidence-first discovery → shortlisted Idea A (ClauseFinder, ToS red-flag scanner) and documented rejections (BasketPrint needs-validation, med-interactions, LLM wrappers) in project/ideas.md; independent cross-check by Qwen3.8 Flash Next wrote evaluation/idea-cross-check.md (A: supported with positioning rewrites applied; B: needs validation → moved to rejections). Gate 1: exit 10 waiting for human idea choice.
- 2026-12-03 stage 2: kill criterion validated FIRST (51-rule deterministic ruleset vs 6 real policies: 135 findings, 2.2% FP, all big-4 catches; evidence/ruleset-validation/report.md, smoke test exits 0). Spec + product-grade design direction + tokens + UX contract + slice contract + pitch written; evaluator contract review passed in 3 rounds (final PASS, digest e6b2324b…, product value PASS). Gate 2: exit 0.
