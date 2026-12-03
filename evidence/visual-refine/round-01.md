# Visual Refinement Brief

- **Model:** `vultr/mimo-v2.6-pro`
- **Model grade:** `passable` (model pass=`False`, effective pass=`False`)
- **Summary:** The landing state is tidy but ships off-token: a warm beige canvas instead of the specified near-white, a permanently violet input that destroys focus-state clarity, and a large dead zone between the privacy note and the footer on desktop.

## Defects & CSS/Layout Fixes (Top 6)

1. **[HIGH | both] Page surface / canvas**
   - Observed: The whole app renders on a warm beige/grey (~#E9E6E1) instead of the specified #FCFCFC surface, so the 'light, calm, precise' paper feel reads as a themed/mocked-up beige, and white cards/inputs will not separate cleanly from it.
   - Fix: html, body { background-color: var(--bg-canvas); } — set the app shell to var(--bg-canvas) and reserve var(--bg-surface) for the textarea/cards so surfaces read as white-on-paper.
2. **[HIGH | both] Textarea / focus state**
   - Observed: The textarea carries a violet 1.5px border plus a violet glow at rest on both viewports, so the accent fires outside its allowed jobs and the field looks permanently focused — there is no distinguishable hover/focus state. Corners are also near-square (~4px) with a visible native resize grip, clashing with the 14px control radius.
   - Fix: textarea { border: 1px solid var(--border-subtle); border-radius: var(--radius-md); box-shadow: var(--shadow-1); resize: none; } textarea:focus-visible { outline: none; border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--highlight), var(--shadow-2); }
3. **[MEDIUM | desktop] Vertical rhythm / footer**
   - Observed: Roughly 200px of empty space sits between the privacy line and the 'Not legal advice · See the 51 rules' footer pinned to the bottom of the viewport, leaving the content block floating in a void instead of a deliberate centered composition.
   - Fix: main { min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding-block: var(--sp-16); } and pull the footer into flow with margin-top: var(--sp-16) (not position-fixed/bottom-pinned) so the gap collapses.
4. **[MEDIUM | both] Display heading hierarchy**
   - Observed: The second display line 'See what you're agreeing to.' is dropped to muted grey at identical size/weight to the ink line above it, producing a two-tone headline that loses primary-ink contrast where the direction requires headings in --text-primary.
   - Fix: .hero-title span { color: var(--text-primary); } — keep hierarchy from size/weight only (e.g. second line at var(--text-lg) or font-weight 400), never from --text-muted on display type.
5. **[MEDIUM | mobile] Mobile heading + lead-in**
   - Observed: At 390px the display heading wraps to three lines in tight ~1.15 leading and nearly touches the supporting sentence (only ~8px of air), making the top of the screen read cramped before the input.
   - Fix: .hero-title { font-size: clamp(22px, 6.4vw, var(--text-xl)); line-height: 1.25; margin-bottom: var(--sp-4); } .hero-sub { font-size: var(--text-small); line-height: 1.5; } to restore the 4px spacing-scale gap between blocks.
6. **[MEDIUM | both] Privacy note**
   - Observed: A small detached shield icon sits far left of the centered privacy sentence (offset ~40px away on desktop, an orphan tick at the left edge on mobile), reading like a stray glyph rather than part of the line.
   - Fix: .privacy-note { display: inline-flex; align-items: center; gap: var(--sp-2); justify-content: center; } with the icon at 14px and color: var(--text-muted) so it stays locked to the text it annotates.
