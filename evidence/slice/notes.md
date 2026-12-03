# Slice notes — ClauseFinder

Date: 2026-12-03 (early hours of Dec 4 EST) · Build: https://devwoc.vercel.app · Local: http://localhost:5173

## Screenshots

1. `screenshot-1-desktop-landing.png` — desktop landing (1366x625): centered column, headline, textarea hero, one violet primary button + quieter example button.
2. `screenshot-2-desktop-report.png` — desktop report state: summary bar, findings list (left), source pane with underlined flagged sentences (right), in the tinted container.
3. `screenshot-3-mobile-landing.png` — mobile landing (390x760).
4. `screenshot-4-mobile-report.png` — mobile report: panes stacked (summary → findings → full text).
5. `screenshot-5-use-case-full-discord-tos.png` — the representative case: the full 9,769-word Discord ToS pasted, 24 findings ranked.

## What is real

- The scanner is the real, validated engine (`src/engine/rules.ts`, `src/engine/scan.ts`): 51 deterministic rules, 6–25 ms per real policy, no network calls, no AI, no API keys.
- Every displayed finding quotes the user's own pasted text at its exact character offsets (machine-verified: 24/24 verbatim on the full Discord ToS; the smoke test asserts offsets on all six corpus policies).
- The instant demo is a real excerpt of Discord's actual Terms of Service, labelled on screen (898 words → 11 findings, 10 Serious).
- Copy report puts a complete plain-text report (with the required source note) on the clipboard — verified on the deployed HTTPS build with Playwright clipboard permissions.
- The "not legal advice" line is visible in every state and carried in the copied report.
- No-match, too-short-input, and re-scan states all work with the exact contract wording.

## What is stubbed

Nothing. There are no mocked flows, no placeholder data, no fake numbers. Every count and time figure on screen is computed from the pasted text in the browser.

## What I would change with more time

- Same-sentence de-duplication across rule families: two findings can share one sentence (e.g. Apple's repeat-infringer sentence shows under both "They can end your account" and "Copyright enforcement"). True in both cases, but slightly noisy.
- A "jump to next finding" keyboard flow (each finding is already reachable by keyboard; a roving listbox would be smoother).
- Scroll-then-highlight uses the new scroll-method promises where available and degrades gracefully elsewhere; Safari/Firefox show the highlight a beat early on very long scrolls.
- Aria-live announcement of scan completion for screen-reader users (the result count is in the DOM but not announced).

## Three honest weaknesses

1. **Ruleset coverage is deliberately narrow**: 51 rules in 13 families, tuned and measured on six real policies (2.2% false positives). Policies phrased unusually (or in languages other than English) will get fewer or no flags — the honest empty state covers this, but the tool is English-legal-text-shaped.
2. **The plain-English meanings are generic per rule**, not personalised to the matched sentence's context; a sentence whose surrounding context softens the clause still gets the rule's standard meaning. We chose determinism and inspectability over per-sentence nuance (that trade-off is the product's thesis, but it is a real limitation).
3. **No persistence by design**: refreshing clears the scan (a privacy property), which also means an accidental reload costs the user their result — the copy report is the only way to keep it.
