import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";
import { squash } from "./recording";

/** Two groups of trials, seen by two neurons. The second group fires more in both. */
const r = seeded(61);
export const groups = Array.from({ length: 40 }, (_, i) => { const g = i % 2; return { group: g, at: [(g ? 6.3 : 3.4) + 1.1 * normal(r), (g ? 6 : 3.2) + 1.1 * normal(r)] as const }; });
export const voter = (a: number, b: number, start: number, [x, y]: readonly [number, number]) => squash(a * x + b * y + start);
export const sorted = (a: number, b: number, start: number) => mean(groups.map((g) => Number(voter(a, b, start, g.at) > 0.5 === (g.group === 1))));
/** How sure the unit is on average: the distance of its chances from one half, from 0.5 to 1. */
export const sureness = (a: number, b: number, start: number) => mean(groups.map((g) => Math.max(voter(a, b, start, g.at), 1 - voter(a, b, start, g.at))));

/** The four situations of two whiskers. Helpers turn them into "at least one" and "both". */
export const whiskers = [[0, 0], [1, 0], [0, 1], [1, 1]] as const;
export const helped = ([x, y]: readonly [number, number]): [number, number] => [Number(x + y > 0.5), Number(x + y > 1.5)];
export const wanted = [[0, 1, 1, 1], [0, 0, 0, 1], [0, 1, 1, 0]] as const;
export const totals = (a: number, b: number, helpers: boolean) => whiskers.map((w) => { const [x, y] = helpers ? helped(w) : w; return a * x + b * y; });
export const matches = (goal: number, a: number, b: number, bar: number, helpers: boolean) => totals(a, b, helpers).filter((t, i) => Number(t > bar) === wanted[goal]![i]).length;

/** A tiny network: two helpers switch on along the way, and their votes a and b make the output. */
export type Tiny = { a: number; b: number; place: number };
const wave = seeded(63);
export const output = ({ a, b, place }: Tiny, x: number) => a * squash(12 * (x - 0.25)) + b * squash(12 * (x - place));
export const target = Array.from({ length: 21 }, (_, i) => [i / 20, output({ a: 4, b: -3, place: 0.7 }, i / 20) + 0.15 * normal(wave)] as const);
export const miss = (n: Tiny) => mean(target.map(([x, y]) => (output(n, x) - y) ** 2));
/** How much the error changes when one weight is nudged up a little. */
export function blame(n: Tiny): Tiny {
  const d = 0.0001;
  const slope = (k: keyof Tiny) => (miss({ ...n, [k]: n[k] + d }) - miss({ ...n, [k]: n[k] - d })) / (2 * d);
  return { a: slope("a"), b: slope("b"), place: slope("place") };
}
export function descend(n: Tiny, steps: number): Tiny {
  let now = n;
  for (let i = 0; i < steps; i++) { const g = blame(now); now = { a: now.a - 0.4 * g.a, b: now.b - 0.4 * g.b, place: now.place - 0.02 * g.place }; }
  return now;
}

/** Neurons that each like one angle, and pictures of stripes tilted between −60 and 60 degrees. */
const CELLS = 24;
export const respond = (angle: number, noise: () => number) => Array.from({ length: CELLS }, (_, i) => { const likes = -80 + (160 * i) / (CELLS - 1); return Math.max(0, Math.exp(-(((angle - likes) / 25) ** 2)) + 0.35 * noise()); });
const make = (seed: number, count: number) => { const q = seeded(seed); const y = Array.from({ length: count }, () => q() * 120 - 60); return { y, x: y.map((a) => respond(a, () => normal(q))) }; };
const few = make(64, 25);
const many = make(65, 160);
const fresh = make(66, 200);
export const stops = [0, 10, 20, 40, 80, 150, 300, 600, 1200, 2400];
export type Score = { seen: number; unseen: number };
/** Trains 15 hidden units and one output, and notes the average miss in degrees at each stop. */
export function train(trials: "few" | "many"): Score[] {
  const data = trials === "few" ? few : many;
  const H = 15;
  const q = seeded(67);
  const W = Array.from({ length: H }, () => Float64Array.from({ length: CELLS }, () => 0.4 * normal(q)));
  const c = new Float64Array(H);
  const v = Float64Array.from({ length: H }, () => 0.3 * normal(q));
  let b = 0;
  const pass = (x: number[]) => { const h = W.map((w, j) => Math.max(0, x.reduce((s, xi, i) => s + w[i]! * xi, c[j]!))); return { h, out: h.reduce((s, hj, j) => s + v[j]! * hj, b) }; };
  const off = (d: typeof few) => mean(d.x.map((x, i) => Math.abs(60 * pass(x).out - d.y[i]!)));
  const scores: Score[] = [];
  const n = data.y.length;
  for (let step = 0; step <= stops.at(-1)!; step++) {
    if (stops.includes(step)) scores.push({ seen: off(data), unseen: off(fresh) });
    const gW = W.map(() => new Float64Array(CELLS));
    const gc = new Float64Array(H);
    const gv = new Float64Array(H);
    let gb = 0;
    data.x.forEach((x, k) => {
      const { h, out } = pass(x);
      const e = (2 * (out - data.y[k]! / 60)) / n;
      gb += e;
      for (let j = 0; j < H; j++) if (h[j]! > 0) { gv[j]! += e * h[j]!; const back = e * v[j]!; gc[j]! += back; for (let i = 0; i < CELLS; i++) gW[j]![i]! += back * x[i]!; }
    });
    const rate = 0.05;
    b -= rate * gb;
    for (let j = 0; j < H; j++) { v[j]! -= rate * gv[j]!; c[j]! -= rate * gc[j]!; for (let i = 0; i < CELLS; i++) W[j]![i]! -= rate * gW[j]![i]!; }
  }
  return scores;
}
/** The same average miss for someone who always says "upright". */
export const lazy = mean(fresh.y.map(Math.abs));
