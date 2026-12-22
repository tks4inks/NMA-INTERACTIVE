import { useState } from "react";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { fresh, push, requests } from "./sim";

export function Blueprint({ report }: LabProps) {
  const [cells, setCells] = useState(fresh);
  const [pushes, setPushes] = useState([0, 0]);
  const [last, setLast] = useState("Nothing has run yet.");

  function send(i: number) {
    const next = cells.map((c, n) => (n === i ? push(c, 5) : c));
    setCells(next);
    setPushes(pushes.map((p, n) => (n === i ? p + 1 : p)));
    setLast(`${cells[i]!.name}.push(5)${next[i]!.spikes > cells[i]!.spikes ? " made it fire" : ""}`);
  }
  return (
    <MissionFrame missions={requests} report={report} button="Check both neurons" after="All three are done. One blueprint, two neurons, two separate lives."
      right={(m) => m.ok(cells, pushes)}>
      <p className="tag">Simulated data</p>
      {cells.map((c, i) => (
        <section key={c.name} aria-label={`Neuron ${c.name}`}>
          <h3>{c.name} = Neuron(threshold={c.threshold})</h3>
          <ul className="drawers" aria-label={`Inside ${c.name}`}>
            <li><span>{c.name}.voltage</span><strong>{c.voltage}</strong></li>
            <li><span>{c.name}.spikes</span><strong>{c.spikes}</strong></li>
            <li><span>pushes so far</span><strong>{pushes[i]}</strong></li>
          </ul>
          <button type="button" className="action" onClick={() => send(i)}>{c.name}.push(5)</button>
        </section>
      ))}
      <p className="formula" aria-live="polite">{last}</p>
      <button type="button" className="plain-button" onClick={() => { setCells(fresh()); setPushes([0, 0]); setLast("Two fresh neurons."); }}>Make two fresh neurons</button>
    </MissionFrame>
  );
}
