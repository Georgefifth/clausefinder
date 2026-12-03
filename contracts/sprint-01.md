# Contract: sprint-01 — keyboard parity on findings + public source repo

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on what "done" means.
Each line is a behaviour the evaluator can check in a real browser or with a command. Use Given / When / Then.
Tick a box only when the evaluator's report says the behaviour passed.

## Scope

Close the last open interaction P3s from `evaluation/slice-round-2.md`: the finding card is mouse-clickable but has no keyboard affordance, and the selection guard (drag-select inside a card must not jump) must hold on the same build. Deliver the source as a clean public GitHub repo and set `repo_url` so the fresh-clone test and the Devpost submission link work.

## Checks

- [x] Given the report state after clicking "Try a real example", when pressing Tab repeatedly from the "Copy report" button, then each finding card is its own tab stop: `document.activeElement` is the card `<article>` element and the accent focus ring (2px `--accent-primary` outline) is visible on it.
- [x] Given keyboard focus on a finding card, when pressing Enter, then the jump happens exactly as with a mouse click: the source pane scrolls the matching sentence into the viewport and it is highlighted (the pulse/highlight is in-viewport and contains the flagged sentence).
- [x] Given keyboard focus on a finding card, when pressing Space, then the jump happens and the page does not scroll first (the Space key's default page-scroll is suppressed; the flagged sentence ends up highlighted in-viewport).
- [x] Given keyboard focus on a card's inner "See it in the text" button, when pressing Enter, then the jump fires exactly once — no double scroll or double pulse from the card-level keyboard handler.
- [x] Given a mouse drag that selects text inside a finding card body, when releasing the mouse, then no jump occurs (the selection guard from the r2 fix stays intact) and the selected text stays selected.
- [x] Given a plain mouse click on a card body with no text selected, then the jump still happens (regression check for the r2 fix).
- [x] Given the public GitHub repo URL recorded as `repo_url` in `project/config.json`, when an anonymous client requests it (`curl -s -o /dev/null -w "%{http_code}" <repo_url>`), then it returns 200 (public, no auth).
- [x] Given the repo push completed, when running `git ls-remote <repo_url> HEAD` and `git rev-parse HEAD` locally, then the two commit hashes are identical (judges clone what we have).
- [x] Given the pushed tree, when running `git ls-files | grep -E '(^|/)\.env'` and `git grep -l -E 'ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY'` in a fresh clone, then both return nothing (zero secrets and zero .env files in the public repo).
- [x] Given the live URL `https://devwoc.vercel.app` after the redeploy, when the keyboard checks 1–4 above are run against it, then they pass on the live build, and `node scripts/browser/probe.mjs https://devwoc.vercel.app --out evidence/probe` exits 0.

## Edge cases

- [x] Given keyboard focus on a card that is already active (`card-active`), when pressing Enter again, then it re-jumps without errors (idempotent).
- [x] Given a keyboard-only session that Tabs from the landing page through scanning the example, then Tab reaches the first finding card before its inner button, in reading order (no focus trap, cards in DOM order).
- [x] Given a fresh clone of the repo, when running `npm install && npm run build`, then the build succeeds (the repo is self-contained; no files outside git are needed).

## Not in this contract

- No new product features, no ruleset changes, no visual redesign (the landing headline, card layout and copy stay as evaluated in slice round 2).
- No screen-reader announcement testing beyond the existing labels (the inner jump button keeps its aria-label).
- No full fresh-clone server test — that is Stage 5's `scripts/fresh_clone_test.sh` on the current commit.
