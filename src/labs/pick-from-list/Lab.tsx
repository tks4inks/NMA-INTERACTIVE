import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { itemAt, requests, spikeTimes } from "./sim";

export function PickFromList({ report }: LabProps) {
  const [i, setI] = useState(1);
  const lit = i < 0 ? spikeTimes.length + i : i;
  return (
    <MissionFrame missions={requests} report={report} button="Pick this one" after="All four are picked. Slide around and try any number."
      right={(m) => itemAt(i) === m.want && (!m.last || i === -1)}>
      <ol className="cells" aria-label="spike_times">
        {spikeTimes.map((t, n) => <li key={t} className={n === lit ? "lit" : undefined}><strong>{t}</strong><small>{n}</small></li>)}
      </ol>
      <p className="formula" aria-live="polite">spike_times[{i}] is {itemAt(i)}</p>
      <Slider label="Number in the brackets" value={i} min={-1} max={spikeTimes.length - 1} onChange={setI} />
    </MissionFrame>
  );
}
