import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { requests, spikesIn } from "./sim";

export function RestPeriod({ report }: LabProps) {
  const [push, setPush] = useState(40);
  const [refractory, setRefractory] = useState(4);
  const spikes = spikesIn(push, refractory);
  return (
    <MissionFrame missions={requests} report={report} button="Check the rate" after="Both are done. Look at how each drawer changes the spikes."
      right={(m) => m.ok(spikes.length, push)}>
      <p className="tag">Simulated data</p>
      <ul className="drawers" aria-label="The dictionary called cell">
        <li><span>"rest"</span><strong>-70</strong></li>
        <li><span>"threshold"</span><strong>-50</strong></li>
        <li><span>"push"</span><strong>{push}</strong></li>
        <li><span>"refractory"</span><strong>{refractory}</strong></li>
      </ul>
      <figure className="plot">
        <svg viewBox="0 0 440 76" role="img" aria-label={`Spikes in the first 100 milliseconds: ${spikes.filter((s) => s < 100).length}.`}>
          {spikes.filter((s) => s < 100).map((s) => <path key={s} className="series" d={`M${14 + s * 4.1} 10 v34`} />)}
          <path className="axis" d="M14 48 H426" />
          <text className="axis-name" x="220" y="68" textAnchor="middle">The first 100 milliseconds</text>
        </svg>
      </figure>
      <Slider label="Push" value={push} min={20} max={200} step={10} onChange={setPush} />
      <Slider label="Refractory" value={refractory} max={15} text={`${refractory} milliseconds`} onChange={setRefractory} />
      <dl className="readouts"><div><dt>Spikes in one second</dt><dd>{spikes.length}</dd></div></dl>
    </MissionFrame>
  );
}
