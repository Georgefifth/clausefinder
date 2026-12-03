import { RULES } from "../engine/rules.ts";
import { SeverityMark } from "./FindingCard.tsx";

const families = [...new Set(RULES.map((r) => r.family))];

export function RulesInspector() {
  return (
    <div className="rules">
      <p className="rules-legal">Not legal advice.</p>
      <h1>The {RULES.length} rules, in plain words</h1>
      <p className="rules-intro">
        Every rule the scanner can match, with the plain-English meaning it shows. Family names
        borrow ToS;DR's public issue vocabulary. These are the same rules the scan runs —
        nothing is hidden.
      </p>
      {families.map((family) => (
        <section className="rule-family" key={family}>
          <h2>{family}</h2>
          <ul>
            {RULES.filter((r) => r.family === family).map((r) => (
              <li key={r.id} className="rule-row">
                <span className="rule-id">{r.id}</span>
                <div className="rule-body">
                  <p className="rule-name">{r.name}</p>
                  <p className="rule-meaning">{r.meaning}</p>
                </div>
                <SeverityMark severity={r.severity} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
