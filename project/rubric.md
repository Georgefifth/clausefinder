# Rubric: Dev Winter of Creativity (devwoc)

Source pages are in `project/devpost/` (fetched 2026-12-03 by `scripts/devpost_intake.py`). Quote the rules when the wording matters. Do not paraphrase a requirement into something easier.

## Hackathon

**Dev Winter of Creativity — "A Global Multidisciplinary Innovation Hackathon"**, hosted on Devpost at https://devwoc.devpost.com/. Organizer appears to be "Hackspire" (Devpost category tags: *Hackspire AI, Enterprise, Low/No Code, Productivity*). First edition: 18 registered participants, 7 non-cash prize categories, judges listed as "To be Declared soon" plus two named judges. Open to 12 innovation domains; a submission picks one primary domain and may combine fields.

## Deadline and time budget

- Deadline: **Dec 4, 2026 @ 5:00pm EST** → ISO `2026-12-04T17:00:00-05:00`.
- Days left today (Dec 3, 2026): **~1.3 days (~31 hours)**. Fewer than 4 days remain, so scope must be small and sharp: one interactive web product with a zero-install instant demo, one real verifiable output, deployable and recordable in that window.
- Feature freeze (deadline − 3 days = Dec 1) has already passed — the rubric-default schedule cannot be followed. Compressed plan: **feature freeze tonight, Dec 3 @ 11:00pm EST**; **video recording Dec 4 morning**; submission package ready by **Dec 4 @ 2:00pm EST**, submitted well before the 5:00pm deadline.
- Video-recording date (deadline − 2 days = Dec 2) also passed; video is made Dec 4 morning from the frozen, deployed build.

## Eligibility

Per the Devpost eligibility block and Rules §1:

- "Above legal age of majority in country of residence"
- **"Students only"**
- "Companies/professional organizations excluded from participation"
- "All countries/territories, excluding standard exceptions"
- No team-size limit is stated anywhere; solo submission is fine.
- No "new projects only" hard cutoff. Rules §2: "Previously existing projects may be used as a foundation only when their prior development is clearly disclosed and the submitted work demonstrates meaningful original contributions." → build fresh; disclose any foundation work.
- Registration and submission info must be "accurate and complete" (Rules §1).

**Human confirmed all of the above on Dec 3, 2026** (`human_confirmed_eligible: yes` in STATE.md).

## Tracks / categories

No build-affecting tracks — 12 free-choice domains map to 10 Theme-Based Excellence Awards (one winner each) plus overall prizes:

1. Artificial Intelligence & Machine Learning
2. Software Development & Technology
3. Financial Technology & Economics
4. Healthcare & Life Sciences
5. Education & Learning Innovation
6. Cybersecurity & Digital Privacy
7. Robotics, Electronics & IoT
8. Sustainability & Environmental Innovation
9. Creative Arts, Design & Digital Media (award named "Creative Design & Digital Media")
10. Business, Entrepreneurship & Management

(Social Impact and Data Science are accepted domains but have no dedicated theme award.) With 18 participants, a strong project in **any** domain has high odds at a theme award; overall 1st/2nd/3rd are judged across all domains "irrespective of the selected theme or discipline".

## Judging criteria

Rules §6 "Evaluation and Judging" (no weights published):

- **Innovation and Originality** — uniqueness of the idea, creativity, differentiation from existing approaches.
- **Technical Implementation** — quality of development, execution, functionality, appropriate use of technologies.
- **Creativity and Design** — original thinking, user experience, presentation, quality of the solution.
- **Practical Relevance** — importance of the problem, applicability in real-world situations.
- **Impact and Potential** — potential value, scalability, usefulness, future development.
- **Overall Presentation** — clarity of documentation, project explanation, demonstration, completeness.

Devpost sidebar additionally lists the configured judging criteria as: **Presentation, Problem Solving, Creativity**. The Overview adds: "Projects will be evaluated on their innovation, creativity, practical relevance, implementation, and overall presentation." Judges named so far: **Caroline Lee (Senior Manager at Meta, Business Development, NYC)** and **Michel O'Sullivan (Senior Engineering Manager, AmEx)** — a business-development buyer and a hands-on engineering leader. That mix rewards a clearly framed real problem, a working product they can click themselves, and clean execution over speculative AI architecture.

## Required artifacts

From the Overview "Requirements" + Rules §5 + the "Final Submission Checklist". Nothing is phrased as mandatory except the description and accessible links, but the checklist grades the rest:

