import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { countInto, hills, LONGEST, requests, waits } from "./sim";

export function BarCount({ report }: LabProps) {
  const [bars, setBars] = useState(1);
  const counts = countInto(bars);
  const top = Math.max(...counts);
  const wide = 368 / bars;
  return (
    <MissionFrame missions={requests} report={report} button="Check the picture" after="Both are done. Slide back and find the picture you would show a friend."
      right={(m) => m.ok(bars)}>
      <p className="tag">Simulated data</p>
      <figure className="plot">
        <svg viewBox="0 0 440 240" role="img" aria-label={`A histogram of ${waits.length} waits with ${bars} bars. It has ${hills(counts)} separate hills. The tallest bar holds ${top}.`}>
          {counts.map((c, i) => c > 0 && <rect key={i} className="bar" x={58 + i * wide} width={Math.max(1.5, wide - 1.5)} y={196 - (c / top) * 176} height={(c / top) * 176} />)}
          <path className="axis" d="M58 12 V196 H426" />
          <text x="50" y="24" textAnchor="end">{top}</text>
          <text x="50" y="201" textAnchor="end">0</text>
          {[0, 20, 40, LONGEST].map((t) => <text key={t} x={58 + (t / LONGEST) * 368} y="214" textAnchor="middle">{t}</text>)}
          <text className="axis-name" x="242" y="234" textAnchor="middle">Wait (milliseconds)</text>
          <text className="axis-name" transform="translate(16 106) rotate(-90)" textAnchor="middle">How many waits</text>
        </svg>
      </figure>
      <Slider label="Number of bars" value={bars} min={1} max={60} onChange={setBars} />
    </MissionFrame>
  );
}
