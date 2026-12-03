# ClauseFinder

ClauseFinder shows you the red flags in any terms of service — the exact sentence, in plain English — before you click agree.

**Try it live: https://devwoc.vercel.app** — instant demo: click **Try a real example** and a ranked report on a real excerpt of Discord's Terms of Service appears in seconds. No account needed. Then paste any policy of your own.

Paste any policy (or load the bundled real example). The 51 deterministic rules run entirely in your browser; nothing you paste is uploaded, saved, or sent anywhere. Every red flag displays the verbatim sentence from your own text, the rule that matched it, a plain-English meaning, and one concrete action you can take.

**Not legal advice** — a reading aid that shows you what the words say.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. Tests: `npm test`.

## How it works

- `src/engine/rules.ts` — the ruleset: 51 deterministic rules (patterns, negation guards, severities, plain-English meanings, action lines), inspectable in the repo and from the app's "See the 51 rules" view. Rule families use ToS;DR's public issue vocabulary so its users feel at home.
- `src/engine/scan.ts` — sentence segmentation, matching, guards, family de-duplication and ranking. Deterministic and fast (a full 18,000-word policy scans in ~20 ms).
- `scripts/validate-ruleset.ts` / `scripts/smoke-ruleset.ts` — the ruleset was validated against six real policies (Apple, Discord, Google, Microsoft, Spotify, Steam) before any UI was built: 132 flags, 2.3% false positives, every arbitration/indemnification/unilateral-change/termination clause caught. Evidence in `evidence/ruleset-validation/`.
- No backend, no API keys, no AI model calls, no analytics, no storage.

## Credits

Built for the Dev Winter of Creativity hackathon (Cybersecurity & Digital Privacy theme). Rule-family naming borrows ToS;DR's public issue vocabulary; icons are Lucide; fonts are Geist.
