import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { irregularity, mean, spread } from "./c01.sim";

const noiseOf = (seed: number, steps: number) => { const r = seeded(seed); return Float64Array.from({ length: steps }, () => normal(r)); };
const steps = 60_000;
const one = noiseOf(1, steps);
const two = noiseOf(2, steps);
const both = noiseOf(3, steps);

/** A leaky neuron, in millivolts above rest. It fires at 20, one step is a millisecond, and `noise` is the wobble of its voltage. */
export function run(push: number, noise: number, kicks: ArrayLike<number> = one, end = kicks.length) {
  let v = 0;
  const volts: number[] = [];
  const spikes: number[] = [];
  const size = noise * Math.sqrt(2 / 10);
  for (let t = 0; t < end; t++) {
    v += (push - v) / 10 + size * kicks[t]!;
    if (v >= 20) { spikes.push(t); v = 0; }
    if (t < 1000) volts.push(v);
  }
  const waits = spikes.slice(1).map((s, i) => s - spikes[i]!);
  return { volts, spikes, rate: (1000 * spikes.length) / end, irregular: irregularity(waits) };
}

/** Counts of spikes in slices of 40 milliseconds. */
const counts = (spikes: number[]) => { const out = Array.from({ length: steps / 40 }, () => 0); for (const s of spikes) out[Math.floor(s / 40)]! += 1; return out; };
export function correlation(a: readonly number[], b: readonly number[]) {
  const [ma, mb] = [mean(a), mean(b)];
  const down = spread(a) * spread(b);
  return down ? mean(a.map((x, i) => (x - ma) * (b[i]! - mb))) / down : 0;
}
/** Two neurons, of which a share of the noise is the same. */
export function twins(shared: number, push: number, noise = 7) {
  const mix = (own: Float64Array) => own.map((n, i) => Math.sqrt(1 - shared) * n + Math.sqrt(shared) * both[i]!);
  const [a, b] = [run(push, noise, mix(one)), run(push, noise, mix(two))];
  return { a: a.spikes, b: b.spikes, together: correlation(counts(a.spikes), counts(b.spikes)), rate: a.rate };
}

/** Ten spikes at a steady rate through a synapse. Sizes are shares of its largest possible message. */
export function synapse(kind: "tiring" | "growing", rate: number, count = 10) {
  const [use, refill, fade] = kind === "tiring" ? [0.5, 300, 0] : [0.15, 50, 750];
  const gap = 1000 / rate;
  let left = 1;
  let u = 0;
  return Array.from({ length: count }, (_, i) => {
    if (i) { left = 1 - (1 - left) * Math.exp(-gap / refill); u = fade ? u * Math.exp(-gap / fade) : 0; }
    u += use * (1 - u);
    const size = u * left;
    left -= size;
    return size;
  });
}

/** How one pair of spikes changes a synapse, in percent. `gap` is positive when the input came first. */
export const pairChange = (gap: number) => (gap > 0 ? 0.8 * Math.exp(-gap / 20) : gap < 0 ? -0.84 * Math.exp(gap / 20) : 0);

/** The recorded neuron of the report page, and a model tuned to it. */
export const recorded = (() => { const r = seeded(77); let t = 0; const out: number[] = []; while (t < steps) { t += 6 - 48 * Math.log(1 - r()) * (r() < 0.12 ? 2.2 : 0.8); out.push(t); } return out; })();
