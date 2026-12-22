import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { counts, cut, meanOf, requests } from "./sim";

export function CutASlice({ report }: LabProps) {
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(2);
  const slice = cut(from, to);
  return (
    <MissionFrame missions={requests} report={report} button="Check the slice" after="All three are done. Cut any slice you like."
      right={({ want }) => want[0] === from && want[1] === to}>
      <ol className="cells" aria-label="counts" start={0}>
        {counts.map((c, i) => <li key={i} className={i >= from && i < to ? "lit" : undefined}><strong>{c}</strong><small>{i}</small></li>)}
      </ol>
      <p className="formula" aria-live="polite">counts[{from}:{to}] is [{slice.join(", ")}], average {Math.round(meanOf(slice) * 100) / 100}</p>
      <Slider label="Start at" value={from} max={counts.length - 1} onChange={(v) => { setFrom(v); setTo(Math.max(to, v + 1)); }} />
      <Slider label="Stop before" value={to} min={1} max={counts.length} onChange={(v) => { setTo(v); setFrom(Math.min(from, v - 1)); }} />
    </MissionFrame>
  );
}
