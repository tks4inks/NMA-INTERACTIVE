import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";
import { alike } from "./c11.sim";

/** Six neurons with hidden wires, from → to. */
export const wires = [[0, 2], [1, 2], [1, 4], [2, 3], [4, 5], [2, 5]] as const;
/** Pokes one neuron on half of the trials, and returns how much each neuron's activity changes a moment later. */
export function poke(which: number, trials: number) {
  const r = seeded(150 + which);
  const runs = Array.from({ length: trials }, (_, k) => ({ on: k % 2, seen: Array.from({ length: 6 }, (_, j) => (wires.some(([a, b]) => a === which && b === j) ? k % 2 : 0) + 1 + 0.8 * normal(r)) }));
  return Array.from({ length: 6 }, (_, j) => mean(runs.filter((x) => x.on).map((x) => x.seen[j]!)) - mean(runs.filter((x) => !x.on).map((x) => x.seen[j]!)));
}

/** A network in which a few slow cells drive many others. Returns its wiring and its activity over time. */
export function network(size: number, steps: number, seed = 158) {
  const r = seeded(seed);
  const slow = Math.max(1, Math.round(size / 6));
  const A = Array.from({ length: size }, (_, to) => Array.from({ length: size }, (_, from) => (from !== to && (from < slow ? to >= slow && r() < 0.6 : to >= slow && r() < 0.8 / size) ? 1 : 0)));
  let x = Array.from({ length: size }, () => normal(r));
  const past: number[][] = [];
  for (let t = 0; t < steps; t++) { past.push(x); const now = x; x = A.map((row, i) => (i < slow ? 0.9 * now[i]! + 0.45 * normal(r) : 0.6 * row.reduce<number>((s, a, j) => s + (a ? now[j]! : 0), 0) + 0.8 * normal(r))); }
  return { A, past, slow };
}
/** The map of who follows whom: the correlation of each cell now with each cell a moment later. */
export function correlationMap(past: number[][], seen: number) {
  const column = Array.from({ length: seen }, (_, j) => past.map((x) => x[j]!));
  return column.map((later) => column.map((now) => alike(now.slice(0, -1), later.slice(1))));
}
/** Solves a set of linear equations with several right-hand sides. */
function solve(M: number[][], B: number[][]) {
  const n = M.length;
  const a = M.map((row, i) => [...row, ...B[i]!]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(a[i]![c]!) > Math.abs(a[p]![c]!)) p = i;
    [a[c], a[p]] = [a[p]!, a[c]!];
    for (let i = 0; i < n; i++) if (i !== c) { const f = a[i]![c]! / a[c]![c]!; if (f) for (let j = c; j < a[c]!.length; j++) a[i]![j]! -= f * a[c]![j]!; }
  }
  return a.map((row, i) => row.slice(n).map((v) => v / row[i]!));
}
/** The map from a regression: what each cell adds, with all other seen cells held still. */
export function regressionMap(past: number[][], seen: number, from = 0) {
  const now = past.slice(0, -1).map((x) => x.slice(from, from + seen));
  const later = past.slice(1).map((x) => x.slice(from, from + seen));
  const cross = (P: number[][], Q: number[][]) => Array.from({ length: seen }, (_, i) => Array.from({ length: seen }, (_, j) => P.reduce((s, row, t) => s + row[i]! * Q[t]![j]!, 0)));
  const B = solve(cross(now, now).map((row, i) => row.map((v, j) => v + (i === j ? 1e-6 : 0))), cross(now, later));
  return Array.from({ length: seen }, (_, to) => Array.from({ length: seen }, (_, k) => B[k]![to]!));
}
/** How well a map fits the true wiring. The diagonal is left out. */
export const fits = (map: number[][], A: number[][]) => { const off = (m: number[][]) => m.flatMap((row, i) => row.filter((_, j) => i !== j)); return alike(off(map), off(A)); };

/** A lamp nudges cell A. A hidden cell drives both A and B. A really changes B by 0.3 for each step. */
export const TRUE = 0.3;
export function nudged(lamp: number, leak: number, trials: number, seed = 152) {
  const r = seeded(seed);
  return Array.from({ length: trials }, () => { const [z, hidden] = [r() < 0.5 ? 0 : 1, normal(r)]; const a = lamp * z + 0.8 * hidden + 0.5 * normal(r); return { z, a, b: TRUE * a + 0.8 * hidden + leak * z + 0.5 * normal(r) }; });
}
type Trial = { z: number; a: number; b: number };
export const plainSlope = (d: Trial[]) => { const [ma, mb] = [mean(d.map((x) => x.a)), mean(d.map((x) => x.b))]; return mean(d.map((x) => (x.a - ma) * (x.b - mb))) / mean(d.map((x) => (x.a - ma) ** 2)); };
/** How much B changes with the lamp, divided by how much A changes with it. */
export const byLamp = (d: Trial[]) => { const gap = (k: "a" | "b") => mean(d.filter((x) => x.z).map((x) => x[k])) - mean(d.filter((x) => !x.z).map((x) => x[k])); return gap("b") / gap("a"); };
/** How many arrows a map draws that aren't in the wiring. Real wires have a strength of 0.6. */
export const falseLinks = (map: number[][], A: number[][], limit = 0.2) => map.reduce((n, row, i) => n + row.filter((v, j) => i !== j && !A[i]![j] && Math.abs(v) > limit).length, 0);
