import { useState } from "react";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import { LINE } from "../neuron";
import type { LabProps } from "../registry";
import { DURATION, MAX_PUSH, pushNeuron } from "./sim";

export const voltageAxis = { label: "Voltage (millivolts)", min: -90, max: 40, ticks: [-70, -50, 0, 30] };

export function SpikeThreshold({ report }: LabProps) {
  const [push, setPush] = useState(0);
  const { points, spikes, peak } = pushNeuron(push);
  return (
    <>
      <p className="tag">Simulated data</p>
      <Plot live points={points} line={{ y: LINE, label: "the line" }} y={voltageAxis}
        x={{ label: "Time (milliseconds)", min: 0, max: DURATION, ticks: [0, 50, 100, 150, 200] }}
        summary={`Push ${push}. ${spikes} pulses in ${DURATION} milliseconds. The highest point is ${Math.round(peak)} millivolts.`} />
      <Slider label="Push" value={push} max={MAX_PUSH} onChange={(p) => { setPush(p); report({ spikes: pushNeuron(p).spikes }); }} />
      <dl className="readouts">
        <div><dt>Pulses</dt><dd>{spikes}</dd></div>
        <div><dt>Highest point</dt><dd>{peak > 0 ? "+" : ""}{Math.round(peak)}</dd></div>
      </dl>
    </>
  );
}
