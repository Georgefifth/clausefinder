# Fixture results

All rows measured on the deployed build (https://devwoc.vercel.app) and the local dev server on 2026-12-03. Engine-side results are asserted by `npm test` (`scripts/smoke-ruleset.ts`, exit 0). UI-side results are from Playwright runs (`evidence/slice/use-case-run.txt`, `evidence/review/inputs/findings.md`).

| case | input | observed result | verdict |
|---|---|---|---|
| case 1 — Discord ToS (9,769 words) | pasted into the app over the example | 24 findings (15 Serious, 6 Worth knowing, 3 Standard) in ~200 ms; all five expected rules present (ARB-1, ARB-4, CAW-1, IND-1, TRM-1); 24/24 quotes verbatim at their offsets; click-to-highlight verified; summary "about 49 minutes · 9769 words" | PASS |
| case 2 — Microsoft Services Agreement (17,891 words) | pasted into the app | 28 findings (9 Serious) in ~21 ms engine time; binding arbitration (ARB-1) and individual-claims-only (CAW-2) caught; page interactive during the scan (synchronous scan < 500 ms) | PASS |
| case 3 — Steam Subscriber Agreement (7,726 words) | pasted into the app | 24 findings (7 Serious); unilateral amendment ("amend … unilaterally at any time") and termination without notice ("not required to provide you notice before terminating") caught | PASS |
| case 4 — Spotify Terms of Use (6,814 words) | pasted into the app | 22 findings (7 Serious); the 1-year claim deadline (LIA-5), trial-converts-to-paid (TRI-1, "authorise Spotify to automatically charge you") and moral-rights waiver (MRL-1) caught | PASS |
| case 5 — Apple Media Services ToS (8,647 words) | pasted into the app | 27 findings (4 Serious); indemnification (IND-1) and the perpetual royalty-free content licence (LIC-1, "you hereby grant Apple a worldwide, royalty-free, perpetual, nonexclusive license") caught | PASS |
| case 6 — Google ToS (4,725 words) | pasted into the app | 10 findings (2 Serious); exclusive venue ("resolved exclusively in the federal or state courts of Santa Clara County", VEN-1) and the US$500 liability cap (LIA-2) caught | PASS |
| case 7 — negative: benign prose (317 characters) | pasted into the app | "No red flags found in this text." — clean empty state with the full text still available; engine produces 0 findings (asserted in npm test) | PASS |
| case 8 — edge: 11-character paste | typed into the input | "Paste the terms of service you want to check — at least a few sentences." shown; cursor back in the field; the typed text preserved (Playwright-verified) | PASS |

No fixture failures. Every positive case's findings were reviewed individually during ruleset validation (135 findings across the six policies, 2.2% false positives; `evidence/ruleset-validation/report.md`).
