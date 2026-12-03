# Visual Refinement Brief

- **Model:** `vultr/mimo-v2.6-pro`
- **Model grade:** `weak` (model pass=`False`, effective pass=`False`)
- **Summary:** The bones are calm and the hierarchy mostly holds, but the whole page renders on a warm beige canvas instead of the #FCFCFC token, the textarea shows a permanent violet focus glow on an un-surfaced input, and orphaned icon/gutter spacing plus cramped mobile heading leading make it read as unfinished rather than shippable.

## Defects & CSS/Layout Fixes (Top 6)

1. **[HIGH | both] Page surface**
   - Observed: The page background renders as a warm beige (~#E9E7E1) across the entire viewport on both desktop and mobile, and the textarea interior is the same tone — so the app never uses the approved #FCFCFC canvas or the white --bg-surface for its input. The specified 'light paper' identity is lost and the tint token appears to be leaking onto the page background.
   - Fix: html, body { background: var(--bg-canvas); /* #fcfcfc */ }
body * { background-color: initial; } /* remove the beige override on .app-shell/html */
/* reserve the tint strictly for the report container */
.report-shell { background: var(--tint); border-radius: var(--radius-lg); }
2. **[HIGH | both] Textarea / active state**
   - Observed: The empty textarea carries a 1-2px violet border plus an outer violet halo with nothing focused in the screenshot, so the idle state looks focused and the accent is used as decoration rather than for selection/primary action. It also sits directly on the canvas with no surface fill or hairline, so it reads as a hole in the page.
   - Fix: textarea { background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); box-shadow: var(--shadow-1); padding: var(--sp-4); transition: border-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out); }
textarea:focus-visible { outline: none; border-color: var(--accent-primary); box-shadow: 0 0 0 3px var(--highlight-active); } /* violet only on real focus */
3. **[MEDIUM | both] Accent discipline**
   - Observed: The brand mark icon and the 'See the 51 rules ↗' footer link both render in the violet accent, so three violet elements compete on one screen while the accent is reserved for the primary action, selection and highlight.
   - Fix: .brand-mark { color: var(--text-primary); }
.footer-link { color: var(--text-muted); text-decoration: underline; text-underline-offset: 3px; font-size: var(--text-small); }
.footer-link:hover { color: var(--text-primary); } /* keep var(--accent-primary) for the CTA only */
4. **[MEDIUM | both] Buttons**
   - Observed: 'Find the red flags' and 'Try a real example' are fully rounded pills (~999px radius) instead of the 14px control radius in the radius scale, which softens the 'precise' tone and breaks the single radius scale for controls.
   - Fix: .btn, .btn-primary, .btn-secondary { border-radius: var(--radius-md); /* 14px, not var(--radius-pill) */ padding: var(--sp-3) var(--sp-6); font-size: var(--text-body); font-family: var(--font-display); font-weight: 500; }
5. **[MEDIUM | both] Privacy microcopy row**
   - Observed: The small privacy icon is detached ~30px to the left of the centred text block, floating alone in the gutter as a stray dot, while the sentence wraps to 2 lines on desktop and 3 on mobile — longer than the 'short privacy line' the direction calls for.
   - Fix: .privacy-line { display: flex; align-items: flex-start; justify-content: center; gap: var(--sp-2); max-width: 46ch; margin-inline: auto; text-align: left; font-size: var(--text-small); color: var(--text-muted); line-height: 1.5; }
.privacy-line svg { flex: none; width: 16px; height: 16px; margin-top: 3px; } /* icon inline with the first line, no fixed left offset */
6. **[MEDIUM | desktop] Vertical rhythm / footer**
   - Observed: A ~160px band of dead space sits between the privacy line and the footer, the footer then leaves another ~45px to the bottom edge, and the 'ClauseFinder' lockup is hard-left aligned against the column edge while every other element is centred — the column reads top-heavy and misaligned rather than optically centred in the 720px measure.
   - Fix: main { max-width: var(--content-narrow); margin-inline: auto; min-height: 100dvh; display: flex; flex-direction: column; justify-content: center; gap: var(--sp-8); padding-block: var(--sp-16); }
footer { margin-top: var(--sp-12); } /* collapse the orphan gap */
.brand { display: flex; align-items: center; gap: var(--sp-2); margin-bottom: var(--sp-6); } /* keep left-aligned, tighten to the heading block */
