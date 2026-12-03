# Trace: competitor — ToS;DR (tosdr.org) — competitor-ux BASELINE

- Product: ToS;DR, public site. Entered at `https://tosdr.org/` → redirects to `https://tosdr.org/en`
- Accessed: 2026-12-03T15:41Z (Playwright Chromium, clean context, no stored state)
- Viewport: 1366x625, deviceScaleFactor 1, viewport-only screenshots (no full-page capture)
- Task played: the same goal — find out what Discord's terms make you agree to (arbitration / class-action waiver, termination, indemnification). Difference in starting conditions, recorded honestly: **ToS;DR has no paste-your-own-text box** (checked: `scanOrPasteInput: false` on the Discord page), so the only way to play the task is to look up a service they have already curated. Their Discord page is `https://tosdr.org/en/service/536`, and it exists, so the comparison is a fair "observed", not "blocked".
- Machine-readable log: `evidence/ux-benchmark/tosdr-trace.json`, `tosdr-search-dump.json`, `tosdr-outcome-dump.json`, `tosdr-point-citation-probe.json`, `tosdr-arbitration-probe.txt`, `tosdr-points-structure.json`
- Scripts: `evaluation/scripts/uxb-tosdr.mjs`, `uxb-tosdr-cite.mjs`, `uxb-tosdr-arb-recapture.mjs`, `uxb-tosdr-structure.mjs`

## Exact actions and timings (observed)

| # | Action | Result |
|---|--------|--------|
| 0 | Navigate to `https://tosdr.org/` | 303 → `https://tosdr.org/en`. Home (`tosdr-first.png`): logo partly cut off at the top of the 625 px viewport, the slogan "I have read and agree to the Terms is the biggest lie on the web", an "AS FEATURE ON" wall, a search box, then Google/Facebook grade cards. |
| 1 | Click the "Search for a service…" box | 54 ms. |
| 2 | Type "Discord" | 7 ms. |
| 3 | Press Enter | 3,463 ms → `https://tosdr.org/en/search/Discord` (`tosdr-search.png`). 9 service links; first is "Discord — Grade E, Match: 100.00%". A purple "It's funding month!" donation banner occupies the top ~200 px of the viewport on every page after the home page. |
| 4 | Click the "Discord" result | 2,626 ms → `https://tosdr.org/en/service/536` (`tosdr-outcome.png`). |
| 5 | Scroll to the arbitration / indemnity point | The row sits ~2 screens down, below a fold filled by the donation banner and privacy points. Captured in `tosdr-arbitration.png` (re-run with the banner dismissed, banner close = an extra click a user would also make). |

**Action count to a useful outcome: 5 (search box, type, submit, open result, scroll). The specific clause the task asked about needed that scroll past ~1 screen of privacy points; verifying its wording took actions on another site entirely (see below).**

## Observed outcome

- The Discord page does answer the task at a summary level. First screen shows the service name, logo and **"Grade E"** (`tosdr-outcome.png`), and 66 words of body text above the 625 px fold — the rest of the first screen is the donation banner and whitespace.
- The page is a flat list of **86 crowd-written "Points"** under a single "Points" heading in a ~7,300 px document — about 12 screens at this viewport. Styles: 3 red "blocker", 26 yellow "bad", 22 green "good", 35 grey "neutral" (measured by class + computed background colour).
- The clause the task asked about is present but buried and under-flagged: "You are forced into binding arbitration in case of disputes if living in Canada or the U.S." is a **yellow "bad" row, not one of the 3 red blockers**, at document y = 982 px with the donation banner dismissed (y = 1,115 with the banner pushing content down) — screen 2 of 12. The class-action waiver point is at y = 1,780. The contradictory green point **"You aren't forced into binding arbitration in case of disputes"** is at y = 3,059 — screen 5 of the same undivided list, with no visible reconciliation between the two. Evidence: `tosdr-arbitration-probe.txt`, `tosdr-point-citation-probe.json`.
- Indemnification and termination are also only as crowd summaries: "You agree to defend, indemnify, and hold the service harmless in case of a claim related to your use of the service", "Your account can be deleted without prior notice and without a reason".
- **No point is tied to the source sentence.** The page contains **0 blockquotes or quoted passages**; the arbitration point's only link is an internal `https://edit.tosdr.org/points/319134` editor link. Discord's own documents appear only as 5 whole-document links in a "Documents" section at y = 6,659 (screen 11 of 12): `discord.com/terms`, `/terms/paid-services-terms`, `/guidelines`, `/privacy`, `/terms/cookie-policy`. So the second half of the task — check a finding against the actual sentence — cannot be done on the site; you have to leave, open the 9,769-word terms yourself and search. Evidence: `tosdr-point-citation-probe.json`, `tosdr-points-structure.json`.
- Point rows carry three unlabeled icon controls (chevron, clock, pencil) with no text labels; what they do is not discoverable from the first screen.
- Site health observed during the run: 6 console `ReferenceError: initial is not defined` errors and several blocked logo requests (`logos.tosdr.org/….png net::ERR_BLOCKED_BY_ORB`), which is why some result rows render without logos.

## What ToS;DR does better in this run (recorded for fairness)

- A pre-computed letter grade is legible instantly and needs no input: for a known service you get an opinion in 4 actions without owning the text.
- The search is fast, forgiving and shows grade badges and a match percentage in the results list.
- The point list is far broader than our rule set (86 points covering data collection, liability, jurisdiction, minors) because humans curate it.

## Screens for the manifest

- `evidence/ux-benchmark/tosdr-first.png` — first screen (home/search entry), 1366x625, scale 1, viewport only.
- `evidence/ux-benchmark/tosdr-outcome.png` — the Discord service page as first seen, 1366x625, scale 1, viewport only.
- Supporting (not scored): `tosdr-search.png`, `tosdr-arbitration.png`.
