import { seeded } from "../../engine/random";

export const FAVOURITE = 60;

/** Average spikes per second for stripes at this tilt. A half turn brings stripes back to where they began. */
export function rateAt(tilt: number, favourite = FAVOURITE) {
  const apart = Math.abs(((tilt - favourite + 270) % 180) - 90);
  return 3 + 37 * Math.exp(-(apart ** 2) / (2 * 22 ** 2));
}

/** Spike times in one second. The count wobbles a little, as a real neuron's does. */
export function listen(tilt: number): number[] {
  const rng = seeded(tilt * 7 + 3);
  const count = Math.max(0, Math.round(rateAt(tilt) + (rng() - 0.5) * 4));
  return Array.from({ length: count }, () => rng()).sort((a, b) => a - b);
}
