import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";

/** A bath of 100 litres that loses a share `leak` of its water each minute, in steps of `dt` minutes. */
export function bath(leak: number, dt: number, end = 20): [number, number][] {
  const path: [number, number][] = [[0, 100]];
  while (path.at(-1)![0] + dt <= end + 1e-9) { const [t, x] = path.at(-1)!; path.push([t + dt, x + dt * -leak * x]); }
  return path;
}
export const smoothBath = (leak: number, t: number) => 100 * Math.exp(-leak * t);
/** The largest distance between the steps and the smooth curve, in litres. */
export const offBy = (leak: number, dt: number) => Math.max(...bath(leak, dt).map(([t, x]) => Math.abs(x - smoothBath(leak, t))));

/** Two linked values. Each changes by `self` times itself, plus a share of the other. */
export function linked(self: number, toStop: number, toGo: number, end = 14, from: readonly [number, number] = [1, 0.4]) {
  let [x, y] = from;
  const path: [number, number][] = [[x, y]];
  const dt = 0.01;
  for (let i = 0; i < end / dt && Math.hypot(x, y) < 6; i++) {
    const [mx, my] = [x + (dt / 2) * (self * x + toGo * y), y + (dt / 2) * (toStop * x + self * y)];
    [x, y] = [x + dt * (self * mx + toGo * my), y + dt * (toStop * mx + self * my)];
    if (i % 5 === 0) path.push([x, y]);
  }
  return path;
}
/** The fate of the pair: how fast it grows, and how fast it turns. */
export function fate(self: number, toStop: number, toGo: number) {
  const product = toStop * toGo;
  return { grows: self + (product > 0 ? Math.sqrt(product) : 0), turns: product < 0 ? Math.sqrt(-product) : 0 };
}

/** Channels that open and close by chance, all closed at the start. One step is a millisecond. */
export function channels(count: number, open: number, close: number, steps = 200, seed = 12) {
  const r = seeded(seed);
  const state = Array.from({ length: count }, () => false);
  return Array.from({ length: steps + 1 }, (_, t) => {
    if (t) for (let i = 0; i < count; i++) if (r() < (state[i] ? close : open)) state[i] = !state[i];
    return mean(state.map(Number));
  });
}
export const balance = (open: number, close: number) => open / (open + close);

/** Many wanderers with a pull towards 0 and random kicks. `keep` is the share of the distance kept at each step. */
export function wander(keep: number, kick: number, steps = 60, count = 400) {
  const r = seeded(21);
  const paths = Array.from({ length: count }, () => { let x = 0; return Array.from({ length: steps + 1 }, (_, t) => (t ? (x = keep * x + kick * normal(r)) : 0)); });
  return { paths, spreads: Array.from({ length: steps + 1 }, (_, t) => Math.sqrt(mean(paths.map((p) => p[t]! ** 2)))) };
}
export const settled = (keep: number, kick: number) => (keep < 1 ? kick / Math.sqrt(1 - keep * keep) : Infinity);

/** A made-up trace in which each value depends on the last two. */
export const history = (() => {
  const r = seeded(17);
  const x = [0, 0.5];
  while (x.length < 220) x.push(1.2 * x.at(-1)! - 0.6 * x.at(-2)! + 0.6 * normal(r));
  return x.slice(20);
})();
const half = 100;
export const guesses = (last: number, before: number) => history.map((_, i) => (i < 2 ? 0 : last * history[i - 1]! + before * history[i - 2]!));
export const guessError = (last: number, before: number, hidden = false) => {
  const g = guesses(last, before);
  return mean(history.map((x, i) => (x - g[i]!) ** 2).slice(hidden ? half : 2, hidden ? undefined : half));
};

/** Evidence that drifts and wanders until it reaches a line at 1 or at -1. */
export function decide(drift: number, noise: number, seed: number, steps = 1000) {
  const r = seeded(seed);
  let x = 0;
  const path: [number, number][] = [[0, 0]];
  for (let t = 1; t <= steps && Math.abs(x) < 1; t++) { x += drift / 1000 + noise * 0.0316 * normal(r); path.push([t, Math.max(-1, Math.min(1, x))]); }
  return path;
}
