import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";

/** A picture of a house, 16 squares wide. `moved` shifts it three squares to the right. */
export const SIZE = 16;
export const house = (moved: boolean) => Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x0) => {
  const x = x0 - (moved ? 3 : 0);
  if (y >= 2 && y < 6) return Math.abs(x - 6) <= y - 2 ? 0.9 : 0;
  if (y >= 6 && y < 14 && x >= 3 && x <= 9) return y >= 10 && x >= 5 && x <= 6 ? 0 : 0.9;
  return 0;
}));
export const stencils = [
  { name: "Upright edges", w: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
  { name: "Flat edges", w: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
  { name: "Blur", w: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map((row) => row.map((v) => v / 9)) },
];
/** Nine products added up, with the stencil's middle at (x, y). Its answer is never below 0. */
export const press = (picture: number[][], stencil: number, x: number, y: number) => Math.max(0, stencils[stencil]!.w.reduce((s, row, j) => s + row.reduce((t, w, i) => t + w * picture[y + j - 1]![x + i - 1]!, 0), 0));
export const sweep = (picture: number[][], stencil: number) => Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) => (x && y && x < SIZE - 1 && y < SIZE - 1 ? press(picture, stencil, x, y) : 0)));

/** Stripes tilted by `angle` degrees, 14 squares wide. 0 is upright, and 90 lies flat. */
const S = 14;
export const stripes = (angle: number, shift = 0) => Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => { const a = (angle * Math.PI) / 180; return 0.5 + 0.5 * Math.cos(1.15 * ((x - 6.5) * Math.cos(a) + (y - 6.5) * Math.sin(a)) + shift); }));
/** A unit with a stripy stencil that likes one angle, or with a round one that likes none. It searches all places, so only its best match counts. */
export function unit(likes: number | null, angle: number) {
  const best = Math.max(...Array.from({ length: 8 }, (_, k) => {
    const p = stripes(angle, (k * Math.PI) / 4);
    let sum = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const [u, v] = [x - 6.5, y - 6.5];
      const d = u * u + v * v;
      const w = likes === null ? Math.exp(-d / 4) - 0.25 * Math.exp(-d / 16) : Math.exp(-d / 14) * Math.cos(1.15 * (u * Math.cos((likes * Math.PI) / 180) + v * Math.sin((likes * Math.PI) / 180)));
      sum += w * (p[y]![x]! - 0.5);
    }
    return sum;
  }));
  return Math.max(0, best);
}
export const angles = Array.from({ length: 18 }, (_, i) => -90 + 10 * i);
const apart = (a: number, b: number) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); };
const q = seeded(71);
const cell = (likes: number, width: number, high: number, floor: number) => angles.map((a) => Math.max(0, floor + high * Math.exp(-((apart(a, likes) / width) ** 2)) + 0.05 * normal(q)));
const scaled = (v: number[]) => { const top = Math.max(...v); return v.map((x) => x / top); };
/** Tuning curves of two units and two made-up neurons, each with 1 at its peak. */
export const voices = [
  { name: "Unit 1", curve: scaled(angles.map((a) => unit(-40, a))) },
  { name: "Unit 2", curve: scaled(angles.map((a) => unit(null, a))) },
  { name: "Neuron 1", curve: scaled(cell(30, 28, 0.8, 0.1)) },
  { name: "Neuron 2", curve: scaled(cell(-70, 22, 0.75, 0.2)) },
];

/** Thirteen pictures of stripes from −60 to 60 degrees, and how five systems answer each of them. */
export const shown = Array.from({ length: 13 }, (_, i) => -60 + 10 * i);
const n = seeded(72);
const tuned = (count: number, width: number, noise: number) => shown.map((a) => Array.from({ length: count }, (_, i) => Math.exp(-((apart(a, -90 + (180 * i) / count) / width) ** 2)) + noise * normal(n)));
const camp = (angle: number, i: number) => (i % 2 ? 1 : -1) * Math.tanh(angle / 6) * (0.7 + 0.05 * i) + 0.15 * Math.sin(angle / 30 + i);
export const systems = [
  { name: "Raw picture", rows: shown.map((a) => stripes(a).flat()) },
  { name: "First layer", rows: tuned(24, 24, 0.12) },
  { name: "Last layer", rows: shown.map((a) => Array.from({ length: 10 }, (_, i) => camp(a, i) + 0.12 * normal(n))) },
];
export const mouse = tuned(60, 32, 0.25);
export function alike(a: readonly number[], b: readonly number[]) {
  const [ma, mb] = [mean(a), mean(b)];
  const sum = (f: (i: number) => number) => a.reduce((s, _, i) => s + f(i), 0);
  return sum((i) => (a[i]! - ma) * (b[i]! - mb)) / Math.sqrt(sum((i) => (a[i]! - ma) ** 2) * sum((i) => (b[i]! - mb) ** 2));
}
/** How different any two pictures look to a system: 1 minus the correlation of its answers. */
export const grid = (rows: readonly (readonly number[])[]) => rows.map((a) => rows.map((b) => 1 - alike(a, b)));
const mixed = [7, 2, 11, 0, 5, 12, 3, 9, 1, 8, 4, 10, 6];
export const shuffled = (rows: readonly (readonly number[])[]) => mixed.map((i) => rows[i]!);
/** Compares two grids. Only the squares above the diagonal count, so that no pair counts twice. */
export const compare = (a: number[][], b: number[][]) => { const upper = (g: number[][]) => g.flatMap((row, i) => row.slice(i + 1)); return alike(upper(a), upper(b)); };
