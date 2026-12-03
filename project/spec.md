# Spec: ClauseFinder

## Users and stories
- As a person about to click "I agree" on an app's terms, I paste the terms into ClauseFinder so that I learn what I am accepting before I accept it. Accepted when the tool shows at least one ranked finding whose verbatim sentence exists in my pasted text, with a plain-English meaning and one concrete action line.
- As a person who already clicked "I agree", I paste the policy so that I can check whether the clauses I worry about (arbitration, indemnification, termination) are in it. Accepted when clicking a finding scrolls the exact sentence in my own text into view and highlights it.
- As a privacy-minded user, I check that nothing I paste leaves my device. Accepted when the page states it, the network tab shows no request containing my text, and the repo shows no upload code path.
- As a judge with no data and no account, I click "Try a real example" so that I see a real result in under ten seconds. Accepted when a ranked report with verbatim quotes from a bundled real policy appears within 10 seconds of landing.

## Core flow
1. Land on a single screen: one sentence ("Paste any terms of service. See what you're agreeing to."), one centered text area, a primary button **Find the red flags** and a secondary **Try a real example** button.
2. Paste text (or click the example — a bundled excerpt of Discord's real Terms of Service, labelled "Example").
3. The browser scans the text client-side with the 51-rule deterministic ruleset (`src/engine/rules.ts`, validated against 6 real policies with 2.3% false positives).
4. A ranked report appears: findings ordered Serious → Worth knowing → Standard, each showing the severity, the rule name + ID (e.g. "ARB-1 · Binding arbitration"), the exact verbatim sentence with the matched phrase marked, a one-line plain-English meaning, and a "what you can do" line.
5. A summary header shows counts by severity and the reading time the user just saved (computed from the pasted text's word count).
6. Clicking any finding scrolls the matching sentence in the full source pane into view and highlights it.
7. A **Copy report** button puts a plain-text version of the report on the clipboard to paste anywhere.

## Product value
- Current workflow: The target user clicks "I agree" without reading (the diligent few read 6,000–18,000 words by hand — the corpora here range from 4,725 to 17,891 words, 24–90 minutes at 200 wpm), or asks a lawyer ("hundreds of dollars per review", HN 2021 thread, cited in project/ideas.md), or uses ToS;DR which only grades ~rated services and cannot read the text in front of them. To repeat for comparison: paste any real policy (we validated six: Apple, Discord, Google, Microsoft, Spotify, Steam) into both the old workflow (skim the wall of text for 90 minutes) and ClauseFinder (paste, 3-second scan, jump to the flagged sentence).
- Representative case: A user pastes Discord's actual Terms of Service (9,769 words, fetched 2026-12-03, in `evidence/ruleset-validation/corpus/discord.txt`) — the tool returns 22 findings including "we reserve the right to suspend or terminate your account … for any reason" (TRM-1), the mandatory arbitration and jury-waiver clauses (ARB-1/ARB-4) and the class-action waiver (CAW-1), each with the exact sentence; the user clicks TRM-1, sees the sentence highlighted in their own text, and copies the report to share. This case is independent of the bundled demo example (which is an excerpt, not the full document).
- Required capabilities: paste or load example → deterministic scan → ranked findings with (severity, rule name + ID, verbatim sentence, matched phrase, plain-English meaning, action line) → click-to-highlight in the source pane → copy the report → clear for the next scan. All must exist for the promised payoff; each finding must be verifiable by eye in seconds.
- Observable payoff: The user learns, in seconds, which rights-affecting clauses exist in the exact document in front of them, with evidence they can check against their own text (not a trust-me score). Falsified if: the report shows sentences not present in the pasted text (false evidence — kills the product), more than ~25% of flags look wrong to the user (noise — kill criterion, currently 2.3% on 6 policies), or the flow takes longer than skimming the heading list.
- Next use or one-off payoff: The payoff is one-shot (scan → see → decide) plus a forwardable artifact: the copied plain-text report (each finding = severity, rule, verbatim sentence, meaning, action) that a colleague or community can read without the tool. Returning users scan the next policy they are about to accept; the page needs no account or state.

## Architecture
Smallest stack that works, chosen for judge-runnability and zero server dependency:
- Vite + React + TypeScript (SPA, one page + one rules-inspector view): boring, instant on a free host, `npm install && npm run dev` works on a clean machine. Runs in the browser.
- `src/engine/rules.ts` — the 51-rule ruleset with patterns, guards, severities, plain-English meanings and action lines; the same file powers the scan, the UI and the "See every rule" inspector. Runs in the browser.
- `src/engine/scan.ts` — sentence segmentation, matching, negation guards, family de-duplication, heading suppression, ranking. Deterministic, 6–25 ms per real policy. Runs in the browser.
- Plain CSS with `design/tokens.css` variables; lucide-react icons at one stroke width. Runs in the browser.
- Bundled example: an excerpt of Discord's real ToS as a static string, labelled "Example". Runs in the browser.
- **No backend, no API keys, no analytics, no uploads** — the text never leaves the browser tab (a stated product feature and a cybersecurity-track differentiator).

## Judge-runnability
- Public URL, no login: static SPA deployed to Vercel (free tier, pre-authorized from Stage 3); `live_url` set in `project/config.json` and verified with probe.mjs.
- Local run: `npm install` → `npm run dev` → open `http://localhost:5173`.
- External services, their quotas and the fallback if they fail: none on the critical path. Fonts from Google Fonts with system-font fallbacks; if the font CDN fails the app still works.

## Data
Nothing is stored anywhere: no account, no database, no localStorage of user text, no cookies. The pasted text lives in browser memory for the session only. Computed values (word count, reading time saved, finding counts) are computed from the pasted text in the browser. Example data is the bundled real Discord ToS excerpt, labelled "Example" on screen. The ruleset itself is source code, inspectable in the repo and from the app's rule inspector.

## Risks
| Risk | Likelihood | Mitigation | Cut line |
|---|---|---|---|
| Ruleset flags look wrong to users on policies outside the corpus | Medium | Kill-criterion validation on 6 real policies (done, 2.3% FP); each finding is individually verifiable against the verbatim sentence, so even an arguable flag is auditable; "Standard" severity keeps borderline families quiet | Drop a rule family if it is the repeated offender |
| Legal-looking advice (unauthorized practice of law) | Low | Plain-English clause *translations* + "not legal advice" note; no jurisdiction-specific conclusions; language reviewed to describe, not counsel | Rewrite meanings as descriptions only |
| Judge pastes non-legal text and gets noise | Medium | Heading suppression + guards already handle this; empty/no-match state shows a clean "no red flags found" result, not an error | If noise persists, raise minimum severity on low-confidence families |
| Segmentation mangles a sentence boundary (quote not verbatim) | Low (quotes are substrings by construction) | Offsets are character-indexed from the source; UI highlights the exact stored substring | Show whole paragraph as the quote |
| Time (deadline Dec 4, 5pm EST) | Certain | Slice scope is one screen + one report + inspector; ruleset already built and validated | Cut the rule inspector, keep the core loop |

## Sponsor tool plan
None. `sponsor_tech` is empty; no sponsor write-up needed.

## Out of scope
Copied from brief.md: no browser extension; no AI model calls or API keys; no account, saving of scanned documents, or server-side processing; no legal advice or jurisdiction-specific conclusions; no diffing of policy versions. Also cut from the slice: browser-storage of scan history, PDF export (copy-to-clipboard covers sharing), i18n.
