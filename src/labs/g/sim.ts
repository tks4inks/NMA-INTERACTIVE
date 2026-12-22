import { seeded } from "../../engine/random";

type Point = readonly [number, number];

/** G1: how each of four trials was set up, and how many extra spikes the cell gave. */
export const trials: { x: Point; y: number }[] = [
  { x: [1, 0], y: 2 }, { x: [0, 1], y: -1 }, { x: [1, 1], y: 1 }, { x: [2, 1], y: 3 },
];
/** The same trials on a noisy day. No pair of weights fits them all. */
export const noisyTrials = trials.map((t, i) => ({ x: t.x, y: t.y + [0.8, -0.6, -0.8, 0.4][i]! }));
export const total = (x: readonly number[], w: readonly number[], b = 0) => x.reduce((sum, v, i) => sum + v * w[i]!, b);
export const meanSquare = (list: readonly number[]) => list.reduce((sum, v) => sum + v * v, 0) / list.length;
export const trialError = (data: { x: Point; y: number }[], w: Point) => meanSquare(data.map((t) => total(t.x, w) - t.y));

/** G2: the error is (w − 3)², so its slope is 2 × (w − 3). */
export const best = 3;
export const errorAt = (w: number) => (w - best) ** 2;
export function descend(rate: number, steps: number, start = 0): number[] {
  const path = [start];
  for (let i = 0; i < steps; i++) path.push(path.at(-1)! - rate * 2 * (path.at(-1)! - best));
  return path;
}

/** G3: spikes a second at each brightness, from 0 to 10, with noise. */
const truth = (x: number) => 20 + 14 * Math.sin(x / 2.2);
function normal(rng: () => number) { return Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng()); }
function measured(places: number[], seed: number): Point[] {
  const rng = seeded(seed);
  return places.map((x) => [x, truth(x) + 4 * normal(rng)]);
}
const spread = (count: number, from: number, to: number) => Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
export const practice = { few: measured(spread(10, 0, 10), 21), many: measured(spread(40, 0, 10), 22) };
export const hidden = measured(spread(12, 0.4, 9.6), 23);

/** The least-squares curve of a degree, on brightness squeezed into −1 to 1. */
export function fitCurve(points: readonly Point[], degree: number): (x: number) => number {
  const squeeze = (x: number) => x / 5 - 1;
  const row = (x: number) => { const t = [1, squeeze(x)]; while (t.length <= degree) t.push(2 * squeeze(x) * t.at(-1)! - t.at(-2)!); return t.slice(0, degree + 1); };
  const rows = points.map(([x]) => row(x));
  const table = Array.from({ length: degree + 1 }, (_, i) => [...Array.from({ length: degree + 1 }, (_, j) => rows.reduce((s, r) => s + r[i]! * r[j]!, 0)), rows.reduce((s, r, k) => s + r[i]! * points[k]![1], 0)]);
  const n = degree + 1;
  for (let i = 0; i < n; i++) {
    let top = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(table[r]![i]!) > Math.abs(table[top]![i]!)) top = r;
    [table[i], table[top]] = [table[top]!, table[i]!];
    for (let r = 0; r < n; r++) if (r !== i) { const k = table[r]![i]! / table[i]![i]!; for (let c = i; c <= n; c++) table[r]![c]! -= k * table[i]![c]!; }
  }
  const w = table.map((r, i) => r[n]! / r[i]!);
  return (x) => row(x).reduce((s, v, i) => s + v * w[i]!, 0);
}
export const curveError = (f: (x: number) => number, points: readonly Point[]) => meanSquare(points.map(([x, y]) => f(x) - y));

/** G4 */
export const squash = (z: number) => 1 / (1 + Math.exp(-z));
/** Contrast on the right minus contrast on the left, and whether the mouse went right. */
export const choices: Point[] = [[-3, 0], [-2.5, 0], [-2, 0], [-1.5, 0], [-1, 0], [-1, 1], [-0.5, 0], [0, 1], [0, 0], [0.5, 1], [0.5, 1], [1, 1], [1.5, 1], [1.5, 0], [2, 1], [2.5, 1], [3, 1]];
