import { useRef, useState } from "react";
import { FileSearch, ScanSearch, FileText, ShieldCheck, ArrowUpRight, ChevronLeft, Info, CircleCheck } from "lucide-react";
import { scanDocument, type ScanResult } from "./engine/scan.ts";
import { RULE_COUNT } from "./engine/rules.ts";
import exampleText from "./assets/example-discord.txt?raw";
import { summarize } from "./report.ts";
import { FindingCard } from "./components/FindingCard.tsx";
import { SourcePane } from "./components/SourcePane.tsx";
import { SummaryBar } from "./components/SummaryBar.tsx";
import { RulesInspector } from "./components/RulesInspector.tsx";

const EXAMPLE_LABEL =
  "Example: an excerpt of Discord's real Terms of Service (effective December 15, 2026).";
const MIN_CHARS = 200;

type View = "home" | "report" | "rules";

export function App() {
  const [view, setView] = useState<View>("home");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [showShortError, setShowShortError] = useState(false);
  const [active, setActive] = useState(-1);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollToken = useRef(0);
  const sourceRef = useRef<HTMLDivElement | null>(null);
  const returnView = useRef<View>("home");
  const pushedRules = useRef(false);
  const popBound = useRef(false);

  const isExample = result !== null && text === exampleText;
  const textWords = text.trim() ? text.trim().split(/\s+/).length : 0;
  const readyToScan = text.trim().length >= MIN_CHARS;

  function openRules() {
    returnView.current = view === "rules" ? returnView.current : view;
    window.history.pushState({ cfRules: true }, "");
    pushedRules.current = true;
    if (!popBound.current) {
      popBound.current = true;
      window.addEventListener("popstate", () => {
        pushedRules.current = false;
        setView((v) => (v === "rules" ? returnView.current : v));
      });
    }
    setView("rules");
  }

  function closeRules() {
    if (pushedRules.current) {
      pushedRules.current = false;
      window.history.back();
    } else {
      setView(returnView.current);
    }
  }

  function runScan(input: string) {
    if (input.trim().length < MIN_CHARS) {
      setShowShortError(true);
      textareaRef.current?.focus();
      return;
    }
    setShowShortError(false);
    setResult(scanDocument(input));
    setActive(-1);
    setView("report");
  }

  function loadExample() {
    setText(exampleText);
    setShowShortError(false);
    setResult(scanDocument(exampleText));
    setActive(-1);
    setView("report");
  }

  async function jumpTo(index: number) {
    setActive(index);
    const op = ++scrollToken.current;
    const el = sourceRef.current?.querySelector(`[data-fid="${index}"]`);
    if (!el) return;
    // Await the scroll so the highlight lands only once the sentence is in
    // view (scroll-completion pattern; degrades gracefully in older browsers).
    await (el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
    if (op !== scrollToken.current) return;
    el.classList.remove("pulse");
    void (el as HTMLElement).offsetWidth;
    el.classList.add("pulse");
  }

  if (view === "rules") {
    return (
      <div className="page">
        <main className="wrap rules-wrap">
          <button type="button" className="btn btn-ghost btn-back" onClick={closeRules}>
            <ChevronLeft aria-hidden="true" size={18} /> Back
          </button>
          <RulesInspector />
        </main>
        <Footer onRules={closeRules} rulesActive />
      </div>
    );
  }

  if (view === "report" && result) {
    const counts = summarize(result.findings);
    return (
      <div className="page">
        <main className="wrap wrap-wide">
          <SummaryBar
            counts={counts}
            words={result.stats.words}
            minutes={result.stats.readMinutes}
            findings={result.findings}
            onEdit={() => {
              setView("home");
              requestAnimationFrame(() => textareaRef.current?.focus());
            }}
          />
          {isExample && (
            <p className="example-banner">
              <Info aria-hidden="true" size={16} />
              {EXAMPLE_LABEL}
            </p>
          )}
          <div className="workspace">
            <section className="findings" aria-label="Red flags">
              {result.findings.length === 0 ? (
                <div className="empty">
                  <CircleCheck aria-hidden="true" size={24} />
                  <p className="empty-title">No red flags found in this text.</p>
                  <p className="empty-sub">That's rare — you can still read the full text beside this list.</p>
                </div>
              ) : (
                <ul className="card-list">
                  {result.findings.map((f, i) => (
                    <li key={`${f.ruleId}-${f.start}`}>
                      <FindingCard
                        finding={f}
                        index={i}
                        active={i === active}
                        onJump={() => jumpTo(i)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <SourcePane ref={sourceRef} text={text} findings={result.findings} active={active} />
          </div>
        </main>
        <Footer onRules={openRules} />
      </div>
    );
  }

  return (
    <div className="page">
      <main className="wrap wrap-narrow hero">
        <p className="wordmark">
          <FileSearch aria-hidden="true" size={18} />
          <span>ClauseFinder</span>
        </p>
        <h1>
          Paste any terms of service.
          <span> See what you're agreeing to.</span>
        </h1>
        <p className="support">
          The scan runs in this tab, with {RULE_COUNT} deterministic rules you can read.
          Nothing is uploaded and nothing is saved.
        </p>
        <div className="input-card">
          <label className="visually-hidden" htmlFor="tos-input">
            Paste the terms of service here
          </label>
          <textarea
            id="tos-input"
            ref={textareaRef}
            autoFocus
            value={text}
            placeholder="Paste the terms of service here…"
            aria-invalid={showShortError ? "true" : undefined}
            aria-describedby={showShortError ? "input-error" : undefined}
            onChange={(e) => {
              setText(e.target.value);
              if (showShortError) setShowShortError(false);
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") runScan(text);
            }}
          />
        </div>
        {showShortError ? (
          <p className="input-error" id="input-error">
            Paste the terms of service you want to check — at least a few sentences.
          </p>
        ) : (
          textWords > 0 && (
            <p className={readyToScan ? "input-ready" : "input-count"}>
              {textWords.toLocaleString("en-US")} word{textWords === 1 ? "" : "s"} pasted
              {readyToScan ? " — ready to scan" : " — keep going, a few sentences is enough"}
            </p>
          )
        )}
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => runScan(text)}>
            <ScanSearch aria-hidden="true" size={18} />
            Find the red flags
          </button>
          <button type="button" className="btn btn-secondary" onClick={loadExample}>
            <FileText aria-hidden="true" size={18} />
            Try a real example
          </button>
        </div>
      <p className="privacy">
          <ShieldCheck aria-hidden="true" size={16} />
          <span>
            Your text never leaves this tab, and nothing is saved — refreshing clears it. No
            uploads, no accounts, no API keys.
          </span>
        </p>
      </main>
      <Footer onRules={openRules} />
    </div>
  );
}

function Footer({ onRules, rulesActive }: { onRules: () => void; rulesActive?: boolean }) {
  return (
    <footer className="site-footer">
      <span className="footer-legal">Not legal advice.</span>
      {rulesActive ? (
        <span className="footer-rules">The {RULE_COUNT} rules are listed above.</span>
      ) : (
        <button type="button" className="link-btn" onClick={onRules}>
          See the {RULE_COUNT} rules
          <ArrowUpRight aria-hidden="true" size={14} />
        </button>
      )}
    </footer>
  );
}
