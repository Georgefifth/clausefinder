// ClauseFinder ruleset.
//
// Every rule is a deterministic pattern match against one sentence of the
// pasted text. Rule families use ToS;DR's public issue vocabulary
// (arbitration, class action waiver, indemnification, unilateral changes,
// termination, content licence, data sharing) so the taxonomy feels familiar;
// the IDs and patterns are ours and fully inspectable in this file.
//
// `guard` (optional): if it matches, the finding is suppressed — used for
// negations ("we do NOT sell") and for sentences where the *company* grants
// the *user* a right instead of the other way round. By default the guard is
// checked in a local window around the match (~120 chars before it);
// `guardScope: "sentence"` checks the whole sentence (used for user-side
// prohibitions like "you may not sublicense", which can sit far from the
// trigger words).

export type Severity = "high" | "medium" | "low";

export interface Rule {
  id: string;
  /** Plain-English clause name, shown in the UI. */
  name: string;
  /** Group of related rules, shown as a label. */
  family: string;
  severity: Severity;
  /** Any of these patterns triggers the rule on a sentence. */
  patterns: RegExp[];
  /** Suppress the match when this pattern also matches. */
  guard?: RegExp;
  /** Where the guard is checked: local window (default) or whole sentence. */
  guardScope?: "window" | "sentence";
  /** What the clause means for the user, second person, plain words. */
  meaning: string;
  /** One concrete thing the user can do about it. */
  action: string;
}

