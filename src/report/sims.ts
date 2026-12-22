import { seeded } from "../engine/random";

export const normal = (rng: () => number) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

/** The neuron of the Qualifying Case, one millisecond at a time. */
export function trace(push: number, noise: number, seed: number, steps = 1000) {
  const rng = seeded(seed);
  let v = -70;
  const volts: number[] = [];
  const spikes: number[] = [];
  for (let t = 0; t < steps; t++) {
    v += (-(v + 70) + push + noise * normal(rng)) / 20;
    if (v >= -50) {
      spikes.push(t);
      v = -70;
    }
    volts.push(v);
  }
  return { volts, spikes };
}
