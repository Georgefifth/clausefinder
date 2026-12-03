# UX contract: ClauseFinder

This is the acceptance contract for the front end. The evaluator grades the product against it.

## Screens
One row per screen. Every screen has exactly one primary action.

| Screen | Purpose in a sentence | Primary action (verb phrase) | Reached from |
|---|---|---|---|
| Home (input) | Paste a policy and scan it | Find the red flags | landing |
| Report | See, understand and verify the red flags in your own text | Copy report | Home, after a scan |
| Rules inspector | Read every rule the scanner can match, with its plain-English meaning | (none — reference view, closes back) | "See the 51 rules" link |

## First 30 seconds
- 0-5s: they see a light page with one heading "Paste any terms of service. See what you're agreeing to.", a large textarea, a violet "Find the red flags" button, and a quieter "Try a real example" button; they understand the product reads pasted legal text and points at the risky parts.
- 5-15s: they click **Try a real example** (the bundled, labelled excerpt of Discord's real Terms of Service fills the input and scans; no account, no data of their own).
- 15-30s: they see a ranked list of findings — each with a severity word ("Serious"), a rule name ("ARB-1 · Binding arbitration"), the exact sentence from the policy in quotes, a one-line meaning ("Disputes with the company go to a private arbitrator, not a public court.") and an action line — and they know what it means because the words on screen are plain English and the sentence is verbatim from the text shown beside it. Clicking a finding scrolls the matching sentence in the source pane into view, highlighted.

## Plain-language glossary
Every label a user will read, written the way they would say it. No internal names, no snake_case, no codes (rule IDs are shown next to plain names, never alone).

| Internal concept | What the UI says | Where |
|---|---|---|
| finding / rule match | Red flag | findings list header, copy text |
| severity: high | Serious | severity chip + summary |
| severity: medium | Worth knowing | severity chip + summary |
| severity: low | Standard | severity chip + summary |
| ruleset / engine | The 51 rules | footer link, inspector title |
| rule family (e.g. "Going to court") | (label above rule name) | finding card |
| matched phrase | (accent underline inside the quote) | finding card, source pane |
| verbatim sentence | The exact sentence from your text | finding card intro line |
| meaning | In plain English | finding card body |
| action | What you can do | finding card body |
| scan stats | Reading time saved: about 49 minutes (9,769 words) | summary bar |
| empty result | No red flags found in this text. That's rare — you can still read the full text below. | report state |
| too-short input | Paste the terms of service you want to check — at least a few sentences. | input error |
| example data | Example: an excerpt of Discord's real Terms of Service (effective December 2026) | example banner |
| privacy | Your text never leaves this tab, and nothing is saved — refreshing clears it. No uploads, no accounts, no API keys. | under the fold |
| legal safety | Not legal advice. | persistent footer line |
| rule inspector | Every rule, in plain words | inspector view |
| copy report | Copy report / Report copied | summary bar button |

## States
| Screen | Empty | Loading | Success | Error / bad input |
|---|---|---|---|---|
| Home (input) | A calm textarea with the placeholder "Paste the terms of service here…", focus on page load; buttons visible; example button always available | Scan is synchronous (<1 s for a full real ToS); for very large pastes the button shows "Scanning…" and results replace the view within a second | (moves to Report) | **Paste with no text / fewer than 200 characters:** message under the textarea: "Paste the terms of service you want to check — at least a few sentences.", input keeps focus, user's typed text preserved. **Text with no matches:** the Report shows "No red flags found in this text." with the source pane still available. |
| Report | — | — | Findings ranked Serious → Worth knowing → Standard; summary counts; source pane shows the full pasted text with every finding underlined; clicking a finding highlights and scrolls to its sentence; Copy report puts plain text on the clipboard and confirms with "Report copied" | If the pasted text cannot be segmented (e.g. no sentence punctuation at all), findings still attempt a whole-text match; the copy report and source pane still work |
| Rules inspector | All 51 rules listed with ID, plain name, family label, severity word, plain-English meaning — the same text the scanner uses | — | — | — |

## Mobile (390px)
The two panes stack: summary bar, findings list, then the full text below. The primary action ("Find the red flags") is full-width at 48px height within thumb reach under the textarea; in the Report state, "Copy report" is full-width at the top. Tapping a finding auto-scrolls the page to the highlighted sentence in the full text (highlight persists ~2 s). All tap targets ≥44px; no horizontal scrolling; the example button stays next to (or under) the primary button.

## Stranger test
The evaluator receives ONLY the live URL and the one-sentence pitch. Task: find out what you'd be agreeing to if you accepted Discord's terms (use the example if you like), then check whether their arbitration clause is really in the text.
Pass = completes it in under **2** minutes with no more than 1 hesitation (a pause over 5 seconds or a wrong click), and correctly describes the product afterwards as "it shows the risky sentences in a pasted contract, with the exact wording".
