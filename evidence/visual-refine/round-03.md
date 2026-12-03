# Visual Refinement Brief

- **Model:** `vultr/mimo-v2.6-pro`
- **Model grade:** `passable` (model pass=`False`, effective pass=`False`)
- **Summary:** The landing state is clean and readable, but it ships with token drift (wrong canvas/surface colors, violet spent on decoration), an orphaned footnote icon, and a cramped 3-line mobile headline, so it reads as a good draft rather than a finished commercial product (the report state was not visible to verify).

## Defects & CSS/Layout Fixes (Top 6)

1. **[HIGH | both] Page background & textarea surface**
   - Observed: The page renders a warm grey-beige (~#ECEAE8) instead of the --bg-canvas #FCFCFC token, and the textarea fill is the same beige rather than --bg-surface #FFFFFF, so the input reads as a hole in the page instead of paper on paper and the whole app loses the 'light, calm, precise' tone.
   - Fix: body { background-color: var(--bg-canvas); color: var(--text-primary); } textarea { background-color: var(--bg-surface); } — remove any hard-coded beige/gray background overrides (e.g. on body, .app, .composer) so var(--bg-canvas) and var(--bg-surface) resolve as authored.
2. **[MEDIUM | both] Textarea border / accent use**
   - Observed: The textarea shows a persistent ~2px violet border with a violet-tinted glow at rest (desktop and mobile), spending the single accent on decoration instead of reserving it for the primary action and focus.
   - Fix: textarea { border: 1px solid var(--border-subtle); border-radius: var(--radius-md); box-shadow: var(--shadow-1); transition: border-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out); } textarea:focus-visible { border-color: var(--accent-primary); box-shadow: var(--shadow-2), 0 0 0 3px var(--highlight); outline: none; }
3. **[MEDIUM | both] Privacy footnote row**
   - Observed: A tiny orphaned glyph sits ~30px to the left of the centered privacy sentence, outside the text block's left edge on both desktop and mobile, looking like a rendering accident rather than an icon-in-line.
   - Fix: .privacy-note { display: flex; align-items: center; justify-content: center; gap: var(--sp-2); max-width: 46ch; margin-inline: auto; } .privacy-note svg { width: 16px; height: 16px; flex: none; color: var(--text-muted); } — or drop the icon and keep a single centered text line with color: var(--text-muted); font-size: var(--text-small); line-height: 1.5;
4. **[MEDIUM | mobile] Hero heading wrap**
   - Observed: At 390px the headline breaks into three lines with an awkward 'you're / agreeing to.' split and pushes the supporting copy and textarea tight against it, making the top of the screen feel cramped versus the airy desktop hierarchy.
   - Fix: @media (max-width: 480px) { .hero h1 { font-size: 24px; line-height: 1.25; text-wrap: balance; margin-top: var(--sp-6); } .hero-lede { margin-top: var(--sp-4); text-wrap: pretty; } }
5. **[MEDIUM | both] Brand icon & footer link accent**
   - Observed: The logo glyph and the 'See the 51 rules' footer link are rendered in the violet accent even though the direction reserves --accent-primary for the primary action, the focused finding and the highlight underline — here it becomes decoration and creates two competing violet elements next to the real primary button.
   - Fix: .brand svg { color: var(--text-primary); } .footer-link { color: var(--text-primary); text-decoration: underline; text-decoration-color: var(--border-subtle); text-underline-offset: 3px; } .footer-link:hover { text-decoration-color: var(--text-muted); } — keep var(--accent-primary) only on .btn-primary and highlight styles.
6. **[MEDIUM | desktop] Supporting sentence measure**
   - Observed: The supporting line wraps to a two-word orphan ('and nothing is saved.') at the right edge of the full 720px column, breaking the calm centered rhythm under the headline.
   - Fix: .hero-lede { max-width: 34em; margin-inline: auto; text-wrap: pretty; font-size: var(--text-body); line-height: 1.5; color: var(--text-muted); }
