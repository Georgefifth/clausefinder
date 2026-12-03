# Representative product-use case findings

- Starting input: the full, real Discord Terms of Service (9,769 words; an independently fetched public document, not the bundled example excerpt). The user's own text for this case was pasted into the input over the loaded example.
- Current workflow comparison: reading the same document by hand at a normal 200 words/minute takes about 49 minutes; the alternative for a specific service is a community letter grade that cannot read this document at all.
- Steps: paste the full document → press the primary button → the report renders in ~200 ms.
- Observed result: 24 findings ranked by severity (15 Serious, 6 Worth knowing, 3 Standard). All five required clause rules are present: binding arbitration (ARB-1), jury-trial waiver (ARB-4), class-action waiver (CAW-1), indemnification (IND-1) and termination at will (TRM-1). The summary bar shows the severity counts and "Reading time saved: about 49 minutes · 9769 words".
- Verifiability: every one of the 24 displayed quotes was found verbatim in the pasted text (measured, 0 mismatches). Clicking a finding scrolled the matching sentence in the source pane into view and highlighted it.
- Follow-on use: the "Copy report" button put a 12,707-character plain-text report (severity, rule name and ID, verbatim sentence, plain-English meaning, action line per finding, plus the required source note) on the clipboard; the button confirmed "Report copied". This is the forwardable artifact — readable by anyone without the tool.
- Error/recovery path: an 11-character paste shows "Paste the terms of service you want to check — at least a few sentences.", the cursor returns to the field and the typed text is preserved. A no-match text shows "No red flags found in this text." with the full text still available.
- Verdict: the promised benefit (see, verify and forward the risky sentences of a document you were about to accept) was demonstrated with the user's own input, end to end.
