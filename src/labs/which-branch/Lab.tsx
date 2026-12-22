import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { branch, code, requests, words } from "./sim";

export function WhichBranch({ report }: LabProps) {
  const [voltage, setVoltage] = useState(-80);
  const line = branch(voltage);
  return (
    <MissionFrame missions={requests} report={report} button="Check this voltage" after="All three are done. Slide the voltage and watch the lit line jump."
      right={(m) => m.ok(voltage)}>
      <ol className="trace-code" aria-label="The program">
        {code.split("\n").map((l, i) => <li key={i} className={i + 1 === line ? "now" : undefined}>{l}</li>)}
      </ol>
      <p aria-live="polite">With voltage at {voltage}, line {line} runs. Printed: <strong>{words[line]}</strong></p>
      <Slider label="Voltage" value={voltage} min={-80} max={-40} onChange={setVoltage} />
    </MissionFrame>
  );
}
