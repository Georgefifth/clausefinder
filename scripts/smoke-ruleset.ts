// ClauseFinder engine smoke test — asserts the validated behaviour holds.
// Runs the real engine against the real-policy corpus (real-input fixtures,
// required by gate 5 because processes_user_input=true) and one benign text.
// Usage: npm test  (or: node scripts/smoke-ruleset.ts)

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { scanDocument } from "../src/engine/scan.ts";
import { RULE_COUNT, RULES } from "../src/engine/rules.ts";

const CORPUS = "evidence/ruleset-validation/corpus";

let failures = 0;
function check(cond: boolean, label: string) {
  if (cond) {
    console.log(`  ok   ${label}`);
  } else {
    failures++;
    console.error(`  FAIL ${label}`);
  }
}

// --- 1. The ruleset is intact ---------------------------------------------
console.log("Ruleset:");
check(RULE_COUNT >= 50, `at least 50 rules (found ${RULE_COUNT})`);
const uniqueIds = new Set(RULES.map((r) => r.id));
check(uniqueIds.size === RULE_COUNT, "rule IDs are unique");
for (const r of RULES) {
  if (!r.name || !r.meaning || !r.action || r.patterns.length === 0) {
    failures++;
    console.error(`  FAIL rule ${r.id} is missing name/meaning/action/patterns`);
  }
}
console.log(`  ok   every rule has a name, meaning, action and patterns`);

// --- 2. Real policies: findings exist, quotes are verbatim ----------------
console.log("Real policies (fixtures):");
const files = readdirSync(CORPUS).filter((f) => f.endsWith(".txt")).sort();
check(files.length >= 5, `at least 5 real policies in the corpus (found ${files.length})`);
const perPolicy: Record<string, ReturnType<typeof scanDocument>> = {};
for (const file of files) {
  const text = readFileSync(join(CORPUS, file), "utf-8");
  const result = scanDocument(text);
  perPolicy[file] = result;
  check(result.findings.length >= 5, `${file}: at least 5 findings (found ${result.findings.length})`);
  const allVerbatim = result.findings.every((f) => text.slice(f.start, f.end) === f.quote);
  check(allVerbatim, `${file}: every quote is verbatim at its recorded offsets`);
}
check(
  Object.values(perPolicy).reduce((n, r) => n + r.findings.length, 0) >= 100,
  "at least 100 findings across the corpus",
);

// --- 3. The big-4 catches that must never regress ---------------------------
console.log("Big-4 clauses:");
const discord = perPolicy["discord.txt"] ?? { findings: [] as scanFinding[] };
const spotify = perPolicy["spotify.txt"] ?? { findings: [] as scanFinding[] };
const steam = perPolicy["steam.txt"] ?? { findings: [] as scanFinding[] };
const apple = perPolicy["apple.txt"] ?? { findings: [] as scanFinding[] };
const microsoft = perPolicy["microsoft.txt"] ?? { findings: [] as scanFinding[] };

type scanFinding = (ReturnType<typeof scanDocument>)["findings"][number];
const has = (r: { findings: scanFinding[] }, id: string, needle?: string) =>
  r.findings.some((f) => f.ruleId === id && (!needle || f.quote.toLowerCase().includes(needle.toLowerCase())));

check(has(discord, "ARB-1"), "Discord: binding arbitration caught (ARB-1)");
check(has(discord, "CAW-1"), "Discord: class action waiver caught (CAW-1)");
check(has(discord, "IND-1", "indemnify"), "Discord: indemnification caught (IND-1)");
check(has(discord, "UNI-1", "update these terms"), "Discord: unilateral changes caught (UNI-1)");
check(has(discord, "TRM-1", "terminate"), "Discord: termination at will caught (TRM-1)");
check(has(microsoft, "ARB-1", "arbitration") && has(microsoft, "CAW-2"), "Microsoft: arbitration + individual-claims-only caught");
check(has(spotify, "LIA-5", "one (1) year"), "Spotify: 1-year claim deadline caught (LIA-5)");
check(has(spotify, "TRI-1", "automatically charge"), "Spotify: trial becomes paid caught (TRI-1)");
check(has(steam, "TRM-2", "not required to provide you notice"), "Steam: termination without notice caught (TRM-2)");
check(has(steam, "UNI-1", "unilaterally"), "Steam: unilateral amendment caught (UNI-1)");
check(has(apple, "LIC-1", "royalty-free"), "Apple: broad content licence caught (LIC-1)");

// --- 4. Benign text: no fabricated findings ----------------------------------
console.log("Benign text (negative control):");
const benign = `Welcome to the winter market. Every Saturday the bakers arrive at seven with warm bread and cinnamon rolls.
Children skate on the pond until the lamps come on. The library stays open late, and the reading room is quiet.
Bring a book, bring a friend, and take home something warm for supper. The market closes at dusk.`;
const benignResult = scanDocument(benign);
check(benignResult.findings.length === 0, `ordinary prose produces no findings (found ${benignResult.findings.length})`);

// --- 5. Clean URL-ish strings do not crash the engine -----------------------
console.log("Robustness:");
const weird = "1.1 This Agreement. 1.2 You may e.g. cancel at any time. NO TEXT AFTER NUMBERS ONLY 3.1.4.5";
const weirdResult = scanDocument(weird);
check(Array.isArray(weirdResult.findings), "numbered fragments do not crash the scanner");

console.log(failures === 0 ? `\nSMOKE TEST PASSED` : `\nSMOKE TEST FAILED (${failures} failures)`);
process.exit(failures === 0 ? 0 : 1);
