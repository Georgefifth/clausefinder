# Shared browser task findings

## First screen
- Headline: "Paste any terms of service.\nSee what you're agreeing to."
- Primary action: "Find the red flags"; secondary action: "Try a real example"
- Textarea present and focused on load: true
- Privacy line visible: "Your text never leaves this tab, and nothing is saved — refreshing clears it. No uploads, no accounts, no API keys."
- Not-legal-advice footer visible: true

## Core outcome (one click, no account, no user data)
- Clicking the example button produced a ranked report in 77 ms with 11 findings.
- Example labelling banner shown: true
- First finding's quote (verbatim from the bundled text): "“But by using our services, you grant us a license to use, reproduce, distribute, create derivative "
- Clicking the finding highlighted the matching sentence in the source pane: true
- The highlighted sentence matches the finding's quote: true

## Representative case (full real Discord ToS pasted by the user)
- Rule IDs found: CAW-1, LIC-1, LIC-2, TRM-1, IND-1, ARB-1, ARB-4, ARB-2, UNI-1, CRE-1, ACC-1, LIA-4, VEN-1, UNI-3, LIA-3, VEN-2
- Required clause rules (ARB-1, ARB-4, CAW-1, IND-1, TRM-1): all present
- Summary bar: 15 | Serious | 6 | Worth knowing | 3 | Standard |  | Reading time saved: about 49 minutes · 9769 words |  | Scan different text | Copy report
- Verbatim check: 24 quotes, 0 not found in the pasted text

## Sharing artifact
- Button confirmation: "Report copied"
- Clipboard report length: 12707 chars; carries the required source note ("Scanned by ClauseFinder with 51 deterministic rules, in your browser. Not legal advice."): true

## Error path
- Too-short paste shows a message: true — "Paste the terms of service you want to check — at least a few sentences."
- Cursor back in the field: true; user text preserved: "Too short."
- No-match text shows a clean empty state: "No red flags found in this text."
- Rules inspector lists 51 rules

## Viewport and layout observations (measured)
- [desktop 1366x625, report state] horizontal overflow: false; buttons under 44px tall: none; severity words shown next to icons: ["Serious","Worth knowing"] (never colour alone)
- [desktop 1366x625, report state] accent-colour controls: 1 primary button(s), other accent-filled controls: 0; result container tint rgb(242, 242, 246) at 24px radius
- [desktop 1366x625, report state] body 16px, quotes 17px, severity labels 12px; result panes stacked vertically: false; primary button in fold: true
- [mobile 390x760, report state] horizontal overflow: false; buttons under 44px tall: none; severity words shown next to icons: ["Serious","Worth knowing"] (never colour alone)
- [mobile 390x760, report state] accent-colour controls: 1 primary button(s), other accent-filled controls: 0; result container tint rgb(242, 242, 246) at 24px radius
- [mobile 390x760, report state] body 16px, quotes 17px, severity labels 12px; result panes stacked vertically: true; primary button in fold: true
- First screen at 1366x625 — heading, textarea and both buttons fully visible without scrolling: {"heading":true,"textarea":true,"primary":true,"secondary":true}

- Screenshots written to evidence/review/inputs/ (desktop-first, desktop-result, mobile-first, mobile-result)
