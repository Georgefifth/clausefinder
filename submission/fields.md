# Devpost submission fields

One final value per field, ready to paste, in the form's order. Sources: `project/brief.md`, `project/spec.md`, `project/claims.md` (every number below has a ledger row; `python3 scripts/audit_claims.py` passes). The Devpost form for this hackathon may show these as separate text boxes — if so, paste each `###` subsection into its matching box.

## Project name

ClauseFinder

## Elevator pitch

ClauseFinder shows you the red flags in any terms of service — the exact sentence, in plain English — before you click agree. 51 deterministic rules run in your browser; nothing you paste is uploaded.

## About the project

Domain: Cybersecurity & Digital Privacy.

### Inspiration

Every app asks the same thing: agree to the terms. Discord's Terms of Service runs 9,769 words — about 49 minutes of reading at 200 words per minute — so nobody reads it, and clauses like binding arbitration, class-action waivers and "we can terminate your account for any reason" get accepted blind. The tools that exist don't help in the moment: ToS;DR grades services you may not be signing up for, AI summarizers hand you an unverifiable score, and keyword highlighters match words without showing rules you can inspect. I wanted the opposite of a trust-me score: something that shows you the exact sentence, in the document in front of you, in seconds.

### What it does

Paste any terms of service — or click "Try a real example", a real excerpt of Discord's Terms of Service, and get a ranked report in under three seconds (measured: 291 ms). Every red flag shows the verbatim sentence from your own text, the rule that matched it with its ID, a one-line plain-English meaning, and one concrete thing you can do about it. Click any finding and that sentence lights up in your document so you can verify the words yourself. Copy the report to send it to anyone. Nothing you paste leaves the browser tab — no uploads, no accounts, no API keys, no backend.

### How we built it

