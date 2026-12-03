# Stage 5 pre-mortem: ten ways a judge fails to get value

Each listed failure mode and how it was tested on the live build (https://devwoc.vercel.app) on 2026-12-04. "Not testable here" is recorded honestly.

| # | Failure mode | Test | Result |
|---|---|---|---|
| 1 | Slow cold start | probe.mjs load timings; evaluator stranger timelines (4 rounds) | Landing interactive in ~0.7–0.9 s; report appears <0.2 s after the click; bundle 63.7 KB gzipped JS. **Not a risk.** |
| 2 | A service quota (fonts, APIs) | fonts CDN fully blocked (`premortem-probes.mjs`); network capture in evaluations | Zero external services on the critical path (6 GETs, no POSTs); fonts fall back to `Geist, system-ui, sans-serif` — full report renders, no errors, no overflow. **Not a risk.** |
| 3 | Missing env var | `scripts/fresh_clone_test.sh` clones the public repo, installs, builds, starts, probes | Passes with zero configuration (commit 61be856). No env vars exist in the product. **Not a risk.** |
| 4 | CORS / blocked API | network capture (slice-r2, sprint-01-r2) | No API calls at all; nothing containing the pasted text leaves the tab. **Not a risk.** |
| 5 | Browser difference (Firefox/Safari/IE mode) | Chromium-only environment | Not testable here. Risk low: only standard DOM APIs (scrollIntoView smooth with graceful degradation, clipboard with execCommand fallback, :focus-visible with visible focus ring). Recorded, not claimed as tested. |
| 6 | No touch support | mobile 390x760 evaluations (slice-r2, sprint-01-r2): tap example, tap card, summary buttons | All pass; ≥44px targets verified; zero sub-44px tap targets in probe. **Not a risk.** |
| 7 | Expired / stale deploy | redeployed at Stage 4 HEAD; probe.mjs + all evaluations hit the live URL | Live URL serves the current build (HTTP 200, exit-0 probe). **Not a risk.** |
| 8 | Missing or broken example | every stranger test uses "Try a real example" | Bundled real Discord excerpt ships in the JS bundle; loaded successfully in 4 evaluation rounds. **Not a risk.** |
| 9 | Login wall / signup gate | stranger tests never met one | No accounts anywhere; full flow reachable cold. **Not a risk.** |
| 10 | Unclear first screen | stranger test (r2, sprint-01 r2): 0 hesitations desktop + mobile | One sentence + one box + two buttons; 5-second read matches the pitch every round. **Not a risk.** |
| 11 | Huge paste freezes the page (bonus) | fixture case 2 (17,891 words) + E4 evaluation | Interactive during scan; report in ~0.1 s engine time. **Not a risk.** |
| 12 | Hardened clipboard (bonus) | `premortem-probes.mjs`: async clipboard rejects AND execCommand false | "Copy failed" feedback shown, no crash, report intact (premortem-probes.json). **Not a risk.** |
| 13 | Judge pastes non-legal text (bonus) | fixture case 7 (benign prose, 317 chars) | Clean "No red flags found in this text." state. **Not a risk.** |
| 14 | Keyboard-only judge (bonus) | sprint-01 contract (10 checks + 3 edges, all PASS) | Full keyboard parity shipped this stage: tab stops, Enter/Space jumps, accent focus ring, no double fires. **Not a risk.** |

Raw probe data: `evidence/eval/final-fixtures/premortem-probes.json`, `evidence/eval/final-fixtures/fixtures-live-rerun.json`.
