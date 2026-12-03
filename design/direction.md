# Design direction: ClauseFinder

Chosen with `python3 scripts/pick_direction.py`, then adapted. Record the base id: product-grade.

## Direction
Light, calm, precise — like a signed-off product from a funded team. A first-time user should feel in the first 3 seconds: "this is a serious tool that will read the thing I'm about to sign; I know exactly what to do."

## Palette
Real colours, each with a job. At least five. Say where each is used and where it must not be.
- Surface: `#FCFCFC` — page background everywhere; must not carry meaning.
- Text: `#0D0D0D` — primary ink for headings, sentences and quotes.
- Accent (primary action only): `#7C4DFF` — the one violet; used for the "Find the red flags" button, the focused finding, the highlighted phrase underline. Never for severity, never for decoration.
- Muted: `#5D5D5D` — secondary text: rule IDs, counts, captions. Never below 12px, never for the primary action.
- Line: `#E5E5E5` — hairline borders and input outlines. Not used inside text.
- Tint: `#F2F2F6` — the large rounded container behind the report/source panes; also the "Example" chip. Not used as a status colour.
- Serious (semantic): `#C92A2A` — the "Serious" severity icon, count and finding left-edge; never a background wash, never for buttons.
- Worth knowing (semantic): `#B8860B` — "Worth knowing" severity marks.
- Standard (semantic): `#5D5D5D` — "Standard" severity marks (quiet by design).
- Success (semantic): `#2F9E44` — the empty-result state ("No red flags found in this text") and copy confirmation only.

Severity is never colour-only: every finding shows its severity word and a distinct Lucide icon.

## Fonts
Two typefaces. Name each in backticks and say what it is for.
- Display: `Geist` — headings, finding titles, buttons (weights 400/500/700).
- Text: `Geist` — body, quotes, meanings (same family; hierarchy from size and weight, not from a second face).
- Data (numbers, code only): `Geist Mono` — rule IDs (e.g. ARB-1), counts, word/time stats. Nothing else.
Size scale: body 16px, small 14px, quotes 17px, headings 28/20px; never below 12px (labels 12px uppercase +0.5px tracking). Line height 1.5 for text.

## Layout archetype
One centered column that becomes a two-pane workspace. Landing state: a single centered column (max-width 720px) — plain heading, one supporting sentence, a tall textarea with a soft shadow, and a row with the primary button ("Find the red flags") plus a quieter "Try a real example" button; below the fold only a short privacy line ("Your text never leaves this tab — no uploads, no accounts") and a "See the 51 rules" link. Report state: a two-pane workspace (max-width 1200px, 24px radius container with the tint background): left pane = findings list (the report, one card per finding); right pane = the full pasted text as a scrollable source pane with live highlights. A slim summary bar (counts · reading time saved · copy button) spans both panes at the top. The single primary action stays obvious in each state: "Find the red flags" while composing; "Copy report" once the report exists. On 390px the panes stack: summary bar, findings, then the source pane; a finding tap scrolls the source pane to the highlighted sentence.

## Signature element
The verbatim quote card: every finding leads with the exact sentence from the user's own text, set in 17px text on white with the matched phrase marked by an accent underline; above it, a severity word + icon and the rule name with its ID in mono ("ARB-1 · Binding arbitration" — inspectable, not a black box). The card's left edge carries the severity colour. In a screenshot, the wall of quoted sentences is the product.

## Why this fits the user
A working adult or student on a laptop or phone, 30 seconds before clicking "I agree", slightly wary and in a hurry. They need to trust what they see instantly: light paper, one accent, and real sentences from their own document do that; dark "hacker" chrome, glow and scores would feel like a gimmick and would undercut the evidentiary point. Calm whitespace says "this is a careful tool"; the two-pane workspace mirrors the physical act of holding a contract and pointing at a line.

## What this is not
- A dark theme with cyan/magenta accents and terminal type — rejected: the product's promise is "read your own document with me"; the ChatGPT/Kiro bar the owner set is light, and near-black legal text belongs on paper, not on neon.
- A gamified "scary clauses" haunted-house skin — rejected: trust is the feature; severity is communicated with one calm red and plain words.
- A dashboard with charts, gauges and a 0–100 "fairness score" — rejected: scores are unverifiable; the verbatim sentence is the product's evidence and needs no number.

## References
Real products studied (captures in `design/references/`): ChatGPT web (centered input as the whole product; input view → working-document view transition), Kiro (tinted rounded container, one accent, quiet labels), ToS;DR (borrowed the public issue vocabulary — arbitration, class action waiver, unilateral changes, termination — for rule family names; skipped their letter grades and directory layout; details in `design/references/notes.md`).
