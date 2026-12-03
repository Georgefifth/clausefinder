# L2 visual review — demo video (contact sheet + 2 zoom frames)

verdict: FAIL

1. **Beat 1 hook is visually broken — the flip card's body never renders.** The "What you actually agreed to" card shows only the "THE BURIED CLAUSES" chip, the heading, and the FLAGGED stamp; the whole card body is blank white for the entire 0–13 s beat. The promised reveal — the three clauses ARB-1 Binding arbitration, CAW-1 Class-action waiver, TRM-1 Termination at any time — appears in no contact-sheet cell (2.4 s, 6.6 s, 7.3 s, 12.2 s) and not in either zoom frame (`frames/f01-2.4s.png`, `frames/f02-12.2s.png`: heading at top, ~500 px of empty card, stamp bottom-right). Also missing: the card's front face ("Review the Terms of Service · 9,769 words") is never visible in any beat-1 cell — the card starts already flipped and empty. The video's first 13 seconds — the hook — end on a big empty card, which reads as a render bug to a judge.

2. (Minor, unverifiable at this budget) Beat 5 "Report copied" confirmation: the copy click is on screen at 00:51.2 and the report text beats follow, but the confirmation label is not legible in the contact sheet and no provided zoom frame covers 50–58 s — recorded as not confirmed, not as a defect.

3. (Minor, cosmetic) Caption bars sit at top-center on several live-report beats (00:17.1–00:56.0) and at bottom-center on others (Steam beats, slides), rather than consistently slim-bottom. On the card close-ups (00:26.8, 00:31.6) the top bar covers the app's top summary row; no buttons, cards, or highlighted sentences are obscured, so it is a consistency nit, not an obstruction.

## What passed (checked against the contact sheet)

- All 9 beats occur at their expected times; nothing black, nothing blank, no frozen duplicates — every cell differs from its neighbors.
- Live beats: light-mode product clearly visible and not cropped or washed out — landing with both buttons (00:17.1), ranked report with violet "Copy report" (00:19.4), finding cards with quote/ID/In plain English/What you can do (00:26.8–00:36.5), sentence highlighted amber in the source pane after the arbitration click (00:41.4–00:48.8), Steam paste + fresh findings with "Steam Subscriber Agreement, pasted in full" tag (01:00.9–01:05.8).
- Slides: titles large and legible; architecture slide shows the Paste → 51 rules → Ranked findings flow with 2.3% / 0 uploads footer chips (01:15.5–01:25.3); benchmark slide numbers readable (132 flags, 2.3% false positives, missed: 0, limitation note) (01:35.0–01:39.9); closing slide carries both URLs devwoc.vercel.app and github.com/Georgefifth/clausefinder (01:44.8–01:54.5); transitions are clean wipes/zoom-outs.
- Captions are slim pills, never covering cards or key buttons.

## Single most important fix

Fix the CardFlipStamp scene so the three buried-clause lines (and the sign-up front face) actually render — then re-render. Do not ship the video with the first 13 seconds showing an empty card.

---

## Round 2 after repair

verdict: PASS

Re-inspected the re-rendered video with a 2-image budget: fresh contact sheet `contact-24.jpg` + full-res `frames/f01-2.4s.png`.

1. **Beat 1 back face is fixed — verified at full res.** At t=2.4 s the card renders every promised element, all legible: "THE BURIED CLAUSES" chip, heading "What you actually agreed to", detail line "Binding arbitration. A class-action waiver. Termination at any time.", the red-barred quote "…we reserve the right to suspend or terminate your account … for any reason…", and the source footer "Discord Terms of Service — flagged as TRM-1, Serious". No blank body. At sheet scale all four beat-1 cells (00:02.4/00:06.6/00:07.3/00:12.2) now carry visible card text, and the FLAGGED stamp is present in the 00:06.6 and 00:12.2 cells (the stamp's appear-cycle between cells matches the primitive's animation and was not flagged in round 1).
2. **Front sign-up face: NOT VISUALLY VERIFIED (not a confirmed defect).** The contact sheet's first beat-1 cell is sampled at ~2.4 s — after the repaired 2.0 s flip — so the claimed 0–2.0 s front hold ("Review the Terms of Service · 9,769 words") is not captured in any provided image and could not be inspected within the 2-image budget. The indirect evidence is consistent with the repair: f01 at 2.4 s catches the card still mid-settle (tilted), exactly what a 2.0 s flip should look like 0.4 s later, whereas in the broken render the card sat flat and empty at the same timestamp. Residual risk if the front face were still broken: the beat still opens with the "You agreed to all of this" hook line and a filled, stamped reveal — the narrative lands without the sign-up face. Recommend (optional, not QC-blocking): if a frame at ~1.0 s can be extracted cheaply, confirm the front rows once.
3. **Nothing else changed or broken at sheet scale.** Live beats identical to round 1: landing + report (00:17.1), card close-ups (00:26.8–00:36.5), arbitration highlight in the source pane (00:41.4–00:48.8), Copy-report beats (00:51.2–00:56.0), Steam paste with the "Steam Subscriber Agreement, pasted in full" tag (01:00.9–01:05.8). Architecture slide with flow chips and 2.3% / 0 uploads footer (01:15.5–01:25.3), benchmark slide with 132 / 2.3% / misses 0 and the limitation notes box (01:35.0–01:39.9), and the closing CTA with both URLs devwoc.vercel.app and github.com/Georgefifth/clausefinder (01:44.8–01:54.5) all render as before. No black/blank/frozen cells anywhere.

**Round-2 conclusion:** the round-1 blocker (empty card through the whole hook) is fixed and confirmed. The only open item is the unverifiable-within-budget front-face hold, for which all available evidence is consistent with the repair. Video is fit to submit.
