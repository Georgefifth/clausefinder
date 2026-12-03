# Contract: clausefinder-slice

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on what "done" means.
Each line is a behaviour the evaluator can check in a real browser or with a command. Use Given / When / Then.
Tick a box only when the evaluator's report says the behaviour passed.

## Scope
This contract covers the first working slice of ClauseFinder: the landing/input state, the deterministic client-side scan of pasted text with the 51-rule ruleset, the ranked report of red-flag findings (verbatim sentence + rule + plain-English meaning + action line), click-to-highlight verification in the source pane, the bundled real example, the rules inspector, and copy-report sharing. It does not cover accounts, storage, version diffing or any server-side feature — none exist.

## Checks
- [ ] Given a first-time visitor on the landing page, when they click **Try a real example**, then the input fills with the labelled real excerpt and a ranked findings report appears within 10 seconds, with every finding showing one verbatim sentence quoted from the pasted text.
- [ ] Given the example report, when a stranger reads a finding, then it shows all five elements on screen: a severity word ("Serious" / "Worth knowing" / "Standard"), the rule name with its ID (e.g. "ARB-1 · Binding arbitration"), the exact sentence from the text, a one-line plain-English meaning, and a "what you can do" action line.
- [ ] Given the example report, when the visitor clicks any finding (e.g. the binding-arbitration finding), then the matching sentence in the source pane scrolls into view and is highlighted, so they can verify the quote is really in the text.
- [ ] Given the landing page with the example loaded, when a new user pastes their own policy over it and clicks **Find the red flags**, then the report and source pane are recomputed from their text alone (representative case: pasting the full Discord ToS, `evidence/ruleset-validation/corpus/discord.txt`, yields the arbitration, jury-waiver, class-action, indemnification and at-will-termination findings listed in `evidence/ruleset-validation/report.md`).
- [ ] Given any scan result, when the user clicks **Copy report**, then a plain-text report (severity, rule name and ID, verbatim sentence, meaning, action line, per finding, plus a source note) is on their clipboard, and the button confirms "Report copied".
- [ ] Given any scan result, when the user clears the text and scans a new document, then all previous findings are gone and the new report reflects only the new text.
- [ ] Given a first-time visitor anywhere in the app, when they look, then the page states that the text never leaves the tab, and the browser's network tab shows no request containing the pasted text while scanning (no upload exists).
- [ ] Given the landing page, when the user clicks "See the 51 rules", then a view lists every rule with its ID, plain name, family label, severity word and plain-English meaning — the same rules the scanner runs.
- [ ] Given a report, when the user checks the summary bar, then it shows the finding counts by severity and the reading time saved (computed from the pasted word count), each labelled in plain words.

## Edge cases
- [ ] Given an empty input (or under ~200 characters), when the user clicks **Find the red flags**, then a message says what to paste ("Paste the terms of service you want to check — at least a few sentences."), the cursor is in the field and nothing the user typed is lost.
- [ ] Given pasted text that matches no rules, when the user scans it, then the report shows "No red flags found in this text." with the full text still available in the source pane — no error, no empty screen.
- [ ] Given pasted non-legal prose (an ordinary-English text), when the user scans it, then the scanner produces no fabricated findings — every displayed sentence is verbatim from the pasted text or the result is the no-flags state.
- [ ] Given a very large paste (a full 18,000-word policy), when the user scans it, then the result appears within 10 seconds on a normal laptop without the page freezing.

## Not in this contract
- No browser extension, no account, no storage of scanned documents, no server-side processing, no API keys, no AI model calls.
- No legal advice, no jurisdiction-specific conclusions (a visible "not legal advice" note is in scope).
- No policy version diffing ("what changed") — future work, out of scope.
- No PDF export (copy-to-clipboard covers sharing), no scan history, no i18n.
