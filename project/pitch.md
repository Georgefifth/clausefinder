# Pitch draft (claims provisional until the flow runs)

**The situation:** You're about to click "I agree" on 6,000–18,000 words of legalese. You don't read it — nobody does — and clauses like forced arbitration, indemnification and "we can end your account at any time" get accepted blind. Existing tools either grade services you're not signing up for (ToS;DR), hand you an unverifiable AI score (TermSight), or match keywords with rules you can't see (SEO paste-boxes).

**The first product action:** Paste the terms (or click "Try a real example" — a real excerpt of Discord's ToS), press **Find the red flags**.

**The visible result:** In under three seconds, a ranked report: every red flag shown as **the exact sentence from your own text**, the rule that matched it (inspectable — e.g. "ARB-1 · Binding arbitration", named after ToS;DR's public issue vocabulary), a one-line plain-English meaning ("Disputes with the company go to a private arbitrator, not a public court"), and one concrete thing you can do about it. Click a finding and the sentence lights up in your own text — verify it yourself, don't trust us. Copy the report to send it to anyone.

**Why you can trust it:** The scanner is 51 deterministic rules you can read in the repo (no AI, no API keys, no black box), and we tested them against six real policies (Apple, Discord, Google, Microsoft, Spotify, Steam) before building anything else — 132 verified flags, 2.3% false positives, every arbitration/indemnity/unilateral-change/termination clause caught. Nothing you paste leaves your browser tab.

**The ten-second demo:** open the link → click "Try a real example" → see Discord's actual arbitration clause, the jury-trial waiver, and the "we can terminate your account for any reason" sentence — each quoted verbatim, each clickable to its source.

*Not legal advice — a reading aid that shows you what the words say.*
