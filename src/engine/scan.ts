// ClauseFinder scan engine: deterministic, client-side, no dependencies.
// Splits the pasted text into sentences, matches the ruleset, ranks findings.

import { RULES, SEVERITY_ORDER, type Severity } from "./rules.ts";

export interface Finding {
  ruleId: string;
  ruleName: string;
  family: string;
  severity: Severity;
  /** What the clause means for the user (from the rule). */
  meaning: string;
  /** One concrete action the user can take (from the rule). */
  action: string;
  /** The exact sentence that matched, verbatim from the source. */
  quote: string;
  /** The substring of the quote that triggered the rule. */
  matchText: string;
  /** Absolute character offsets of the quote in the source text. */
  start: number;
  end: number;
}

export interface ScanResult {
  findings: Finding[];
  stats: {
    characters: number;
    words: number;
    sentences: number;
    readMinutes: number; // words / 200, rounded
  };
}

// Words that do not end a sentence despite ending with a period.
const ABBREVIATIONS = new Set([
  "e.g", "i.e", "etc", "u.s", "u.k", "inc", "ltd", "llc", "co", "corp",
  "no", "sec", "secs", "art", "arts", "cl", "mr", "mrs", "ms", "dr",
  "prof", "vs", "cf", "al", "approx", "dept", "est", "gov", "univ",
  "www", "https", "http", "jan", "feb", "mar", "apr", "jun", "jul",
  "aug", "sep", "sept", "oct", "nov", "dec", "pg", "pp", "vol", "fig",
]);

/** Split one paragraph into sentences with absolute offsets preserved. */
function splitSentences(paragraph: string, baseOffset: number): { text: string; start: number; end: number }[] {
  const trimmedStart = paragraph.length - paragraph.trimStart().length;
  let text = paragraph.trim();
  if (!text) return [];
  const start = baseOffset + trimmedStart;
  const end = start + text.length;

  // Candidate boundaries: terminator (+ optional closing quote/paren) + space + capital/digit/quote.
  const boundaries: number[] = [];
  const re = /([.!?])(["”')\]]*)(\s+)(?=["“'(\[]?[A-Z0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const punctEnd = m.index + m[1].length + m[2].length;
    // Last word before the terminator (letters/digits/& only).
    const before = text.slice(Math.max(0, m.index - 12), m.index);
    const wordMatch = before.match(/([A-Za-z0-9&.]+)[\s]*$/);
    const word = wordMatch ? wordMatch[1].toLowerCase().replace(/\.$/, "") : "";
    const prevChar = before.trimEnd().slice(-1);
    // Skip abbreviations and single-letter initials: "Mr. Smith", "J. K. Rowling".
    if (ABBREVIATIONS.has(word)) continue;
    if (/^[a-z]$/i.test(word) && prevChar === ".") continue;
    // Skip decimal numbers: "1.5 million".
    if (/\d$/.test(word) && /^\d/.test(m[3] ? text.slice(punctEnd + m[3].length, punctEnd + m[3].length + 1) : "")) continue;
    boundaries.push(punctEnd);
  }

  if (boundaries.length === 0) {
    // Standalone single-sentence paragraph: still apply heading suppression.
    return [{ text, start, end }].filter((s) => s.text.length > 0 && !isHeading(s.text));
  }

  const sentences: { text: string; start: number; end: number }[] = [];
  let from = 0;
  for (const b of boundaries) {
    const seg = text.slice(from, b);
    const lead = seg.length - seg.trimStart().length;
    sentences.push({
      text: seg.trim(),
      start: start + from + lead,
      end: start + from + seg.trimEnd().length,
    });
    from = b;
  }
  const seg = text.slice(from);
  const lead = seg.length - seg.trimStart().length;
  sentences.push({
    text: seg.trim(),
    start: start + from + lead,
    end: start + from + seg.trimEnd().length,
  });

  // Merge tiny fragments (list numbers like "12." alone) into a neighbour.
  const merged: typeof sentences = [];
  for (const s of sentences) {
    const prev = merged[merged.length - 1];
    if (prev && (prev.text.length < 45 || s.text.length < 25)) {
      prev.text = `${prev.text} ${s.text}`;
      prev.end = s.end;
    } else {
      merged.push(s);
    }
  }
  // Suppress heading-like sentences (TOC lines, section titles) — they are
  // not clauses and produce misleading findings.
  return merged.filter((s) => s.text.length > 0 && !isHeading(s.text));
}

function isHeading(text: string): boolean {
  const words = text.split(/\s+/);
  const n = words.length;
  const noVerb = !/\b(is|are|was|were|may|can|will|shall|must|has|have|does|do)\b/i.test(text);
  if (n <= 12 && !/[.!?:;]$/.test(text) && noVerb) return true;
  if (n <= 16 && (text.match(/;/g) ?? []).length >= 2) return true;
  if (n <= 12 && (text.match(/,/g) ?? []).length >= 1 && noVerb) {
    const caps = words.filter((w) => /^[A-Z]/.test(w)).length;
    if (caps / n >= 0.75) return true;
  }
  return false;
}

export function scanDocument(source: string): ScanResult {
  const paragraphs = source.split(/\n{2,}/);
  const sentences: { text: string; start: number; end: number }[] = [];
  let offset = 0;
  for (const p of paragraphs) {
    for (const s of splitSentences(p, offset)) sentences.push(s);
    offset += p.length + 2; // the \n\n we split on
  }

  const findings: Finding[] = [];
  const seenSentencesByRule = new Map<string, Set<string>>();
  const perRuleCount = new Map<string, number>();
  // One finding per family per sentence: rule order = family priority.
  const familyTaken = new Map<string, boolean>();

  for (const sent of sentences) {
    familyTaken.clear();
    for (const rule of RULES) {
      if (familyTaken.get(rule.family)) continue;
      if ((perRuleCount.get(rule.id) ?? 0) >= 4) continue;
      let matched: string | null = null;
      for (const pat of rule.patterns) {
        const m = pat.exec(sent.text);
        if (m) {
          if (rule.guard) {
            const hit =
              rule.guardScope === "sentence"
                ? rule.guard.test(sent.text)
                : rule.guard.test(
                    sent.text.slice(
                      Math.max(0, m.index - 160),
                      Math.min(sent.text.length, m.index + m[0].length + 80),
                    ),
                  );
            if (hit) {
              continue; // try next pattern of the same rule
            }
          }
          matched = m[0];
          break;
        }
      }
      if (!matched) continue;
      const seen = seenSentencesByRule.get(rule.id) ?? new Set();
      if (seen.has(sent.text)) continue; // identical duplicate sentence text
      seen.add(sent.text);
      seenSentencesByRule.set(rule.id, seen);
      perRuleCount.set(rule.id, (perRuleCount.get(rule.id) ?? 0) + 1);
      familyTaken.set(rule.family, true);
      findings.push({
        ruleId: rule.id,
        ruleName: rule.name,
        family: rule.family,
        severity: rule.severity,
        meaning: rule.meaning,
        action: rule.action,
        quote: sent.text,
        matchText: matched,
        start: sent.start,
        end: sent.end,
      });
    }
  }

  findings.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.start - b.start,
  );

  const words = source.trim().split(/\s+/).filter(Boolean).length;
  return {
    findings,
    stats: {
      characters: source.length,
      words,
      sentences: sentences.length,
      readMinutes: Math.max(1, Math.round(words / 200)),
    },
  };
}
