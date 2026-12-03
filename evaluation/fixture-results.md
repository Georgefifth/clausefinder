# Fixture results

Re-run in full on the deployed build (https://devwoc.vercel.app, HEAD pushed to https://github.com/Georgefifth/clausefinder) on 2026-12-04 during the Stage 5 review — `node evidence/scripts/run-fixtures-live.mjs` writes raw measurements to `evidence/eval/final-fixtures/fixtures-live-rerun.json`. Engine-side results are asserted by `npm test` (`scripts/smoke-ruleset.ts`, exit 0). The first run (2026-12-03, pre-benchmark-guard engine) is preserved in git history; finding counts changed slightly when the Stage 3 benchmark fixes added guards (Discord 24→22, Microsoft 28→27) — the rows below are the current engine's output.

| # | input | observed result | verdict |
|---|---|---|---|
| case 1 — Discord ToS (9,769 words) | pasted into the app over the example | 22 findings in ~1.0 s end-to-end; all five expected rules present (ARB-1, ARB-4, CAW-1, IND-1, TRM-1); first quote verified verbatim in the source pane; summary "about 49 minutes · 9,769 words" | PASS |
| case 2 — Microsoft Services Agreement (17,891 words) | pasted into the app | 27 findings in ~1.4 s (largest paste, still instant); binding arbitration (ARB-1) and individual-claims-only (CAW-2) caught; page interactive during the scan | PASS |
| case 3 — Steam Subscriber Agreement (7,726 words) | pasted into the app | 24 findings in ~0.75 s; unilateral amendment "at any time" (UNI-1) and termination without notice (TRM-2) caught | PASS |
| case 4 — Spotify Terms of Use (6,814 words) | pasted into the app | 22 findings in ~0.7 s; the 1-year claim deadline (LIA-5), trial-converts-to-paid (TRI-1) and moral-rights waiver (MRL-1) caught | PASS |
| case 5 — Apple Media Services ToS (8,647 words) | pasted into the app | 27 findings in ~0.7 s; indemnification (IND-1) and the perpetual royalty-free content licence (LIC-1) caught | PASS |
| case 6 — Google ToS (4,725 words) | pasted into the app | 10 findings in ~0.8 s; exclusive venue "resolved exclusively in the courts of Santa Clara County" (VEN-1) and the US$500 liability cap (LIA-2) caught | PASS |
| case 7 — negative: benign prose (317 characters) | pasted into the app | "No red flags found in this text." — clean empty state, zero cards, full text still in the source pane; engine produces 0 findings (asserted in npm test) | PASS |
| case 8 — edge: 11-character paste | typed into the input | "Paste the terms of service you want to check — at least a few sentences." shown; cursor back in the field; the typed text preserved | PASS |

No fixture failures. Every positive case's findings were reviewed individually during ruleset validation (132 verified flags across the six policies, 2.3% false positives; `evidence/ruleset-validation/report.md` including the post-benchmark addendum).
