import { useState } from "react";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import { LINE } from "../neuron";
import type { LabProps } from "../registry";
import { requests, walk } from "./sim";

export function StepTheVoltage({ report }: LabProps) {
  const [push, setPush] = useState(0);
  const [steps, setSteps] = useState(0);
  const path = walk(push, steps);
  const now = path.at(-1)!;
  return (
    <MissionFrame missions={requests} report={report} button="Check the voltage" after="All three are done. Try the biggest push."
      right={(m) => m.ok(push, steps)}>
      <p className="tag">Simulated data</p>
      <Plot live dots={path.map((v, i) => [i, v])} line={{ y: LINE, label: "the line" }}
        x={{ label: "Step", min: 0, max: 40, ticks: [0, 10, 20, 30, 40] }} y={{ label: "Voltage (millivolts)", min: -72, max: -38, ticks: [-70, -60, -50, -40] }}
        summary={`After ${steps} steps with a push of ${push}, the voltage is ${now.toFixed(1)} millivolts.`} />
      <Slider label="Push" value={push} max={30} onChange={setPush} />
      <Slider label="Steps" value={steps} max={40} onChange={setSteps} />
      <dl className="readouts"><div><dt>Voltage now</dt><dd>{now.toFixed(1)}</dd></div></dl>
    </MissionFrame>
  );
}
