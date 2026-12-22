import { useState } from "react";
import { Disc } from "../../components/Disc";
import { Plot } from "../../components/Plot";
import { Slider } from "../../components/Slider";
import type { LabProps } from "../registry";
import { listen } from "./sim";

const ENOUGH_TILTS = 5;
const ENOUGH_SPIKES = 35;

export function TiltedStripes({ report }: LabProps) {
  const [tilt, setTilt] = useState(0);
  const [tested, setTested] = useState<number[]>([]);
  const heard = tested.includes(tilt) ? listen(tilt) : undefined;
  const dots = [...tested].sort((a, b) => a - b).map((t): [number, number] => [t, listen(t).length]);

  function count() {
    const next = tested.includes(tilt) ? tested : [...tested, tilt];
    setTested(next);
    const found = next.length >= ENOUGH_TILTS && next.some((t) => listen(t).length >= ENOUGH_SPIKES);
    report({ found: found ? 1 : 0 });
  }

  return (
    <>
      <p className="tag">Simulated data</p>
      <div className="side-by-side">
        <Disc tilt={tilt} label={`Stripes tilted ${tilt} degrees from upright`} />
        <svg className="raster" viewBox="0 0 220 70" role="img" aria-label={heard ? `${heard.length} spikes in one second` : "Not counted yet"}>
          <path d="M10 60 H210" strokeWidth="2" />
          {heard?.map((s) => <path key={s} d={`M${10 + s * 200} 58 V22`} strokeWidth="2.5" />)}
        </svg>
      </div>
      <Slider label="Tilt" value={tilt} max={170} step={10} text={`${tilt} degrees`} onChange={setTilt} />
      <button type="button" className="action" onClick={count}>Count spikes</button>
      <p className="lab-reply" aria-live="polite">{heard ? `${heard.length} spikes in one second at ${tilt} degrees. ` : ""}{tested.length} {tested.length === 1 ? "tilt" : "tilts"} tested.</p>
      <Plot live dots={dots} x={{ label: "Tilt (degrees)", min: 0, max: 180, ticks: [0, 30, 60, 90, 120, 150, 180] }}
        y={{ label: "Spikes in one second", min: 0, max: 45, ticks: [0, 10, 20, 30, 40] }}
        summary={dots.length ? dots.map(([t, n]) => `${t} degrees: ${n} spikes.`).join(" ") : "No dots yet."} />
    </>
  );
}
