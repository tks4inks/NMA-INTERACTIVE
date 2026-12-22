import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { faults } from "./sim";

export function ErrorClinic({ report }: LabProps) {
  const [at, setAt] = useState(6);
  const { mission, solved, reply, clear, answer } = useMissions(faults, report);
  const line = mission?.line ?? faults.at(-1)!.fixed;

  function check() {
    if (!mission) return;
    const right = at >= mission.from && at <= mission.to;
    answer(right, right ? `Fixed: ${mission.fixed} now prints ${mission.prints}` : mission.ask);
    if (right) setAt(6);
  }
  return (
    <>
      <p className="ticket">{mission ? <><strong>Broken line {solved + 1} of {faults.length}.</strong> {mission.text}</> : "All four lines run. You read four error messages and nothing exploded."}</p>
      <div className="tiles" role="img" aria-label={`The line is ${line}. The pointer is on ${line[at] ?? "the end"}, character ${at + 1}.`}>
        {[...line].map((c, i) => <span key={i} className={i === at ? "here" : undefined}>{c}</span>)}
      </div>
      {mission && <p><strong>Python's message:</strong> {mission.message}</p>}
      <Slider label="Pointer" value={Math.min(at, line.length - 1)} max={line.length - 1} text={`on ${line[Math.min(at, line.length - 1)] === " " ? "a space" : line[Math.min(at, line.length - 1)]}`} onChange={(v) => { setAt(v); clear(); }} />
      <button type="button" className="action" onClick={check} aria-disabled={!mission}>Fix it here</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
