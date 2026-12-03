# Approved visual expectations (from the accepted design direction)

The direction is "light, calm, precise — like a signed-off product from a funded team". The reference images show the quality bar: a centered input as the whole product on the first screen (reference 1), and a large rounded tinted container holding the real product UI in the result state (reference 2).

## First screen (desktop 1366x625 and mobile 390x760)
- What must draw attention first: one plain headline ("Paste any terms of service. See what you're agreeing to.") in near-black ink on a near-white (#FCFCFC) page.
- What must be visible without scrolling: the headline, one supporting sentence, the textarea (the product's hero, with a soft shadow), a single violet (#7C4DFF) primary button ("Find the red flags") and a quieter outlined secondary button ("Try a real example"). Below the fold only: the privacy line ("Your text never leaves this tab, and nothing is saved — refreshing clears it…"), a "Not legal advice." footer line and a "See the 51 rules" link.
- Hierarchy comes from size and weight, never from extra accent colours. Exactly one accent colour is allowed on this screen: the primary button. All other text is near-black or a single muted grey (#5D5D5D).
- Type: Geist (body 16px, headline 28px shrinking gracefully on small screens); Geist Mono only for rule IDs and numbers. No all-caps labels except 12px severity/family chips.
- The screen should feel like a calm single-purpose tool, not a dashboard: one centered column (max 720px), generous whitespace, no boxes beyond the input and buttons.

## Result screen (report state)
- A slim summary bar spans the top: severity counts (Serious / Worth knowing / Standard) each with its own icon and label (never colour alone), the reading-time-saved line with the word count, and the "Copy report" button as the single primary action of this state.
- Below it one large rounded tinted (#F2F2F6, 24px radius) container split in two panes: left, the findings list; right, the full pasted text ("Your text, with every flag marked") with every flagged sentence underlined in the accent colour.
- What must draw attention first: the findings list. Each finding card leads with the verbatim sentence (17px) on a white card with a severity-coloured left edge; the matched phrase is underlined in the accent colour; above the quote sit the severity word + icon and the rule name with its inspectable ID (e.g. "ARB-1 · Binding arbitration"); below it a one-line plain-English meaning and a "what you can do" action line.
- Clicking a finding scrolls the matching sentence in the source pane into view and highlights it — the verification mechanic must be obvious.
- At 390px the panes stack (summary, findings, then the full text); tapping a finding auto-scrolls to the highlighted sentence; primary buttons are full width and at least 44px tall; no horizontal scrolling anywhere.
- Never: gradients, glow, dark chrome, scores or gauges, decorative illustration, more than one accent colour, or a second primary action per state.
