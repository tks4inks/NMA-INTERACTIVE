import { useState } from "react";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import type { LabProps } from "../registry";
import { rung, runs, STEPS, valueAt, type Run } from "./sim";

const plain = { label: "Value", min: 0, max: 70, ticks: [0, 16, 32, 48, 64] };
const ladder = { label: "Doublings from 1", min: 0, max: 6.5, ticks: [0, 1, 2, 3, 4, 5, 6] };

export function HalveAndDouble({ report }: LabProps) {
  const [run, setRun] = useState<Run>("Fading");
  const [step, setStep] = useState(0);
  const [onLadder, setOnLadder] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);

  function show(next: { run?: Run; step?: number; onLadder?: boolean }) {
    const now = { run, step, onLadder, ...next };
    setRun(now.run);
    setStep(now.step);
    setOnLadder(now.onLadder);
    if (now.step < STEPS) return;
    // The three things to see: a full fade, a full climb, and either of them on the ladder.
    const found = [now.run, ...(now.onLadder ? ["ladder"] : [])].filter((f) => !seen.includes(f));
    setSeen([...seen, ...found]);
    report({ seen: seen.length + found.length });
  }
  const points = Array.from({ length: step + 1 }, (_, i): [number, number] => [i, onLadder ? rung(valueAt(run, i)) : valueAt(run, i)]);
  const value = valueAt(run, step);
  return (
    <>
      <p className="tag">Simulated data</p>
      <div className="button-row" role="group" aria-label="What to watch">
        {(Object.keys(runs) as Run[]).map((r) => (
          <button key={r} type="button" className="action" aria-pressed={run === r} onClick={() => show({ run: r, step: 0 })}>{r}</button>
        ))}
      </div>
      <Plot live points={points} dots={points} x={{ label: "Steps", min: 0, max: STEPS, ticks: [0, 1, 2, 3, 4, 5, 6] }} y={onLadder ? ladder : plain}
        summary={`${run}, after ${step} steps: ${value}. ${onLadder ? "On the ladder axis the dots make a straight line." : "The dots make a curve."}`} />
      <Slider label="Steps" value={step} max={STEPS} onChange={(s) => show({ step: s })} />
      <label className="switch">
        <input type="checkbox" checked={onLadder} onChange={(e) => show({ onLadder: e.target.checked })} /> Count doublings instead
      </label>
      <dl className="readouts">
        <div><dt>Value</dt><dd>{value}</dd></div>
        <div><dt>Doublings from 1</dt><dd>{rung(value)}</dd></div>
      </dl>
      <p className="lab-reply" aria-live="polite">{seen.length} of 3 things seen.</p>
    </>
  );
}
