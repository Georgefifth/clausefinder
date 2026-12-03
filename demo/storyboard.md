# Demo storyboard

Limit: 180 s (project/config.json `video_max_seconds`). Rendered at 116.97 s — the measured times below come from the assembled timeline (`demo/timeline.json`).
Product-first: the first `live` row starts at 12.93 s and live footage makes up just over half of the runtime (59.94 s of 116.97 s). No opening title card — the first row is a domain-native problem hook.
Every number spoken or shown exists in `project/claims.md` (audited by `python3 scripts/audit_claims.py`).

| start | end | type | on screen | narration (one idea per line, spoken plainly) |
|---|---|---|---|---|
| 0 | 12.93 | slide | Card flip + stamp: a sign-up card ("Review the Terms of Service · 9,769 words") flips to reveal the buried clauses (Binding arbitration ARB-1, Class-action waiver CAW-1, Termination at any time TRM-1) and gets stamped FLAGGED | Every app asks the same thing: agree to the terms. Nobody reads the wall of legal text — so clauses like binding arbitration get accepted blind. |
| 12.93 | 25.67 | live | ClauseFinder landing; cursor clicks "Try a real example"; the ranked report appears | ClauseFinder shows you what you're agreeing to. Click Try a real example — this is Discord's real terms of service. The red flags come back instantly, ranked by severity. |
| 25.67 | 37.17 | live | Report cards close up: verbatim quoted sentence with the matched phrase marked, rule name + ID, plain-English meaning, one action line | Every flag shows the exact sentence from your own text. The rule that matched it, with its ID. What it means in plain English. And one concrete thing you can do. |
| 37.17 | 48.97 | live | Click the binding-arbitration card; the source pane scrolls and the exact sentence lights up highlighted | Click a finding, and the sentence lights up in your own document. You don't trust a score — you verify the words yourself. Nothing you paste ever leaves your browser tab. |
| 48.97 | 56.57 | live | "Copy report" clicked; "Report copied" confirmation in the summary bar | Copy the report, and you get a plain-text summary of every flag — ready to send to anyone. |
| 56.57 | 72.87 | live | "Scan different text"; Steam's real subscriber agreement pasted into the box; a fresh ranked report appears | Try your own text. Scan different text, and paste Steam's subscriber agreement — 7,726 words. The scanner catches the unilateral amendment and the termination-without-notice clause, each with its exact sentence. |
| 72.87 | 86.70 | slide | Live data flow diagram: pasted text → 51 deterministic rules (negation guards) → ranked findings; payload tray shows the finding fields; footer: 51 rules · 2.3% false positives · 0 uploads | How it works: your text goes through 51 deterministic rules — patterns with negation guards — right in the browser. No AI calls, no backend. Each finding carries its verbatim quote. |
| 86.70 | 104.30 | slide | Benchmark bars: 132 flags across six real policies (Apple, Discord, Google, Microsoft, Spotify, Steam); 2.3% false positives against the 25% kill line; zero missed arbitration/indemnification/unilateral-change/termination clauses; honest limitation note | Before any interface existed, the ruleset was tested against six real policies. 132 flags. 2.3 percent false positives. And every arbitration, indemnification, unilateral-change and termination clause caught. |
| 104.30 | 116.97 | slide | Callback closing: reading by hand 49 min → ClauseFinder seconds; devwoc.vercel.app and github.com/Georgefifth/clausefinder side by side | Reading this by hand takes about 49 minutes. ClauseFinder takes seconds. It's live now — paste the next terms of service you're about to accept. Every rule is readable on GitHub. |

Rendered from real footage of https://devwoc.vercel.app (capture in `demo/capture/`, beats in `demo/beats.json`, assembly in `demo/remotion/`, timeline in `demo/timeline.json`).
Footnote shown in the video: "Not legal advice — a reading aid that shows what the words say."
L1 automated verification passed (evidence/demo-verify/verification.json: 1920x1080, -16.24 LUFS, max silence 1.1 s, zero failed checks).
