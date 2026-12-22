import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";

/** A made-up recording for the mouse's choice: 300 trials and 200 neurons. Used from Case 8 to the finale. */
export type Trials = { x: number[][]; y: number[]; evidence: number[] };
const NEURONS = 200;
const make = (seed: number, count: number): Trials => {
  const r = seeded(seed);
  const taste = seeded(2);
  /** Sixteen neurons lean to one side, each a little. The others don't care. */
  const lean = Array.from({ length: NEURONS }, (_, i) => (i < 16 ? (taste() < 0.5 ? -1 : 1) * (0.12 + 0.3 * taste()) : 0));
  const evidence = Array.from({ length: count }, () => Math.round((r() * 2 - 0.86) * 4) / 4);
  const y = evidence.map((e) => (r() < 1 / (1 + Math.exp(-4 * e)) ? 1 : 0));
  return { evidence, y, x: y.map((c) => lean.map((l) => l * (c ? 1 : -1) + normal(r))) };
};
export const training = make(41, 100);
export const hidden = make(42, 400);
export const commoner = Math.max(mean(hidden.y), 1 - mean(hidden.y));

export const squash = (z: number) => 1 / (1 + Math.exp(-z));
export type Vote = { w: number[]; b: number };
export const total = (v: Vote, x: readonly number[]) => v.w.reduce((s, w, i) => s + w * x[i]!, v.b);
/** Fits a voting weight for each of the first `neurons`, with a price on large weights (`square`) or on any weight (`plain`). */
export function fitVote(data: Trials, neurons: number, { square = 0, plain = 0, steps = 300, rate = 0.1 } = {}): Vote {
  const vote: Vote = { w: Array.from({ length: neurons }, () => 0), b: 0 };
  const n = data.y.length;
  const columns = vote.w.map((_, j) => Float64Array.from(data.x, (x) => x[j]!));
  for (let k = 0; k < steps; k++) {
    const miss = data.x.map((x, i) => squash(total(vote, x)) - data.y[i]!);
    vote.b -= rate * mean(miss);
    vote.w = vote.w.map((w, j) => {
      const column = columns[j]!;
      let slope = square * w;
      for (let i = 0; i < n; i++) slope += (miss[i]! * column[i]!) / n;
      const next = w - rate * slope;
      return plain ? Math.sign(next) * Math.max(0, Math.abs(next) - rate * plain) : next;
    });
  }
  return vote;
}
export const accuracy = (v: Vote, data: Trials) => mean(data.x.map((x, i) => Number(total(v, x) > 0 === (data.y[i] === 1))));
