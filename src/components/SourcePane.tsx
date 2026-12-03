import { forwardRef } from "react";
import type { Finding } from "../engine/scan.ts";

interface ParagraphSeg {
  key: string;
  text?: string;
  finding?: Finding;
  fIndex?: number;
  active?: boolean;
}

/**
 * Renders the full pasted text with every finding's sentence marked at its
 * exact character offsets — the verification pane.
 */
export const SourcePane = forwardRef<
  HTMLDivElement,
  { text: string; findings: Finding[]; active: number }
>(function SourcePane({ text, findings, active }, ref) {
  // Paragraphs with absolute offsets, mirroring the engine's segmentation.
  const paragraphs: { start: number; end: number; body: string }[] = [];
  let offset = 0;
  for (const p of text.split(/\n{2,}/)) {
    if (p.trim().length > 0) paragraphs.push({ start: offset, end: offset + p.length, body: p });
    offset += p.length + 2;
  }

  const nodes: { id: number; segs: ParagraphSeg[] }[] = [];
  let fid = 0;
  for (const p of paragraphs) {
    const inside = findings
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f.start >= p.start && f.end <= p.end)
      .sort((a, b) => a.f.start - b.f.start);
    const segs: ParagraphSeg[] = [];
    let pos = p.start;
    for (const { f, i } of inside) {
      if (f.start > pos) segs.push({ key: `t${fid++}`, text: p.body.slice(pos - p.start, f.start - p.start) });
      segs.push({ key: `f${i}`, finding: f, fIndex: i, active: i === active });
      pos = f.end;
    }
    if (pos < p.end) segs.push({ key: `t${fid++}`, text: p.body.slice(pos - p.start) });
    nodes.push({ id: p.start, segs });
  }

  return (
    <div className="source" ref={ref} tabIndex={-1}>
      <h2 className="pane-title">Your text, with every flag marked</h2>
      <div className="source-scroll">
        {nodes.map((p) => (
          <p className="source-para" key={p.id}>
            {p.segs.map((s) =>
              s.finding ? (
                <mark
                  key={s.key}
                  data-fid={s.fIndex}
                  className={`src-mark${s.active ? " active" : ""}`}
                >
                  {s.finding.quote}
                </mark>
              ) : (
                <span key={s.key}>{s.text}</span>
              ),
            )}
          </p>
        ))}
        {nodes.length === 0 && <p className="source-para">{text}</p>}
      </div>
    </div>
  );
});