The risky part was built first: before any UI existed, the ruleset was validated against six real policies — Apple, Discord, Google, Microsoft, Spotify and Steam (the largest, Microsoft's Services Agreement, is 17,891 words). That produced 132 verified flags with 2.3% false positives, and caught every arbitration, indemnification, unilateral-change and termination clause in the corpus; the full evidence is in `evidence/ruleset-validation/`. The app itself is a Vite + React + TypeScript single page with no backend. `src/engine/rules.ts` holds the 51 deterministic rules — patterns, negation guards, severities, plain-English meanings and action lines; `src/engine/scan.ts` does the sentence segmentation, matching and ranking; both run entirely client-side, and every rule is inspectable from the app's "See the 51 rules" view. It is deployed as a static site on Vercel, and the full source is on GitHub.

### Challenges we ran into

False positives were the kill risk — a scanner that cries wolf is worse than nothing. The fix was guards, not fewer rules: negation guards ("except where prohibited" is not an arbitration clause), heading suppression so rule names in a table of contents don't flag, and family de-duplication so one clause doesn't produce five cards; validation landed at 2.3% false positives against a 25% kill threshold. Verbatim quoting was the second: every quote must be a true substring of what you pasted, so character-indexed offsets drive the source-pane highlight — which meant sentence segmentation had to survive real-world quirks, like the zero-width character hidden inside Discord's ToS text. The third was trust: "your text never leaves the tab" is only credible when there is no backend to leave to, so the architecture is the privacy promise — and it can be checked in your browser's network tab.

### Accomplishments that we're proud of

- 132 verified flags across six real policies, with 2.3% false positives — measured before a single pixel of UI existed.
- Pasting Discord's full Terms of Service returns 22 findings, including the "we reserve the right to suspend or terminate your account … for any reason" clause.
- Steam's 7,726-word Subscriber Agreement gets the same treatment: the unilateral-amendment clause and termination without notice, each with its verbatim quote.
- The privacy claim is architectural, not a policy: no backend, no AI calls, no analytics — verifiable in the network tab.
- The demo path is instant: click "Try a real example" and the ranked report is on screen in a fraction of a second.

### What we learned

Validate the engine before the interface: building the ruleset and testing it on real policies first meant the risky part was proven while it was still cheap to change. Verbatim evidence beats a score — when every claim is a sentence the user can check against their own text, trust stops being a marketing problem. And a deterministic, inspectable ruleset is a feature, not a compromise: users can read exactly what triggers a flag instead of wondering what a model was thinking.

### What's next

This is future work, none of it built yet: a browser extension that scans the policy page you're actually looking at; version diffing, so you can see what changed since you last agreed; more rule families and non-English policies; and an offline-capable packaging of the scanner.

### Disclosure of AI and third-party contributions

Per Rules §3:

- **The product contains no AI at scan time.** All 51 rules are deterministic patterns with negation guards, authored during the hackathon and readable in `src/engine/rules.ts`. There are no AI model calls, no API keys and no backend — the scan runs entirely in your browser.
- **Development was AI-assisted.** The project was built during the hackathon (Dec 3–4, 2026) by a solo student participant directing an AI coding agent (OpenCode with GLM-5.3). The human participant chose the problem, made the product decisions, reviewed and tested every stage in a real browser, and approved each build gate; the rules, engine and UI were written with AI assistance under that direction.
- **Demo video narration** is a synthesized text-to-speech voice; all product footage is a real screen recording of the deployed app.
- **Third-party components:** React, Vite, TypeScript, Node.js (tooling), Vercel (static hosting), lucide-react icons, and the Geist font family. The project was scaffolded from the standard Vite React-TS template; everything else in the repo was written during the hackathon. The example and validation texts are real public terms documents (Apple, Discord, Google, Microsoft, Spotify, Steam), quoted for analysis. Rule-family names borrow ToS;DR's public issue vocabulary as a naming convention only — no ToS;DR data or code is used.

## Built with

`react` `typescript` `vite` `node.js` `vercel` `css3` `lucide-react` `geist`

## Try it out

- Live: https://devwoc.vercel.app
- Code: https://github.com/Georgefifth/clausefinder
- Judge instructions: Click "Try a real example" on the home page — a ranked red-flag report on a real excerpt of Discord's Terms of Service appears in seconds, no login and no data of your own. Then click any finding to see its sentence highlighted in the text, and paste any other policy to test it on text we never saw.

## Video

Upload `submission/assets/demo.mp4` from this repo to YouTube (public or unlisted — Devpost embeds both), then paste the YouTube URL into the Devpost video field. File facts: 117 seconds (limit 180), 1920×1080, H.264 + AAC, 22.4 MB, narration is synthesized text-to-speech and every number in it comes from `project/claims.md`. Structure: the problem (0–13 s) → live walkthrough of the deployed app (example load, findings close up, click-to-highlight, copy report, real Steam paste — 13–73 s) → how it works (73–87 s) → validation results (87–104 s) → live URL and repo (104–117 s).

## Image gallery

Upload each with its caption (all captions under 150 characters).

| File | Caption |
|---|---|
| submission/assets/thumbnail.png | Thumbnail card: the product headline with a real report screenshot. |
| submission/assets/gallery-01-home.png | Paste any terms of service, or click Try a real example. No account, no setup — the scan runs in your browser. |
| submission/assets/gallery-02-example-report.png | A ranked report on a real excerpt of Discord's Terms of Service: each flag shows the exact sentence, the rule that matched, and what it means. |
| submission/assets/gallery-03-highlight.png | Click a finding and the sentence lights up in your own text — verify the words yourself instead of trusting a score. |
| submission/assets/gallery-04-steam-report.png | Steam's real 7,726-word Subscriber Agreement pasted in full: the unilateral-amendment and termination-without-notice clauses, each with its quote. |
| submission/assets/gallery-05-rules.png | Every rule is inspectable — ID, name, and plain-English meaning — in the app and in the open-source repo. |

## Sponsor tools

None. The hackathon rules state sponsors/resources are suggestions, not requirements ("Participants are free to use appropriate tools and platforms of their choice"), and list no sponsor with a usage requirement. No sponsor-tool write-up is needed.

## Bonus items

- **Cybersecurity & Digital Privacy Excellence Award** — targeted via the domain line at the top of the About text and the category selected on the form.
- **Overall and Top-25 recognition** — the same submission; no extra artifacts required.
- **Referral Champions** — not pursued (requires referred participants to complete registration before the deadline).
- Optional drafts the human may publish are in `submission/bonus/` (a social post, and an eligibility-proof readiness note). Publishing is a human action.

## Notes for judges (private)

- Ten-second path: open https://devwoc.vercel.app → click "Try a real example" → ranked report on Discord's real ToS → click any finding to see it highlighted in the source text.
- No credentials, no setup, no data of your own needed. Works on a phone too.
- Known limits: the bundled example is an excerpt of Discord's ToS, labelled as an example on screen. The scan is heuristic — it can miss clauses, and occasionally flags arguable text (2.3% measured on six policies). It is a reading aid, not legal advice. The rules are written for English-language policies.
- Where to look first in the repo: `src/engine/rules.ts` (the 51 rules), `src/engine/scan.ts` (segmentation, guards, ranking), `evidence/ruleset-validation/report.md` (the validation evidence), `README.md` (run instructions).
- Every number in this submission is backed by a row in `project/claims.md` in the repo, verified by `python3 scripts/audit_claims.py`.
