import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { after, hunts, linesIn } from "./sim";

export function BugHunt({ report }: LabProps) {
  const [line, setLine] = useState(1);
  const { mission, solved, reply, clear, answer } = useMissions(hunts, report);
  const { id } = mission ?? hunts.at(-1)!;
  const moments = after(id, line);

  function check() {
    if (!mission) return;
    answer(line === mission.bug, line === mission.bug ? mission.yes : mission.ask);
    if (line === mission.bug) setLine(1);
  }
  return (
    <>
      <p className="ticket">{mission ? <><strong>Bug {solved + 1} of {hunts.length}.</strong> {mission.text}</> : "All three bugs are found. You looked at the values, and did not guess."}</p>
      <ol className="trace-code" aria-label="The program">
        {linesIn(id).map((l, i) => <li key={i} className={i + 1 === line ? "now" : undefined}>{l}</li>)}
      </ol>
      <Slider label="Look after line" value={line} min={1} max={linesIn(id).length} onChange={(v) => { setLine(v); clear(); }} />
      <div aria-live="polite">
        {!moments.length && <p>This line never runs.</p>}
        {moments.slice(0, 3).map((f, n) => (
          <div key={n}>
            {moments.length > 1 && <p className="tag">Time {n + 1}</p>}
            <ul className="drawers" aria-label={`Stored after line ${line}`}>
              {f.vars.map(([name, value]) => <li key={name}><span>{name}</span><strong>{value}</strong></li>)}
            </ul>
          </div>
        ))}
      </div>
      <button type="button" className="action" onClick={check} aria-disabled={!mission}>The bug is on this line</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
