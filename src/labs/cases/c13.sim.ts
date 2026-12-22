import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";
import { bell } from "./c12.sim";

/** Looks again and again, until the evidence reaches a limit on either side. The truth is always "right". */
export function decide(clear: number, limit: number, seed: number, most = 200) {
  const r = seeded(seed);
  const path = [0];
  while (Math.abs(path.at(-1)!) < limit && path.length <= most) path.push(path.at(-1)! + clear + normal(r));
  return path;
}
export function record(clear: number, limit: number, count = 1500) {
  const runs = Array.from({ length: count }, (_, i) => decide(clear, limit, 100 + i));
  const right = mean(runs.map((p) => Number(p.at(-1)! > 0)));
  const looks = mean(runs.map((p) => p.length - 1));
  /** Fish in ten hours: each look takes a minute, and the walk to the next lake takes ten. */
  return { right, looks, fish: (600 * right) / (looks + 10) };
}
/** The share of right answers after a fixed number of looks. */
export function after(looks: number, clear = 0.5) {
  const z = clear * Math.sqrt(looks);
  let sum = 0;
  for (let x = -8; x < z; x += 0.01) sum += 0.01 * bell(x, 0, 1);
  return sum;
}

/** A state that is either 1 or −1, flips now and then, and shows itself through noisy readings. */
export function hiddenState(flips: number, seed: number, noise = 1.3, length = 300) {
  const r = seeded(seed);
  let s = 1;
  const states = Array.from({ length }, () => { if (r() < flips) s = -s; return s; });
  return { states, readings: states.map((v) => v + noise * normal(r)) };
}
export const worlds = [hiddenState(0.04, 131), hiddenState(0.35, 132)];
/** The chance of state 1 after each reading, for someone who expects a flip with the chance `flip`. */
export function follow(readings: readonly number[], flip: number, noise = 1.3) {
  let p = 0.5;
  return readings.map((m) => {
    const before = p * (1 - flip) + (1 - p) * flip;
    const [a, b] = [before * bell(m, 1, noise), (1 - before) * bell(m, -1, noise)];
    return (p = a / (a + b));
  });
}
export const hits = (guess: readonly number[], states: readonly number[]) => mean(guess.map((g, i) => Number(g > 0.5 === states[i]! > 0)));

/** Astrocat drifts, and a collar reports where it is, with an error. */
export function drift(noise: number, seed: number, length = 60) {
  const r = seeded(seed);
  let s = 0;
  const truth = Array.from({ length }, () => (s = 0.96 * s + 1.2 * normal(r)));
  return { truth, readings: truth.map((v) => v + noise * normal(r)) };
}
export const collars = [drift(4, 133), drift(1, 133)];
/** Predict, measure, correct. `trust` is the share of the surprise that is believed. */
export function track(readings: readonly number[], trust: number) {
  let now = 0;
  return readings.map((m) => { const expected = 0.96 * now; return (now = expected + trust * (m - expected)); });
}
export const missOf = (a: readonly number[], b: readonly number[]) => mean(a.map((v, i) => Math.abs(v - b[i]!)));

/** A gaze that rests, drifts a little, and leaps now and then. The tracker adds noise. */
export const gaze = (() => {
  const r = seeded(134);
  const rests = [[2, 7], [7.5, 8], [6, 3], [2.5, 2.5]] as const;
  const truth = rests.flatMap(([x, y]) => Array.from({ length: 25 }, (_, i) => [x + 0.015 * i, y + 0.01 * i] as [number, number]));
  return { truth, readings: truth.map(([x, y]) => [x + 0.7 * normal(r), y + 0.7 * normal(r)] as [number, number]) };
})();
/** Follows both coordinates. With `leap`, it starts afresh when two readings in a row land far away. */
export function steady(trust: number, leap: boolean) {
  let now = gaze.readings[0]!;
  let far = 0;
  return gaze.readings.map((m) => {
    far = Math.hypot(m[0] - now[0], m[1] - now[1]) > 2.6 ? far + 1 : 0;
    const k = leap && far > 1 ? 1 : trust;
    now = [now[0] + k * (m[0] - now[0]), now[1] + k * (m[1] - now[1])];
    return now;
  });
}
export const gazeMiss = (path: [number, number][]) => mean(path.map((p, i) => Math.hypot(p[0] - gaze.truth[i]![0], p[1] - gaze.truth[i]![1])));

/** Spike counts of a cell that has two modes. Nobody says which one it is in, or how fast it fires in each. */
export const modes = (() => {
  const r = seeded(136);
  let fast = false;
  const draw = (rate: number) => { let [k, p] = [0, r()]; const stop = Math.exp(-rate); while (p > stop) { k++; p *= r(); } return k; };
  return Array.from({ length: 200 }, () => { if (r() < 0.08) fast = !fast; return { fast, count: draw(fast ? 9 : 3) }; });
})();
export type Guess = { slow: number; fast: number; flip: number };
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
const poisson = (k: number, rate: number) => (Math.exp(-rate) * rate ** k) / factorial(k);
/** One round: sort the moments with the rates you believe in, then work out the rates from that sorting. */
export function learn({ slow, fast, flip }: Guess): Guess & { fit: number; chance: number[] } {
  const seen = modes.map((m) => [poisson(m.count, slow), poisson(m.count, fast)] as const);
  const T = seen.length;
  const A = [[1 - flip, flip], [flip, 1 - flip]] as const;
  let fit = 0;
  const a: [number, number][] = [];
  const scale: number[] = [];
  for (let t = 0; t < T; t++) {
    const before = t ? [a[t - 1]![0] * A[0][0] + a[t - 1]![1] * A[1][0], a[t - 1]![0] * A[0][1] + a[t - 1]![1] * A[1][1]] : [0.5, 0.5];
    const [x, y] = [before[0]! * seen[t]![0], before[1]! * seen[t]![1]];
    scale.push(x + y); fit += Math.log2(x + y); a.push([x / (x + y), y / (x + y)]);
  }
  const b: [number, number][] = Array.from({ length: T }, () => [1, 1]);
  for (let t = T - 2; t >= 0; t--) for (const i of [0, 1] as const) b[t]![i] = (A[i][0] * seen[t + 1]![0] * b[t + 1]![0] + A[i][1] * seen[t + 1]![1] * b[t + 1]![1]) / scale[t + 1]!;
  const chance = a.map(([, y], t) => y * b[t]![1]);
  const rate = (w: number[]) => modes.reduce((s, m, t) => s + w[t]! * m.count, 0) / w.reduce((s, v) => s + v, 0);
  let flips = 0;
  for (let t = 1; t < T; t++) flips += (a[t - 1]![0] * A[0][1] * seen[t]![1] * b[t]![1] + a[t - 1]![1] * A[1][0] * seen[t]![0] * b[t]![0]) / scale[t]!;
  return { slow: rate(chance.map((c) => 1 - c)), fast: rate(chance), flip: flips / (T - 1), fit, chance };
}
/** The belief after a number of rounds, and how well the data fits it. */
export function rounds(start: Guess, count: number) {
  let g = start;
  for (let i = 0; i < count; i++) g = learn(g);
  return { guess: g, ...(({ fit, chance }) => ({ fit, chance }))(learn(g)) };
}