- **Detailed project description** (Rules §5: "Submissions should contain sufficient information to explain the project's objectives, implementation, features, and intended impact") covering: title, domain, problem, motivation, target users, solution, features, technologies, differentiation, real-world relevance, current status, future improvements.
- **Appropriate project category selected** on the submission form.
- **Working prototype or demonstration** — "Participants are encouraged to submit a functional prototype, working application, technical demonstration… A complete commercial product is not required; however, submissions should provide sufficient evidence of the work completed."
- **Source code repository** — "For technical projects, participants are encouraged to provide a source code repository or relevant implementation files." (Devpost submission needs a public, accessible link.)
- **Screenshots or demonstrations included where applicable.**
- **Demo video** — "Participants are encouraged to include a short demonstration video explaining their project. The video should introduce the problem, demonstrate the proposed solution, highlight important features, and explain the project's potential impact. A clear screen recording… is acceptable."
- **Disclosure of external/AI contributions** — Rules §3: "If AI tools, third-party APIs, external templates, or pre-existing components are used, participants should transparently disclose their contributions and explain which parts of the project were independently developed."
- **Links that work** — "Participants are responsible for ensuring that their submission links work correctly… Incomplete, misleading, inaccessible, or substantially irrelevant submissions may receive reduced consideration or be excluded from evaluation."

## Sponsor requirements

**None.** The Resources page states: "Participants are free to use appropriate tools and platforms of their choice. The resources listed here are suggestions rather than mandatory requirements." The "Hackathon sponsors" section lists no sponsor with a use requirement. No sponsor write-up is needed. (`sponsor_tech: []`)

## Video requirements

- **Max length: not specified.** Devpost's own guidance is ~2–3 minutes; we cap ourselves at **180 seconds** (`video_max_seconds: 180`).
- **Host: not specified.** Use a Devpost-supported embed (YouTube unlisted is the safe default; LOOM also embeds).
- **Must show:** "introduce the problem, demonstrate the proposed solution, highlight important features, and explain the project's potential impact" — a narrated screen recording is explicitly acceptable.
- No music/trademark rules stated; use only license-safe assets.

## Disqualifiers

Every rule sentence about exclusion (Rules §5, §7, §9):

- "Incomplete, misleading, inaccessible, or substantially irrelevant submissions may receive reduced consideration or be **excluded from evaluation**."
- "The organizers reserve the right to investigate suspected violations, request clarification or supporting evidence, **reject non-compliant submissions, and disqualify participants** where serious rule violations are established."
- Prohibited conduct (Rules §7): harassment; disrupting the hackathon; "Misrepresentation of identity, credentials, or project contributions"; unauthorized access; "Manipulation of judging or submission processes"; "**Plagiarism, fraudulent claims, or falsification of project evidence**."
- Rules §8: submissions should avoid "sensitive personal information, confidential data, private credentials, or unauthorized personal records" — no real personal data in the demo.
- IP (Rules §4): organizers get display rights to the submission materials; third-party content must be licensed.
- Eligibility violations (students-only, age, excluded organizations/countries) disqualify.

## Bonus / side prizes

- **Top 10 Theme-Based Excellence Awards** (1 per domain, certificates + LinkedIn badge + jury mentorship) — the main realistic target; effectively 10 winners among 18 participants for domain-best work. Cheap to "earn": pick the domain that matches the product honestly.
- **Overall 1st / 2nd / 3rd** — recognition + certificate + swag + jury mentorship. Worth playing for with a polished working product.
- **Top 25 Runner-Up recognition** — broad fallback; a complete, working submission plausibly lands here.
- **Top 25 Referral Champions** — requires verified referrals who complete registration; not feasible with ~31 hours left. Skip.
- **Participation certificate** — automatic with a valid submission.
- All prizes are **non-cash**; "No cash prize is included."

## Chosen track

No past winners exist to study: this is the first edition (judges "To be Declared soon"; 18 participants) and the project gallery is not yet public. External winner research was attempted but web search was unavailable (HTTP 402, provider credit) — noted rather than fabricated. What general Devpost evidence and this page support, in five lines:

1. Small first-edition hackathons with per-domain awards are won by **complete, working submissions**, not ambitious decks — a judge (AmEx engineering manager) will click the live link and value a <10s instant demo with no signup.
2. The criteria weights "Practical Relevance" and "Problem Solving" heavily — winners state one real user, one real pain, and show the product actually removing it.
3. "Technical Implementation" is judged on visible functionality, so a small tool with real, verifiable output beats a broad platform with mocked screens.
4. The business-side judge (Meta BD) rewards clear market framing: who pays, why now, honest differentiation — so the description must admit existing alternatives and beat them on one axis.
5. Disclosure is graded ("External resources and contributions are acknowledged"), and AI use is permitted when disclosed — state plainly which parts are AI-assisted.

**Target:** one primary domain chosen at ideation (Stage 1) with a real-data, zero-install interactive web product; play for that domain's theme award plus overall placement. Every artifact (live URL, repo, video ≤180s, description, screenshots, disclosure) is produced because "Overall Presentation: completeness of the submission" is an explicit criterion.