export const RULES: Rule[] = [
  // ---------------------------------------------------------------
  // Family: Going to court
  // ---------------------------------------------------------------
  {
    id: "ARB-1",
    name: "Binding arbitration",
    family: "Going to court",
    severity: "high",
    patterns: [
      /\b(binding|mandatory|compulsory)\b[^.]{0,100}\barbitrat\w*/i,
      /\barbitration\b[^.]{0,90}\b(instead of|in lieu of|rather than)\b/i,
    ],
    guard: /\b(opt(ion)?[- ]out|you (may|can|have the right to)[^.]{0,60}opt out|arbitration is optional)\b|\bcontains?\b[^.]{0,30}\barbitrat\w*|\b(IMPORTANT NOTE|PLEASE READ)\b/i,
    meaning: "Disputes with the company go to a private arbitrator, not a public court.",
    action: "Look for an opt-out clause — it often has a deadline (commonly 30 days after you sign up) and a mailing address.",
  },
  {
    id: "ARB-2",
    name: "Claims decided by arbitration",
    family: "Going to court",
    severity: "high",
    patterns: [
      /\b(dispute|claim|controversy)\w*[^.]{0,120}\bshall (be )?(resolved|determined|decided|submitted|final)[^.]{0,60}\barbitrat\w*/i,
      /\bby (an? )?arbitrator\b/i,
    ],
    guard: /\byou (may|can|have the right to)\b[^.]{0,60}\bopt out\b/i,
    meaning: "The arbitrator, not a judge, decides how your dispute ends.",
    action: "Arbitrators' fees can exceed the claim; small-claims court is sometimes carved out — check.",
  },
  {
    id: "ARB-3",
    name: "The company picks the arbitrator",
    family: "Going to court",
    severity: "medium",
    patterns: [
      /\b(company|provider|we|us|its)\b[^.]{0,80}\b(appoint|appoints|select|selects|choose|chooses|determine|determines|designate)\w*[^.]{0,60}\barbitrat\w*/i,
    ],
    meaning: "The company you are disputing with gets to choose who judges the dispute.",
    action: "Policies that name a neutral forum (AAA, JAMS) are fairer than ones that leave the choice to the company.",
  },
  {
    id: "ARB-4",
    name: "Jury trial waived",
    family: "Going to court",
    severity: "high",
    patterns: [
      /\bwaiv\w*[^.]{0,90}\b(jury|juror)\w*/i,
      /\bjury trial\w*[^.]{0,90}\bwaiv\w*/i,
    ],
    guard: /\bnot\b[^.]{0,30}\bwaiv\w*[^.]{0,30}(jury|juror)/i,
    meaning: "You give up the right to have a jury decide your case.",
    action: "This usually travels with arbitration — the opt-out route may restore it.",
  },
  {
    id: "CAW-1",
    name: "Class action waiver",
    family: "Going to court",
    severity: "high",
    patterns: [
      /\bclass[- ]action\w*[^.]{0,140}\bwaiv\w*/i,
      /\bwaiv\w*[^.]{0,140}\bclass[- ]action\w*/i,
      /\bmay only be pursued by you on an individual basis\b/i,
    ],
    guard: /\bunenforceable\b|\bseverab\w+\b|\bexcept for (the )?(section|arbitration|any)\b|\bcontains?\b[^.]{0,30}\b(arbitration|class[- ]action)|\b(IMPORTANT NOTE|PLEASE READ)\b/i,
    meaning: "You cannot join other users in a group lawsuit against the company.",
    action: "Group claims are how small individual losses become actionable — note this before counting on one.",
  },
  {
    id: "CAW-2",
    name: "Individual claims only",
    family: "Going to court",
    severity: "high",
    patterns: [
      /\bon a class basis\b/i,
      /\bsolely on an individual basis\b/i,
      /\bin (his or her|their|your) individual capacity\b/i,
      /\brepresentative capacity\b[^.]{0,60}\b(are not|aren'?t|is not)\b/i,
    ],
    meaning: "Any claim must be brought by you alone, never as a group.",
    action: "Combined with arbitration this makes small claims practically unaffordable — worth knowing in advance.",
  },

  // ---------------------------------------------------------------
  // Family: You pay their legal costs
  // ---------------------------------------------------------------
  {
    id: "IND-1",
    name: "You indemnify the company",
    family: "You pay their legal costs",
    severity: "high",
    patterns: [
      /\byou\b[^.]{0,120}\bindemnif\w*/i,
    ],
    guard: /\bindemnification (section|obligations)\b[^.]{0,80}(invalid|unenforceable|listed|surviv)|\blegally exempt\b|\bexempt from\b|\bindemnification,? (then|and)\b[^.]{0,40}(don'?t|do not) apply\b/i,
    meaning: "If someone sues the company over something you did or posted, you pay their damages and legal costs.",
    action: "This is standard but broad — bear it in mind before posting or reselling anything.",
  },
  {
    id: "IND-2",
    name: "Hold harmless",
    family: "You pay their legal costs",
    severity: "high",
    patterns: [
      /\bhold\b[^.]{0,80}\bharmless\b/i,
    ],
    guard: /\b(we|us|company|provider)\b[^.]{0,60}\bhold(s)?\b[^.]{0,40}\byou\b[^.]{0,40}harmless/i,
    meaning: "You agree not to hold the company legally responsible for the listed harms.",
    action: "Read what the list covers — it is often wider than it first appears.",
  },
  {
    id: "IND-3",
    name: "You defend them against all claims",
    family: "You pay their legal costs",
    severity: "high",
    patterns: [
      /\bdefend\w*[^.]{0,80}\b(against|from)\b[^.]{0,40}\bany and all\b[^.]{0,40}\bclaims?\b/i,
      /\byou\b[^.]{0,60}\bdefend\w*[^.]{0,80}\bclaims?\b/i,
    ],
    guard: /\b(we|us|company|provider)\b[^.]{0,50}\bdefend(s)?\b[^.]{0,40}\byou\b/i,
    meaning: "You commit to defending the company in court against claims arising from your use.",
    action: "Even defending a claim you win can cost money — the clause makes those costs yours.",
  },
  {
    id: "IND-4",
    name: "You reimburse their legal fees",
    family: "You pay their legal costs",
    severity: "medium",
    patterns: [
      /\breimburse\w*[^.]{0,90}\b(legal|attorney|lawyer)\w*[^.]{0,30}\b(fees|costs)\b/i,
      /\breimburse\w*[^.]{0,90}\b(fees|costs|damages|losses)\b/i,
    ],
    guard: /\b(we|us|company|provider|it|they)\b[^.]{0,60}\breimburse\w*/i,
    meaning: "You pay back the company's legal fees and related costs.",
    action: "Legal fees can dwarf the original issue; factor that in before picking a fight.",
  },

  // ---------------------------------------------------------------
  // Family: They can change the terms
  // ---------------------------------------------------------------
  {
    id: "UNI-6",
    name: "Prices can change",
    family: "They can change the terms",
    severity: "medium",
    patterns: [
      /\b(fees?|prices?|rates?|charges?|amounts?)\b[^.]{0,80}\b(may|can|will)\b[^.]{0,50}\b(be|become)\b[^.]{0,30}\b(chang|increas|modif|adjust|subject to chang)\w*/i,
      /\b(change|increase|adjust)\w*[^.]{0,60}\b(fees?|prices?|rates?|charges?)\b[^.]{0,40}\b(at any time|without notice|for any reason)\b/i,
      /\b(fees?|prices?|rates?|charges?)\b[^.]{0,40}\b(may|can|will)\b[^.]{0,30}\bchange\b[^.]{0,40}\b(at any time|without notice|for any reason)\b/i,
      /\b(may|can|will)\b[^.]{0,30}\b(change|modify|adjust|increase)\w*[^.]{0,60}\bthe (price|prices|fees|rates|charges)\b/i,
    ],
    guard: /\b(you (may|can|will)[^.]{0,40}(choose|cancel|change your))|before we (change|increase)|notify you in advance of any change in the amount\b/i,
    meaning: "What you pay can go up without your agreement.",
    action: "Check whether the policy promises a refund window when prices rise.",
  },
  {
    id: "UNI-1",
    name: "Terms can change at any time",
    family: "They can change the terms",
    severity: "high",
    patterns: [
      /\b(change|modify|update|revise|amend)\w*[^.]{0,60}\b(terms?|agreement|contract|conditions?|polic(?:y|ies)|notices?)\b[^.]{0,90}\b(at any time|for any reason|without (prior )?notice|without your (prior )?(consent|approval))\b/i,
      /\b(at any time|without (prior )?notice)\b[^.]{0,80}\b(change|modify|update|revise|amend)\w*[^.]{0,60}\b(terms?|agreement|contract|conditions?|polic(?:y|ies))\b/i,
    ],
    guard: /\b(you|your)\b[^.]{0,50}\b(may|can)\b[^.]{0,40}\b(change|modify|update|cancel|delete)\b/i,
    meaning: "The company can change the contract whenever it wants, without asking you.",
    action: "The version you agreed to is not the one that applies later — check back occasionally.",
  },
  {
    id: "UNI-2",
    name: "Service can change or disappear",
    family: "They can change the terms",
    severity: "medium",
    patterns: [
      /\b(services?|features?|software|content|plan)\w*[^.]{0,60}\b(may|can|will)\b[^.]{0,40}\b(be )?(chang\w+|modif\w+|updat\w+|revis\w+|suspend\w+|discontinu\w+|terminat\w+|remov\w+|cancell?ed?)\b[^.]{0,60}\b(at any time|without notice|for any reason|in (its|our|their) sole discretion)\b/i,
    ],
    meaning: "Features — or the whole service — can be changed or withdrawn at any time.",
    action: "Do not build anything important on top of the service without your own backups.",
  },
  {
    id: "UNI-3",
    name: "Continued use counts as agreement",
    family: "They can change the terms",
    severity: "medium",
    patterns: [
      /\bcontinu\w*[^.]{0,40}\b(to )?(use|us(e|ing)|access\w*|visit\w*)\b[^.]{0,100}\b(constitut\w+|deemed|means?|indicat\w+|accept)\b/i,
      /\b(you(r)? (continued|further) (use|access))\b[^.]{0,100}\b(constitut\w+|deemed|accept)\w*/i,
      /\buse of (the|our|this) [^.]{0,60}\b(following|after)\b[^.]{0,80}\b(change|modif|amend|updat)\w*[^.]{0,80}\b(constitut\w*|accept\w*|deemed)\b/i,
    ],
    meaning: "If you keep using the service after a change, you are treated as accepting the new terms.",
    action: "The only refusal this clause recognises is leaving — decide before the next time you open the app.",
  },
  {
    id: "UNI-4",
    name: "They reserve the right to change things",
    family: "They can change the terms",
    severity: "medium",
    patterns: [
      /\breserv\w+[^.]{0,40}\bthe right\b[^.]{0,60}\b(change|modify|update|revise|amend|discontinu\w+)\b[^.]{0,80}\b(th(e|is|ese)? )?(terms?|agreement|contract|polic\w+|services?|features?|programs?|usage rules|rules of use)\b/i,
    ],
    guard: /\bif you do not agree\b/i,
    meaning: "The company keeps a standing right to alter or end parts of the deal.",
    action: "A right reserved 'at any time' needs no notice to be exercised.",
  },
  {
    id: "UNI-5",
    name: "Changes take effect when posted",
    family: "They can change the terms",
    severity: "medium",
    patterns: [
      /\b(chang\w+|updat\w+|revis\w+|amend\w+)[^.]{0,80}\b(effect\w*|appl\w*|deemed)\b[^.]{0,60}\b(upon|immediately|when|as of)\b[^.]{0,40}\b(post\w*|publicat\w*|notic\w*|effective date)\b/i,
    ],
    meaning: "New terms apply the moment they appear online — no separate heads-up to you.",
    action: "No email is coming; the change is already binding when you see it.",
  },

  // ---------------------------------------------------------------
  // Family: They can end your account
  // ---------------------------------------------------------------
  {
    id: "TRM-1",
    name: "Account can end at any time",
    family: "They can end your account",
    severity: "high",
    patterns: [
      /\b(may|can|will|reserve[sd]?\b[^.]{0,20}the right to)\b[^.]{0,60}\b(terminat\w+|cancel|suspend|clos\w+|delet\w+|restrict|discontinu\w+|stop)\b[^.]{0,80}\b(your|the) (account\w*|access|subscription\w*|membership|service)\b[^.]{0,100}\b(at any time|at (its|our|their) sole discretion|for any reason|without (notice|cause|reason|warning)|immediately)\b/i,
    ],
    guard: /\byou (may|can|will)\b[^.]{0,60}\b(terminat\w+|cancel|clos\w+|delet\w+|request)\b/i,
    meaning: "The company can end or suspend your account whenever it wants, with no reason.",
    action: "Export anything you care about — this clause means no warning is owed.",
  },
  {
    id: "TRM-2",
    name: "Termination without notice",
    family: "They can end your account",
    severity: "high",
    patterns: [
      /\b(your (account|membership|subscription)|the service|your access)\b[^.]{0,60}\b(may|can|will|shall)\b[^.]{0,50}\b(be )?(terminat\w+|cancell?ed|cancel\w*|suspend\w+|clos\w+|delet\w+|discontinu\w+|restrict\w+)\b[^.]{0,60}\b(without (notice|warning|cause|reason)|at any time|at (its|our|their) sole discretion|immediately)\b/i,
      /\bnot (required|obligated) to (provide|give) (you )?(any )?notice\b[^.]{0,60}\b(terminat\w+|cancell\w+|suspend\w+|restrict\w+)/i,
    ],
    guard: /\byou (may|can|will)\b[^.]{0,60}\b(terminat\w+|cancel|clos\w+|delet\w+)\b/i,
    meaning: "Your account or access can be cut off without warning.",
    action: "Keep your own copy of anything stored on the service.",
  },
  {
    id: "TRM-3",
    name: "Sole discretion",
    family: "They can end your account",
    severity: "medium",
    patterns: [
      /\bsole discretion\b[^.]{0,60}\b(terminat\w+|suspend\w+|cancel\w*|delet\w+|disabl\w+|clos\w+|restrict\w+)\b[^.]{0,80}\baccounts?\b/i,
      /\b(terminat\w+|suspend\w+|cancel\w*|delet\w+|disabl\w+|clos\w+|restrict\w+)\b[^.]{0,80}\baccounts?\b[^.]{0,80}\bsole discretion\b/i,
    ],
    guard: /\byou\b[^.]{0,50}\bsole discretion\b/i,
    meaning: "The company alone decides when this happens and does not have to explain itself.",
    action: "Where an appeals process exists, it is listed in the policy — find it before you need it.",
  },
  {
    id: "TRM-4",
    name: "No payout on termination",
    family: "They can end your account",
    severity: "medium",
    patterns: [
      /\bterminat\w+[^.]{0,90}\b(without (any )?(liability|obligation|refund)|no (liability|obligation|refund)|shall not be (liable|responsible))\b/i,
    ],
    meaning: "If your account ends, the company owes you nothing for what you lose.",
    action: "Prepaid balances are at risk — spend down or check the refund wording.",
  },

  // ---------------------------------------------------------------
  // Family: Your content
  // ---------------------------------------------------------------
  {
    id: "LIC-1",
    name: "Broad licence to your content",
    family: "Your content",
    severity: "high",
    patterns: [
      /\byou\b[^.]{0,30}\b(hereby )?(grant|give)\w*[^.]{0,150}\blicen[cs]e\b/i,
      /\byou (hereby )?grant\w*[^.]{0,150}\brights? to (use|reproduce|distribute|display|perform|commercial\w*|modify|publish|allow|make)\b/i,
      /\bby (post\w+|submitt\w+|upload\w+|shar\w+|transmitt\w+|send\w+)[^.]{0,120}\bgrant\w*[^.]{0,80}\blicen[cs]e\b/i,
    ],
    guard: /\bdoes not (constitute|grant|transfer)\b|\bno (right|rights|licen[cs]e)\b|\bgranted no\b|\b(we|us|company|provider)\b[^.]{0,40}\bgrant\w*[^.]{0,40}\byou\b|\bfor the limited purpose\b/i,
    meaning: "You hand the company a licence to use what you post — sometimes to profit from it.",
    action: "You usually still own it, but the licence can cover commercial reuse — check the adjectives.",
  },
  {
    id: "LIC-2",
    name: "Licence is perpetual and irrevocable",
    family: "Your content",
    severity: "high",
    patterns: [
      /\b(perpetual|irrevocable|permanen(t|ly)|worldwide|fully[- ]paid|royalty[- ]free)\b[^.]{0,150}\blicen[cs]e\b/i,
      /\blicen[cs]e\b[^.]{0,150}\b(perpetual|irrevocable|permanen(t|ly)|worldwide|fully[- ]paid|royalty[- ]free)\b/i,
    ],
    guard: /\b(we|us|company|provider)\b[^.]{0,80}\bgrant\w*[^.]{0,30}\byou\b/i,
    meaning: "The licence cannot be taken back (irrevocable), never expires (perpetual) and applies worldwide.",
    action: "Even deleting your account may not undo what was already licensed.",
  },
  {
    id: "LIC-3",
    name: "Licence can be passed to others",
    family: "Your content",
    severity: "medium",
    patterns: [
      /(?<!non-)\bsub-?licen[cs]\w*/i,
      /\blicen[cs]e\b[^.]{0,60}\bto (third parties|others)\b/i,
    ],
    guardScope: "sentence",
    guard: /\b(we|us|company|provider)\b[^.]{0,80}\bgrant\w*[^.]{0,60}\byou\b|\bgrant\w* you\b[^.]{0,80}\b(licen[cs]e|rights?)\b|\byou (can|may)\b[^.]{0,40}\blicen[cs]e your\b|\bsoftware\b[^.]{0,80}\bto (others|third part)|\byou (may|shall|will|must) not\b|\bare not entitled\b|\bnot entitled to\b/i,
    meaning: "The company can hand the licence to other companies.",
    action: "Your content may surface in places you never agreed to directly.",
  },
  {
    id: "LIC-4",
    name: "They can build on your work",
    family: "Your content",
    severity: "medium",
    patterns: [
      /\b(create|mak\w+|produc\w+|use|adapt|modif\w+|transform)\b[^.]{0,60}\bderivative works?\b/i,
      /\bderivative works?\b/i,
    ],
    guardScope: "sentence",
    guard: /\byou (may|shall|will|must) not\b|\bare not entitled\b|\bgrant\w* you\b[^.]{0,80}\b(licen[cs]e|rights?)\b|\b(we|us|company|provider)\b[^.]{0,60}\bgrant\w*[^.]{0,40}\byou\b|\byou (may|can|are entitled)\b[^.]{0,80}\b(edit|create|modif|reproduc|distribut)\b/i,
    meaning: "The company can remix, modify or build new things from what you post.",
    action: "This matters for photos, art, code and writing you plan to reuse commercially.",
  },
  {
    id: "LIC-5",
    name: "Licence survives termination",
    family: "Your content",
    severity: "medium",
    patterns: [
      /\b(licen[cs]e|rights?|permission)\b[^.]{0,100}\bsurviv\w+[^.]{0,60}\b(termination|deactivat\w+|cancell?ation|suspension|account (closure|deletion))\b/i,
    ],
    guard: /\bsections?\b[^.]{0,60}\bsurviv\w+/i,
    meaning: "The licence to your content keeps going even after you close your account.",
    action: "Assume anything already published under the licence stays licensed.",
  },
  {
    id: "ACC-1",
    name: "They can access your content",
    family: "Your content",
    severity: "medium",
    patterns: [
      /\b(we|us|company|provider|they)\b[^.]{0,60}\b(access\w*|monitor\w*|review\w*|scann\w*|retain\w*|disclos\w*)\b[^.]{0,80}\byour (content|communications?|messages?|files?|materials?|posts?|photos?|private)\w*/i,
    ],
    guard: /\b(cannot|will not|do not|does not|never|unable to)\b[^.]{0,40}\b(access|monitor|review|scan|read|disclose)\b/i,
    meaning: "The company can read, review or use what you post or send.",
    action: "Treat anything on the service as visible to the company unless it promises otherwise.",
  },
  {
    id: "CRE-1",
    name: "Content can be removed without notice",
    family: "Your content",
    severity: "medium",
    patterns: [
      /\b(remove|delet\w+|take down|take-down|disabl\w+|hid\w+|restrict)\w*[^.]{0,80}\b(your )?(content|posts?|materials?|information|items?|listings?|songs?|videos?)\b[^.]{0,80}\b(without (notice|cause|warning|reason)|at any time|sole discretion|for any reason)\b/i,
    ],
    guard: /\byou (may|can|will)\b[^.]{0,50}\b(remove|delet\w+|disabl\w+|cancel)\b/i,
    meaning: "Your content can be deleted or hidden without a warning or an explanation.",
    action: "Keep the original files on your own storage.",
  },
  {
    id: "MRL-1",
    name: "Moral rights waived",
    family: "Your content",
    severity: "low",
    patterns: [
      /\bwaiv\w*[^.]{0,80}\bmoral rights?\b/i,
      /\bmoral rights?[^.]{0,80}\bwaiv\w*\b/i,
    ],
    guard: /\b(not|no)\b[^.]{0,30}waiv/i,
    meaning: "You may give up 'moral rights' — like the right to be credited for your work.",
    action: "Relevant for artists and photographers; check whether the waiver is optional in your country.",
  },

  // ---------------------------------------------------------------
  // Family: Your data
  // ---------------------------------------------------------------
  {
    id: "DAT-1",
    name: "Data shared with third parties",
    family: "Your data",
    severity: "medium",
    patterns: [
      /\b(shar\w+|provid\w+|transferr?ing?|disclos\w+|giv\w+)\b[^.]{0,90}\byour (personal |private )?(information|data|details)\b[^.]{0,90}\bthird part(y|ies)\b/i,
      /\bthird part(y|ies)\b[^.]{0,90}\b(shar\w+|provid\w+|receiv\w+|access\w*)\b[^.]{0,90}\byour (personal |private )?(information|data|details)\b/i,
    ],
    guard: /\b(do not|don't|don’t|does not|doesn't|will not|won't|never|nor|no)\b[^.]{0,60}\b(shar\w+|provid\w+|disclos\w+)\b/i,
    meaning: "Your information can be given to outside companies.",
    action: "The policy's 'sharing' section names who — advertisers and data brokers are the ones to look for.",
  },
  {
    id: "DAT-2",
    name: "Your data can be sold",
    family: "Your data",
    severity: "high",
    patterns: [
      /\bsell(ing|s)?\b[^.]{0,80}\b(your (personal |private )?|personal |private )\b(information|data|details)\b/i,
      /\b(your (personal |private )?|personal |private )(information|data|details)\b[^.]{0,60}\b(sold|sell)\b/i,
      /\bsale of\b[^.]{0,30}\b(personal|user)\b[^.]{0,20}\b(information|data)\b/i,
    ],
    guard: /\b(do not|don't|don’t|does not|doesn't|will not|won't|never|nor|not)\b[^.]{0,50}\b(sell|sale|sold)\b/i,
    meaning: "The company may sell your personal information.",
    action: "In some places (e.g. California) you have a 'Do Not Sell My Personal Information' right — look for that link.",
  },
  {
    id: "DAT-3",
    name: "Data kept after you leave",
    family: "Your data",
    severity: "medium",
    patterns: [
      /\bretain\w*[^.]{0,100}\b(after|following|post-|upon)\b[^.]{0,50}\b(deletion|terminat\w+|cancell?ation|closure|deactivat\w+)\b/i,
      /\b(after|following)\b[^.]{0,40}\b(deletion|terminat\w+|cancell?ation|closure|deactivat\w+)\b[^.]{0,80}\bretain\w*/i,
    ],
    guard: /\b(delete|delet\w+|erase|destroy)\w*[^.]{0,40}\b(upon|on|after)\b[^.]{0,30}\b(request|cancellation|termination)\b/i,
    meaning: "Some of your data can be kept even after you delete your account.",
    action: "Ask for a copy and a deletion request in writing if you want a record of it.",
  },
  {
    id: "DAT-4",
    name: "Data used for targeted ads",
    family: "Your data",
    severity: "medium",
    patterns: [
      /\b(targeted|interest[- ]based|personali[sz]ed|behaviou?ral)\b[^.]{0,60}\b(advertis\w+|ads?)\b/i,
      /\b(information|data)\b[^.]{0,80}\bfor (targeted|personali[sz]ed|interest[- ]based)\b/i,
    ],
    guard: /\b(not|no|never|without)\b[^.]{0,50}\b(targeted|personali[sz]ed|interest[- ]based)\b/i,
    meaning: "Your data feeds ads targeted at you.",
    action: "Look for the ad-preferences or opt-out link in the policy's advertising section.",
  },
  {
    id: "DAT-5",
    name: "Data shared within the corporate group",
    family: "Your data",
    severity: "low",
    patterns: [
      /\b(affiliat\w+|related compan\w+|group compan\w+|subsidiar\w+|parent compan\w+|corporate family)\b[^.]{0,80}\b(shar\w+|receiv\w+|access\w*|use[sd]?|using|provide[sd]?|process\w+|transfer\w+)\b[^.]{0,80}\b(your )?(information|data|content|personal)\b/i,
    ],
    guard: /\b(do not|don't|will not|never|no)\b[^.]{0,40}\b(shar\w+|provid\w+)\b|\b(neither|do(es)? not|will not|cannot)\b[^.]{0,120}\b(guarantee|warrant|disclaim)\b/i,
    meaning: "Your data can go to the company's sister companies and parent.",
    action: "One privacy setting usually cannot stop internal sharing — count the whole group as one recipient.",
  },
  {
    id: "DAT-6",
    name: "Data can be sent abroad",
    family: "Your data",
    severity: "low",
    patterns: [
      /\b(data|information|personal)\b[^.]{0,120}\b(transfer\w*|process\w*|stor\w+|host\w+)\b[^.]{0,90}\b(outside|other countr\w+|other jurisdict\w+|internationally|abroad)\b/i,
      /\b(transfer\w*|process\w*|stor\w+|host\w+)\w*[^.]{0,60}\b(data|information)\b[^.]{0,60}\b(outside|other countr\w+|internationally|abroad)\b/i,
    ],
    guard: /\b(not|no|never)\b[^.]{0,40}(transfer|process|stor)/i,
    meaning: "Your data may be handled in countries with different privacy rules.",
    action: "The transfers section usually names the countries involved.",
  },

  // ---------------------------------------------------------------
  // Family: What they owe you
  // ---------------------------------------------------------------
  {
    id: "LIA-1",
    name: "No liability for damages",
    family: "What they owe you",
    severity: "medium",
    patterns: [
      /\bin no (event|case)\b[^.]{0,140}\b(liabl\w+|responsib\w+|damages)\b/i,
      /\bshall not be (liable|responsible)\b/i,
      /\bno liability\b/i,
    ],
    guard: /\byou\b[^.]{0,60}\b(shall not be|are not|will not be) (liable|responsible)\b/i,
    meaning: "The company is not responsible for harm the service causes you.",
    action: "Damages you suffer are mostly yours to absorb — factor that into how much you rely on it.",
  },
  {
    id: "LIA-2",
    name: "Liability capped",
    family: "What they owe you",
    severity: "medium",
    patterns: [
      /\bliabilit\w+[^.]{0,90}\b(limited|capped|shall not exceed|will not exceed|does not exceed|is limited)\b/i,
      /\b(limit\w+|capp\w+)[^.]{0,50}\bto the (amount|fees?|sum)|the greater of\b/i,
      /\baggregate liabilit\w+/i,
    ],
    guard: /\b(do not|cannot|may not|shall not|will not) limit\b[^.]{0,80}liabilit|\bmay not be (limited|excluded)\b|\bin addition to (the|these) waivers?\b/i,
    meaning: "The most you could ever recover is capped — often to what you recently paid.",
    action: "Check the cap against the realistic worst case for you.",
  },
  {
    id: "LIA-3",
    name: "Service provided as-is",
    family: "What they owe you",
    severity: "low",
    patterns: [
      /\bas is\b[^.]{0,60}\b(and|or)\b[^.]{0,30}\bas available\b/i,
      /\bprovided .{0,30}as is\b/i,
      /\bdisclaim\w*[^.]{0,60}\bwarrant\w*/i,
    ],
    guard: /\bsurviv\w+|\bsuch as those (listed )?under\b|\bin addition to (the|these) waivers?\b|\bunder Section \d+\s*\(/i,
    meaning: "The service comes with no promise of quality or fitness for what you need.",
    action: "Standard wording, but it means outages and data loss are your problem.",
  },
  {
    id: "LIA-4",
    name: "No indirect damages",
    family: "What they owe you",
    severity: "medium",
    patterns: [
      /\b(exclud\w+|waiv\w+|not (be )?liabl\w+|shall not|neither)\b[^.]{0,120}\b(indirect|consequential|special|incidental|punitive)\b[^.]{0,60}\b(damages|losses|liabilit\w+)\b/i,
      /\bneither\b[^.]{0,200}\bliabl\w+[^.]{0,80}\b(indirect|consequential|special|incidental)\b/i,
    ],
    guard: /\bjurisdictions? do not allow\b/i,
    meaning: "Many common harm types (lost profits, indirect losses) cannot be claimed at all.",
    action: "The harm most likely to hit you (lost work, lost sales) is often exactly what is excluded.",
  },
  {
    id: "LIA-5",
    name: "Short deadline to sue",
    family: "What they owe you",
    severity: "high",
    patterns: [
      /\b(bring|fil\w+|commenc\w+|assert\w*|raised?|brought)\b[^.]{0,120}\bwithin (one|1|two|2|three|3|six|6|twelve|12|eighteen|18)\b[^.]{0,20}\b(years?|months?|days?)\b/i,
      /\bwithin (one|1|two|2|three|3|six|6|twelve|12|eighteen|18)\b[^.]{0,20}\b(years?|months?|days?)\b[^.]{0,100}\b(bring|fil\w+|commenc\w+|assert\w*|caus\w+ of action|claims? accru\w+)\b/i,
      /\bcause of action\b[^.]{0,100}\b(must|shall|will)\b[^.]{0,40}\b(bring|fil\w+|commenc\w+)\b/i,
    ],
    guard: /\byou (may|can)\b[^.]{0,60}(bring|fil\w+|commenc\w+)\b[^.]{0,40}within/i,
    meaning: "Claims expire quickly — sometimes after a single year, not the usual several.",
    action: "Note the exact window when you sign up; after it passes, valid claims are dead.",
  },

  // ---------------------------------------------------------------
  // Family: Speaking about them
  // ---------------------------------------------------------------
  {
    id: "NDP-1",
    name: "Non-disparagement",
    family: "Speaking about them",
    severity: "high",
    patterns: [
      /\bnon-?disparag\w*/i,
      /\byou (will|shall|must|agree)( not|n't)?\b[^.]{0,80}\bdisparag\w*/i,
      /\bdisparag\w*[^.]{0,60}\b(company|service|us|our|employees?|officers?)\b/i,
    ],
    guard: /\b(not|no|prohibit\w*)[^.]{0,30}(disparag|non-?disparag)\b|\bwe\b[^.]{0,40}disparag/i,
    meaning: "You promise not to criticize the company publicly — even truthfully.",
    action: "This can outlast your account and cover reviews; check before posting.",
  },

  // ---------------------------------------------------------------
  // Family: Subscriptions and money
  // ---------------------------------------------------------------
  {
    id: "REN-1",
    name: "Subscription renews automatically",
    family: "Subscriptions and money",
    severity: "medium",
    patterns: [
      /\bautomatic(ally)? renew\w*|\bauto-?renew\w*|\brenew\w* automatically\b/i,
      /\brenew\w*[^.]{0,90}\bunless you cancel\b/i,
      /\b(unless you cancel|unless cancelled|until you cancel)\b[^.]{0,80}\brenew\w*/i,
    ],
    guard: /\bwill not (be )?renew/i,
    meaning: "Your paid plan renews itself until you stop it.",
    action: "Set a reminder a few days before each renewal date.",
  },
  {
    id: "REN-2",
    name: "No refunds",
    family: "Subscriptions and money",
    severity: "medium",
    patterns: [
      /\bnon-?refundable\b|\bnonrefundable\b/i,
      /\bno refunds?\b/i,
    ],
    guard: /\brefund\w*[^.]{0,40}(available|provided|offered|will be given)|\bwe (will|may) refund\b/i,
    meaning: "Money paid is generally not coming back.",
    action: "Use the free tier until you are sure you want to pay.",
  },
  {
    id: "TRI-1",
    name: "Free trial becomes paid",
    family: "Subscriptions and money",
    severity: "medium",
    patterns: [
      /\b(free )?trial\b[^.]{0,100}\b(automatic(ally)?|convert\w*|paid|billed|charg\w*)\b/i,
      /\bend of (the|your) trial\b[^.]{0,80}\b(paid|billed|charg\w*|convert\w*)\b/i,
      /\btrial (ends|expires)[^.]{0,120}\b(lose|authoris?e|charge|paid|cancel)\b/i,
    ],
    guard: /\b(will not|do(es)? not|no) charg\w+[^.]{0,30}\b(you|for)\b|\bfree of charge\b/i,
    meaning: "A free trial turns into a paid subscription by itself.",
    action: "Mark the trial's last day on your calendar and decide before it.",
  },

  // ---------------------------------------------------------------
  // Family: Where disputes happen
  // ---------------------------------------------------------------
  {
    id: "VEN-1",
    name: "Exclusive venue",
    family: "Where disputes happen",
    severity: "medium",
    patterns: [
      /\bexclusive(ly)? (jurisdiction|venue)|\bsole (jurisdiction|venue)\b/i,
      /\bconsent\w* to the exclusive jurisdiction\b/i,
      /\bbrought (exclusively )?(only )?in the (state|federal) courts? of\b/i,
      /\bexclusively[^.]{0,40}\b(commenced|brought|filed|maintained)\b/i,
      /\b(resolved|decided|litigated|maintained|commenced|brought|filed) exclusively in\b/i,
    ],
    guard: /\byou\b[^.]{0,60}\bexclusive jurisdiction\b[^.]{0,40}\b(your|home|residence|local)\b/i,
    meaning: "Disputes must be filed in the company's chosen courts, not near you.",
    action: "Small-claims court is sometimes exempted — check before assuming you must travel.",
  },
  {
    id: "VEN-2",
    name: "Their home law applies",
    family: "Where disputes happen",
    severity: "low",
    patterns: [
      /\bgoverned by the laws? of\b|\bgoverning law\b|\bgoverned by .{0,30}law\b|\b[A-Z][a-z]+ law\b[^.]{0,120}\bgoverns?\b/i,
    ],
    guard: /\b(habitual residence|usual place of residence|your local laws?\b)|\b(invalid or unenforceable|unenforceable against you)\b/i,
    meaning: "The company's home law applies, which may not match yours.",
    action: "Consumer rights where you live may still apply — they often cannot be contracted away.",
  },
  {
    id: "VEN-3",
    name: "Venue objections waived",
    family: "Where disputes happen",
    severity: "low",
    patterns: [
      /\bwaiv\w*[^.]{0,80}\bobjections?\b[^.]{0,60}\b(personal jurisdiction|venue)\b/i,
    ],
    guard: /\b(not|no)\b[^.]{0,30}waiv/i,
    meaning: "You agree in advance not to object to the chosen court, even if it is far away.",
    action: "You are conceding the fight about where a case is heard before it exists.",
  },

  // ---------------------------------------------------------------
  // Family: Copyright enforcement
  // ---------------------------------------------------------------
  {
    id: "COP-1",
    name: "Repeat infringer termination",
    family: "Copyright enforcement",
    severity: "low",
    patterns: [
      /\brepeat(ed)? (copyright )?infringer\w*|\brepeat infringers?\b/i,
      /\bterminat\w+[^.]{0,90}\b(copyright|infring\w+)\b/i,
    ],
    guard: /\bwe (do not|will not|cannot)\b/i,
    meaning: "Your account can be closed after repeated copyright complaints — decided by the company, not a court.",
    action: "Counter-notice procedures (DMCA) are usually listed; they have short deadlines.",
  },
  {
    id: "COP-2",
    name: "No circumventing protections",
    family: "Copyright enforcement",
    severity: "low",
    patterns: [
      /\bcircumvent\w*\b|\bstandard technical measures\b|\btechnological measures\b/i,
    ],
    guard: /\b(may|allowed to|permitted to|entitled to)\b[^.]{0,40}circumvent/i,
    meaning: "You may not bypass technical protections (DRM), even where local law allows some uses.",
    action: "If you need interoperability or accessibility, check what the clause carves out.",
  },

  // ---------------------------------------------------------------
  // Family: Your contract
  // ---------------------------------------------------------------
  {
    id: "ASG-1",
    name: "Contract can be reassigned",
    family: "Your contract",
    severity: "medium",
    patterns: [
      /\b(may|can|will)\b[^.]{0,60}\bassign\b[^.]{0,80}\b(this agreement|these terms|its rights?|this contract)\b/i,
      /\bassign\w*[^.]{0,60}\b(to|upon)\b[^.]{0,60}\b(merger|acquisition|sale|bankruptcy|reorganization)\b/i,
    ],
    guard: /\byou (may|can)\b[^.]{0,40}assign/i,
    meaning: "Your contract can be transferred to a different company without your consent.",
    action: "After an acquisition the new owner can hold you to the same terms.",
  },
  {
    id: "SEC-1",
    name: "You are responsible for your account",
    family: "Your contract",
    severity: "low",
    patterns: [
      /\bresponsible for\b[^.]{0,80}\b(activity|use|actions?|access)\b[^.]{0,40}\b(account|password|profile)\b/i,
      /\b(all|any) (activity|use|actions?)[^.]{0,60}\b(your )?(account|password)\b/i,
    ],
    guard: /\b(is|are) not responsible\b|\b(we|us|company)\b[^.]{0,40}responsible for\b/i,
    meaning: "Everything done through your account is on you, including if someone else gets in.",
    action: "Turn on two-factor authentication and a strong, unique password.",
  },

  // ---------------------------------------------------------------
  // Family: Marketing
  // ---------------------------------------------------------------
  {
    id: "MKT-1",
    name: "You consent to marketing messages",
    family: "Marketing",
    severity: "low",
    patterns: [
      /\bconsent\w* (to|to receive)\b[^.]{0,80}\b(calls?|texts?|messages?|emails?|communications?)[^.]{0,60}\b(marketing|promotional|automated|advertis\w*)\b/i,
      /\b(marketing|promotional) (calls?|texts?|messages?|emails?)\b/i,
      /\bmarketing communications?\b/i,
    ],
    guard: /\b(not|no|without)\b[^.]{0,50}(marketing|promotional)\b/i,
    meaning: "By agreeing, you accept marketing emails, calls or texts.",
    action: "Unsubscribe links and do-not-call registries usually still work — use them.",
  },
];

export const RULE_COUNT = RULES.length;

/** Rule order defines priority within a family for de-duplication. */
export const RULE_BY_ID: Record<string, Rule> = Object.fromEntries(
  RULES.map((r) => [r.id, r]),
);

export const SEVERITY_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
