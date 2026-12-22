import { useState } from "react";
import { Disc } from "../../components/Disc";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import type { LabProps } from "../registry";
import { seenAt, showIt, STRENGTHS, TRIES } from "./sim";

const percent = (contrast: number) => (showIt(contrast).filter(Boolean).length / TRIES) * 100;

export function FaintPictures({ report }: LabProps) {
  const [stop, setStop] = useState(0);
  const [tested, setTested] = useState<number[]>([]);
  const contrast = STRENGTHS[stop]!;
  const results = tested.includes(contrast) ? showIt(contrast) : undefined;
  const complete = tested.length === STRENGTHS.length;
  const dots = [...tested].sort((a, b) => a - b).map((c): [number, number] => [c, percent(c)]);

  function show() {
    const next = tested.includes(contrast) ? tested : [...tested, contrast];
    setTested(next);
    report({ tested: next.length });
  }

  return (
    <>
      <p className="tag">Simulated data</p>
      <Plot live dots={dots} points={complete ? Array.from({ length: 41 }, (_, i): [number, number] => [i / 4, seenAt(i / 4) * 100]) : undefined}
        x={{ label: "Strength of the stripes (%)", min: 0, max: 10, ticks: STRENGTHS }}
        y={{ label: "Seen (% of tries)", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }}
        summary={dots.length ? dots.map(([c, p]) => `Strength ${c}%: seen ${p}% of the time.`).join(" ") : "No dots yet."} />
      <div className="side-by-side">
        <Disc strength={contrast * 0.035} label={contrast ? `Stripes at ${contrast}% strength` : "A blank disc"} />
        <div className="tries" role="img" aria-label={results ? `Seen on ${results.filter(Boolean).length} of ${TRIES} tries` : "Not tested yet"}>
          {Array.from({ length: TRIES }, (_, i) => (
            <span key={i} className={results?.[i] ? "yes" : undefined}>{results ? (results[i] ? "✓" : "–") : ""}</span>
          ))}
        </div>
      </div>
      <Slider label="Strength" value={stop} max={STRENGTHS.length - 1} text={`${contrast}%`} onChange={setStop} />
      <button type="button" className="action" onClick={show}>Show it 20 times</button>
      <p className="lab-reply" aria-live="polite">
        {results && `Seen on ${results.filter(Boolean).length} of ${TRIES} tries, or ${percent(contrast)}%. `}
        {tested.length} of {STRENGTHS.length} strengths tested.
      </p>
    </>
  );
}
