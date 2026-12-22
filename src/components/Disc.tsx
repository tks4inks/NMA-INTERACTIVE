import { Stripes } from "../intro/figures";

/** A striped picture, as used in the real experiment. Strength runs from 0 to 1. */
export function Disc({ tilt = 0, strength = 1, label }: { tilt?: number; strength?: number; label: string }) {
  return (
    <svg className="disc" viewBox="-52 -52 104 104" role="img" aria-label={label} stroke="currentColor" fill="none">
      <Stripes x={0} y={0} r={48} tilt={tilt} strength={strength} />
    </svg>
  );
}
