# Independent cross-check raw findings (evaluator, 2026-12-03)

Model: Qwen3.8 Flash Next. websearch tool returned HTTP 402 (not retried); all verification via
direct fetch: HN Algolia API, OWID, tosdr.org, devpost.com pages, lite.duckduckgo.com, and
`python3 scripts/devpost_search.py` (own queries, not the dossier's).

## HN Algolia verification (fetched via https://hn.algolia.com/api/v1/...)

- Item 25720259 (rkagerer): CONFIRMED verbatim. Volunteer firefighter, Blackboard indemnification
  clause quoted, "I spent months trying to find alternative arrangements, but the bottom line was
  nobody cared", "wound up hitting the Accept button, with a deep feeling of having effectively
  been bullied into it".
- Item 25749639 (lcall): CONFIRMED verbatim (~11 pages hospital paperwork, asked to print/cross out).
- Item 25733678 (joekrill): CONFIRMED ("get a lawyer to review it... there is a cost involved").
- Item 25724283 (1ncorrect): CONFIRMED ("rigorously diff agreements as they change").
- ToS;DR front-page claim: CONFIRMED and UNDERSTATED. Search stories "terms of service; didn't read":
  5888393=440pts, 9678357=251, 8394144=219, 15031020=197, 25714093=188 (exact match to dossier)
  plus 4350907=629pts and 43533096=298pts ("ToS;DR") — 7 front-page hits over a decade.
- Item 35510430 ("Differences in the carbon footprint of different foods (2020)", OWID link):
  CONFIRMED 22 points, 31 comments. Note: weak demand signal vs ToS;DR threads.
- Item 33097618 (Show HN GreenSwapp): CONFIRMED, incl. verbatim "$0.99 per product per year".
  Thread audience is B2B (supermarkets, food brands, recipes) — not consumer pain.

## tosdr.org (fetched https://tosdr.org/en)

- Alive, not-for-profit, community letter grades (Google E, Facebook E, OpenAI/ChatGPT C).
- "Analyze Documents" button on every service card links to
  https://edit.tosdr.org/services/<id>/annotate/ — a contributor-only annotation tool requiring
  an account and an already-listed service. Not an anonymous paste box for arbitrary policies.
  => Idea A's "ToS;DR can't read THAT text" wedge holds.
- ToS;DR browser-extension status: NOT TESTED (DuckDuckGo returned a CAPTCHA on that query).

## Devpost crowding — MY OWN searches (devpost_search.py)

Idea A neighborhood (dossier said "2 adjacent projects"):
- The Haunted Clause — "Paste any Terms Conditions or privacy policy... each room is a clause
  type... Your text is read in your browser and never stored... three sample houses".
  Submitted 2026-11-17 (fetched from page <time> tag). SAME core workflow + client-side + samples.
- Cursed Contracts — "Every bad clause is a ghost... banish h[aunts]". Submitted 2026-12-03
  (TODAY of this review, 03:21 EST). Same genre, gemini-api.
- ContractLens AI — "Zero-backend hybrid AI contract reviewer that flags predatory clauses in
  <2ms, writes balanced redlines". Freelancer/MSA audience; tags include deepseek-api.
- Verity (verity-73yjnr) — submitted 2026-11-20.
- TermSight — tagline "You clicked accept. We read it for you." AI auditor, 0-100 fairness score,
  counter-clause drafting. (CONFIRMED dossier description.)
=> At least 5 adjacent Devpost projects, 4 submitted within ~2 weeks of this hackathon.
   Dossier's "2 adjacent projects" and "far less crowded" are FALSE by its own search method.

Idea B neighborhood:
- Terralog (Co2_Emission_Calculator): "privacy-first carbon tracker turning daily travel, energy,
  food, and shopping choices into clear..." ; HaritHisab; plus dossier's Small Switch, Parallel
  Planet, Ecotrack AI x2, EcoSim AI, LeftoverLoop. Crowding claim CONFIRMED (8+).

## Free web tools found outside Devpost (lite.duckduckgo.com)

Query "paste terms of service analyze red flags free web tool":
- toolloom.in/tools/terms-privacy-analyzer — free; SELF-DESCRIBES as "keyword and pattern matching
  to flag common clause types" — i.e. the SAME mechanism ClauseFinder proposes (SEO site).
- policystamp.com/terms-of-service-analyzer and /terms-of-service-checker — free, AI + post-processor.
- termsreviewer.com, formly.tools/tools/terms-simplifier, tinyaitool.com — "paste any ToS" boxes.
=> The paste-box genre exists on the open web; most are LLM-based prose or thin keyword matchers.

Query "grocery list carbon footprint calculator per item CO2e":
- bitekit.app/tools/meal-carbon-footprint-calculator — free; ingredient picker with per-kg CO2e
  values (Poore&Nemecek-family numbers), driving-miles equivalence AND "lower-impact food swaps".
  Form-based, not paste; no per-row dataset citation.
- myemissions.co free food calculator (simplified version of paid DB); climatetoolset.com;
  ectracc.com; superglobalcalculator.com — all form-based free food-carbon calculators.
=> No free tool found that pastes a free-text list and returns ranked per-item rows with source
   citation. The input-modality + provenance wedge holds, but the genre is SEO-saturated.

## OWID (fetched https://ourworldindata.org/carbon-footprint-food-methane)

- Hannah Ritchie (2020); data = Poore & Nemecek (2018), Science; 38,000 farms, 119 countries.
- "the most effective way to reduce your diet's climate impact is to eat less meat overall"
  — CONFIRMED (near-verbatim).
- License: "completely open access under the Creative Commons BY license" — CONFIRMED.
- Beef (non-dairy herds) 100 kgCO2e/kg example present; methane-metric caveat documented on page
  (relevant to honest number display).

## Process disclosure

I read project/ideas.md in a single file read, which unavoidably included the "## Recommendation"
section before this review began. Verdicts below are therefore grounded only in independently
fetched evidence; note that my finding on Idea B (needs validation) is stricter than the dossier's
own enthusiasm, and my crowding finding on Idea A contradicts its stated rationale.
