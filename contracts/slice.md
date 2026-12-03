# Contract: clausefinder-slice

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on what "done" means.
Each line is a behaviour the evaluator can check in a real browser or with a command. Use Given / When / Then.
Tick a box only when the evaluator's report says the behaviour passed.

## Scope
This contract covers the first working slice of ClauseFinder: the landing/input state, the deterministic client-side scan of pasted text with the 51-rule ruleset, the ranked report of red-flag findings (verbatim sentence + rule + plain-English meaning + action line), click-to-highlight verification in the source pane, the bundled real example, the rules inspector, and copy-report sharing. It does not cover accounts, storage, version diffing or any server-side feature — none exist.

## Checks
- [x] Given a first-time visitor on the landing page, when they click **Try a real example**, then the input fills with the labelled real excerpt and a ranked findings report appears within 10 seconds, with every finding showing one verbatim sentence quoted from the pasted text.
- [x] Given the example report, when a stranger reads a finding, then it shows all five elements on screen: a severity word ("Serious" / "Worth knowing" / "Standard"), the rule name with its ID (e.g. "ARB-1 · Binding arbitration"), the exact sentence from the text, a one-line plain-English meaning, and a "what you can do" action line.
- [x] Given the example report, when the visitor clicks any finding (e.g. the binding-arbitration finding), then the matching sentence in the source pane scrolls into view and is highlighted, so they can verify the quote is really in the text.
- [x] Given the landing page with the example loaded, when a new user pastes their own policy over it and clicks **Find the red flags**, then the report and source pane are recomputed from their text alone (representative case: pasting the full Discord ToS, `evidence/ruleset-validation/corpus/discord.txt`, yields findings for rules ARB-1, ARB-4, CAW-1, IND-1 and TRM-1, as listed in `evidence/ruleset-validation/report.md`).
- [x] Given any scan result, when the user clicks **Copy report**, then a plain-text report (severity, rule name and ID, verbatim sentence, meaning, action line, per finding, plus a trailing source note that reads exactly "Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice.") is on their clipboard, and the button confirms "Report copied".
- [x] Given any scan result, when the user clears the text and scans a new document, then all previous findings are gone and the new report reflects only the new text.
- [x] Given a first-time visitor anywhere in the app, when they look, then the page states that the text never leaves the tab, and the browser's network tab shows no request containing the pasted text while scanning (no upload exists).
- [x] Given the landing page, when the user clicks "See the 51 rules", then a view lists every rule with its ID, plain name, family label, severity word and plain-English meaning — the same rules the scanner runs.
- [x] Given a report, when the user checks the summary bar, then it shows the finding counts by severity and the reading time saved (reading time = pasted word count ÷ 200 words per minute, rounded to the nearest minute, and the word count is shown alongside), each labelled in plain words.
- [x] Given the report at a 390x760 viewport, when the user taps any finding, then the page scrolls to that finding's sentence in the stacked source pane and the sentence is visibly highlighted; there is no horizontal scrolling and the primary buttons are at least 44px tall.
- [x] Given any state of the app (landing, report, rules inspector), then a visible "not legal advice" line is on the page, and the copied report text also carries it.
- [x] Given the landing page at 1366x625, when the user looks, then the heading, the textarea and both buttons are fully visible without scrolling.

## Edge cases
- [x] Given an empty input (or fewer than 200 characters), when the user clicks **Find the red flags**, then a message says what to paste ("Paste the terms of service you want to check — at least a few sentences."), the cursor is in the field and nothing the user typed is lost.
- [x] Given pasted text that matches no rules, when the user scans it, then the report shows "No red flags found in this text." with the full text still available in the source pane — no error, no empty screen (evaluator uses the engine-verified benign fixture: the "winter market" prose in scripts/smoke-ruleset.ts, 317 characters, 0 engine findings).
- [x] Given pasted non-legal prose (an ordinary-English text), when the user scans it, then the scanner produces no fabricated findings — every displayed sentence is verbatim from the pasted text or the result is the no-flags state.
- [x] Given a very large paste (the full Microsoft Services Agreement, `evidence/ruleset-validation/corpus/microsoft.txt`, 17,891 words), when the user scans it, then the result appears within 10 seconds on a normal laptop and the page stays interactive: a click on a visible control during the scan responds within 500 ms (measured with Playwright).

## Not in this contract
- No browser extension, no account, no storage of scanned documents, no server-side processing, no API keys, no AI model calls.
- No legal advice, no jurisdiction-specific conclusions (a visible "not legal advice" note is in scope).
- No policy version diffing ("what changed") — future work, out of scope.
- No PDF export (copy-to-clipboard covers sharing), no scan history, no i18n.
