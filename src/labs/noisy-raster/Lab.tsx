import { useState } from "react";
import { Slider } from "../../components/Slider";
import { MissionFrame } from "../MissionFrame";
import type { LabProps } from "../registry";
import { raster, requests, STEPS } from "./sim";

const x = (step: number) => 58 + (step / STEPS) * 368;

export function NoisyRaster({ report }: LabProps) {
  const [noise, setNoise] = useState(1);
  const [seed, setSeed] = useState(1);
  const rows = raster(noise, seed);
  return (
    <MissionFrame missions={requests} report={report} button="Check the spikes" after="All three are done. Every seed gives its own picture, and gives it again whenever you ask."
      right={(m) => m.ok(noise, seed)}>
      <p className="tag">Simulated data</p>
      <figure className="plot">
        <svg viewBox="0 0 440 210" role="img" aria-label={`Five tries. ${rows.map((r, i) => `Try ${i + 1}: ${r.length} spikes, the first at step ${r[0]}`).join(". ")}.`}>
          {rows.map((r, i) => (
            <g key={i}>
              <path className="grid" d={`M58 ${30 + i * 32} H426`} />
              <text x="50" y={35 + i * 32} textAnchor="end">{i + 1}</text>
              {r.map((s) => <path key={s} className="series" d={`M${x(s)} ${19 + i * 32} v22`} />)}
            </g>
          ))}
          <path className="axis" d="M58 8 V172 H426" />
          {[0, 25, 50, 75, 100].map((t) => <text key={t} x={x(t)} y="188" textAnchor="middle">{t}</text>)}
          <text className="axis-name" x="242" y="206" textAnchor="middle">Step</text>
          <text className="axis-name" transform="translate(16 94) rotate(-90)" textAnchor="middle">Try</text>
        </svg>
      </figure>
      <p aria-live="polite">First spikes at steps {rows.map((r) => r[0]).join(", ")}</p>
      <Slider label="Noise" value={noise} max={6} onChange={setNoise} />
      <Slider label="Seed" value={seed} min={1} max={20} onChange={setSeed} />
    </MissionFrame>
  );
}
