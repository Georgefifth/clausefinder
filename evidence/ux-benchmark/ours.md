# Trace: ours (ClauseFinder) — competitor-ux BASELINE

- Product: ClauseFinder (local dev build), `http://localhost:5173`
- Accessed: 2026-12-03 (browser session, Playwright Chromium, clean context, no stored state)
- Viewport: 1366x625, deviceScaleFactor 1, viewport-only screenshots (no full-page capture)
- Task played: see the manifest `task` field — learn what the real Discord ToS makes you agree to (arbitration / class-action waiver, termination, indemnification) and verify one finding against the actual sentence.
- Starting input: the full real Discord Terms of Service, `evidence/ruleset-validation/corpus/discord.txt` (61,012 bytes, 9,769 words), pasted into the paste box.
- Builder model under review: vultr/glm-5.3
- Scripts that produced this trace: `evaluation/scripts/uxb-ours.mjs`, `evaluation/scripts/uxb-ours-findings.mjs`
- Machine-readable log: `evidence/ux-benchmark/ours-trace.json`, `ours-report-dump.json`, `ours-all-findings.txt`, `ours-clause-coverage.json`, `ours-verify-quote.txt`

## Exact actions and timings (observed)

| # | Action | Result |
|---|--------|--------|
| 0 | Navigate to `http://localhost:5173` | Loaded in ~700 ms. First screen (`ours-first.png`) shows the wordmark, the headline "Paste any terms of service. See what you're agreeing to.", the sub-line "The scan runs in this tab, with 51 deterministic rules you can read. Nothing is uploaded and nothing is saved.", the paste box, and BOTH buttons plus the privacy line — all above the 625 px fold (document height 736 px). |
| 1 | Click into the paste box | 55 ms, caret in the box. |
| 2 | Paste the full Discord ToS (60 KB, single paste) | 115 ms, no freeze; box value 60,984 chars. |
| 3 | Click "Find the red flags" | 94 ms to the report. |
| 4 | Click "See it in the text" on the arbitration/class-action card | 929 ms incl. scroll; the source pane scrolls to the sentence and highlights it, matched phrase underlined (`ours-verify-arbitration.png`). |

**Action count to a useful outcome: 3 (click, paste, click). 4 including the verification jump.**

## Observed outcome

- The report renders in 94 ms for a 9,769-word document: summary bar "15 Serious / 6 Worth knowing / 3 Standard", "Reading time saved: about 49 minutes · 9769 words", `Scan different text` and `Copy report` (`ours-outcome.png`).
- 24 finding cards across 7 plain-language groups: GOING TO COURT, YOUR CONTENT, THEY CAN END YOUR ACCOUNT, YOU PAY THEIR LEGAL COSTS, and others. Every card has severity, group, rule name + id, a quoted sentence, "IN PLAIN ENGLISH", "WHAT YOU CAN DO", "See it in the text".
- The three things the task asked about are all present and are the **operative sentences**, quoted verbatim (checked against the corpus file by script):
  - termination — card 6, TRM-1, "Our right to terminate. Subject to applicable law, we reserve the right to suspend or terminate your account and/or your access to some or all of our services with or without notice, at our discretion for any reason…" (source line ~217)
  - indemnification — card 7, IND-1, "You will indemnify and hold Discord and its officers, directors, employees and agents harmless…" (line ~237)
  - class-action waiver — card 8, CAW-1, "Class Action Waiver. You agree that any Dispute… you may not bring a claim as a plaintiff or a class member in a class, collective, or representative action." (line ~285)
  - binding arbitration — cards 9–11, ARB-1, incl. "…then either Party may initiate binding arbitration as the sole means to resolve Disputes…" (line ~295); card 12 ARB-4 "ARBITRATION MEANS THAT YOU WAIVE YOUR RIGHT TO A JURY TRIAL."
- Verification of the quoted sentence against the source: 1 click, and the sentence is highlighted in the source pane beside the card (`ours-verify-arbitration.png`). All 24 quotes are exact substrings of the pasted document (`ours-clause-coverage.json`: `allVerbatim: true`).
- Console errors during the whole flow: 0. Failed network requests: 0.

## Friction and rough edges actually observed (no scores here — the vision reviewer scores)

1. **The first card is not a clause, it is the document's own summary note.** Card 1 (CAW-1, "Class action waiver", Serious) quotes `IMPORTANT NOTE: The section titled "Settling Disputes Between You and Discord" contains an arbitration clause and class-action waiver…` — a note *about* a clause, while the plain-English line under it reads like a waiver ("You cannot join other users in a group lawsuit"). The most-read card in the report is therefore the weakest evidence, and the real waiver appears 7 cards later. Evidence: `ours-all-findings.txt` card 1 vs card 8; `ours-outcome.png` shows card 1 at the top of the list.
2. **Same-rule repetition dilutes the top of the list.** ARB-1 appears 3 times (cards 9, 10, 11), LIC-1 3 times (cards 2, 3, 5), CAW-1 twice; the same "IN PLAIN ENGLISH" sentence repeats verbatim on adjacent cards. A user scanning "what am I agreeing to" reads the same plain-English line up to three times in a row (`ours-all-findings.txt`).
3. **No feedback after the paste.** After pasting 60 KB the home screen shows no word/character count, no "text detected" state — the box just shows the tail of the text (`ours-after-paste.png`; script field read `counter: null`). Size and readiness are only revealed after the scan, in the report header.
4. The paste box and the primary action are both inside the 625 px fold before and after the paste (button top 505 px), so this is not a below-the-fold problem; the gap is the missing confirmation, not reachability.
5. **The "Not legal advice." footer line sits just below the fold** on the landing screen at this viewport (measured at y = 679 with a 625 px viewport; the rest of the screen content ends at 619 px). It is on the page in every state as the UX contract requires, but a first-time visitor has to scroll 54 px to read it. Evidence: below-fold element probe in this run; `contracts/slice.md` line 21 / `design/ux-contract.md` line 39 ("persistent footer line").
6. Small craft note visible in `ours-first.png`: the privacy line is a centred flex row whose icon sits 8 px left of a two-line paragraph and is vertically centred against it (icon box 413,590 · text box 432,577). At 1366 px the shield reads as floating beside the text rather than leading it. Cosmetic.

## Screens for the manifest

- `evidence/ux-benchmark/ours-first.png` — first screen, 1366x625, scale 1, viewport only.
- `evidence/ux-benchmark/ours-outcome.png` — report after the task, 1366x625, scale 1, viewport only.
- Supporting (not scored): `ours-after-paste.png`, `ours-verify-arbitration.png`.
