# Brief

- Selected idea ID: A
- One-sentence pitch: ClauseFinder shows you the red flags in any terms of service — the exact sentence, in plain English — before you click agree.
- Primary user: A working adult or student signing up for an app, with 30 seconds and no lawyer, staring at a wall of legal text and an "I agree" button.
- Problem: People click "I agree" on contracts they never read, so clauses like indemnification, arbitration and account termination catch them by surprise later.
- Core flow: (1) Open the page, paste the terms of service (or click "Try a real example"); (2) the tool scans the text in the browser with a red-flag ruleset; (3) it shows a ranked report — severity, the verbatim sentence it flagged, the rule that matched, a plain-English translation, and a "what you can do" line; (4) click any finding to jump to and highlight the sentence in the original text; (5) copy or share the report.
- Instant demo path: Judge clicks "Try a real example" (a bundled excerpt of a well-known app's actual ToS) → a ranked red-flag report with verbatim quotes appears in under 3 seconds; then the judge pastes any policy of their own.
- Track: Cybersecurity & Digital Privacy Excellence Award (Dev Winter of Creativity)

## Out of scope
- No browser extension (ToS;DR already has one; we beat it by reading arbitrary pasted text without an install).
- No AI model calls or API keys — the scanner is a deterministic, inspectable ruleset running client-side; no LLM summaries.
- No account, no saving of scanned documents, no server-side processing — text never leaves the browser.
- No legal advice, no jurisdiction-specific conclusions — plain-English clause translations plus a visible "not legal advice" note.
- No diffing of policy versions ("what changed") — noted as future work, not built.

## What a judge should remember

Every flag shows the exact sentence from your own text, matched by an open-source ruleset you can inspect — so you don't have to trust a black-box score.
