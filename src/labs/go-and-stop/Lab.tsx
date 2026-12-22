import { useState } from "react";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import { LINE } from "../neuron";
import type { LabProps } from "../registry";
import { voltageAxis } from "../spike-threshold/Lab";
import { balance, DURATION, MAX_MESSAGES } from "./sim";

export function GoAndStop({ report }: LabProps) {
  const [go, setGo] = useState(2);
  const [stop, setStop] = useState(0);
  const { points, spikes, blocked } = balance(go, stop);
  function change(g: number, s: number) {
    setGo(g);
    setStop(s);
    report({ blocked: balance(g, s).blocked });
  }
  return (
    <>
      <p className="tag">Simulated data</p>
      <Plot live points={points} line={{ y: LINE, label: "threshold" }} y={voltageAxis}
        x={{ label: "Time (milliseconds)", min: 0, max: DURATION, ticks: [0, 50, 100, 150, 200] }}
        summary={`${go} go messages and ${stop} stop messages. ${spikes} spikes fired and ${blocked} were blocked.`} />
      <Slider label="Go messages" value={go} max={MAX_MESSAGES} onChange={(v) => change(v, stop)} />
      <Slider label="Stop messages" value={stop} max={MAX_MESSAGES} onChange={(v) => change(go, v)} />
      <dl className="readouts">
        <div><dt>Spikes</dt><dd>{spikes}</dd></div>
        <div><dt>Spikes blocked</dt><dd>{blocked}</dd></div>
      </dl>
    </>
  );
}
