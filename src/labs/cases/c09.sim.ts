import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean, spread } from "./c01.sim";

type Row = readonly number[];
const dot = (a: Row, b: Row) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]! * b[i]!; return s; };

/** A flat cloud in three dimensions, made of two groups. */
const r = seeded(51);
export const cloud = Array.from({ length: 120 }, (_, i) => {
  const [u, v, w] = [4 * normal(r), (i % 2 ? 2 : -2) + 0.6 * normal(r), 0.5 * normal(r)];
  return { group: i % 2, at: [0.8 * u - 0.36 * v + 0.48 * w, 0.8 * v + 0.6 * w, 0.6 * u + 0.48 * v - 0.64 * w] as const };
});
/** The shadow of the cloud, after turning it round and tipping it forward. Angles are in degrees. */
export function shadow(round: number, tip: number) {
  const [a, b] = [(round * Math.PI) / 180, (tip * Math.PI) / 180];
  return cloud.map(({ group, at: [x, y, z] }) => {
    const depth = -x * Math.sin(a) + z * Math.cos(a);
    return { group, at: [x * Math.cos(a) + z * Math.sin(a), y * Math.cos(b) - depth * Math.sin(b)] as const };
  });
}
const all = [0, 1, 2].reduce((s, k) => s + spread(cloud.map((c) => c.at[k]!)) ** 2, 0);
/** The share of the cloud's variance that the shadow keeps, in percent. */
export const kept = (round: number, tip: number) => { const s = shadow(round, tip); return (100 * (spread(s.map((p) => p.at[0])) ** 2 + spread(s.map((p) => p.at[1])) ** 2)) / all; };

/** Two neurons that rise and fall together. In the second set, the two groups differ across the long side. */
const flat = (seed: number, split: number) => { const q = seeded(seed); return Array.from({ length: 80 }, (_, i) => { const [u, v] = [3 * normal(q), 0.8 * normal(q) + (i % 2 ? split : -split)]; const a = (35 * Math.PI) / 180; return { group: i % 2, at: [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)] as const }; }); };
export const pairs = [flat(52, 0), flat(53, 1.5)];
export const along = (which: number, angle: number) => { const a = (angle * Math.PI) / 180; return pairs[which]!.map((p) => ({ group: p.group, v: p.at[0] * Math.cos(a) + p.at[1] * Math.sin(a) })); };
export const varianceAlong = (which: number, angle: number) => (100 * spread(along(which, angle).map((p) => p.v)) ** 2) / (spread(pairs[which]!.map((p) => p.at[0])) ** 2 + spread(pairs[which]!.map((p) => p.at[1])) ** 2);
/** How far apart the two groups lie along an axis, counted in spreads. */
export const groupsApart = (which: number, angle: number) => { const v = along(which, angle); const [a, b] = [0, 1].map((g) => v.filter((p) => p.group === g).map((p) => p.v)); return Math.abs(mean(a!) - mean(b!)) / ((spread(a!) + spread(b!)) / 2); };

/** Directions of greatest spread, one after the other. Each is found by letting an arrow turn towards it. */
export function directions(rows: Row[], count: number) {
  const size = rows[0]!.length;
  const middle = Array.from({ length: size }, (_, j) => mean(rows.map((x) => x[j]!)));
  const left = rows.map((x) => x.map((v, j) => v - middle[j]!));
  const total = left.reduce((s, x) => s + dot(x, x), 0);
  const parts: number[][] = [];
  const share: number[] = [];
  const q = seeded(3);
  for (let k = 0; k < count; k++) {
    let arrow = Array.from({ length: size }, () => normal(q));
    for (let step = 0; step < 40; step++) {
      const next = Array.from({ length: size }, () => 0);
      for (const x of left) { const s = dot(x, arrow); for (let j = 0; j < size; j++) next[j]! += s * x[j]!; }
      const long = Math.sqrt(dot(next, next)) || 1;
      arrow = next.map((v) => v / long);
    }
    let held = 0;
    for (const x of left) { const s = dot(x, arrow); held += s * s; for (let j = 0; j < size; j++) x[j]! -= s * arrow[j]!; }
    parts.push(arrow);
    share.push(held / total);
  }
  return { middle, parts, share };
}

/** Made-up handwriting: each digit is a path that gets shifted, tilted and stretched, on 12 by 12 squares. */
export const SIDE = 12;
const strokes: [number, number][][] = [
  [[3, 1], [1, 4], [1, 7], [3, 10], [6, 10], [8, 7], [8, 4], [6, 1], [3, 1]],
  [[3, 3], [5, 1], [5, 10]],
  [[1, 3], [3, 1], [6, 1], [8, 3], [7, 5], [1, 10], [8, 10]],
  [[1, 1], [7, 1], [4, 4], [8, 7], [6, 10], [1, 9]],
  [[6, 10], [6, 1], [1, 7], [9, 7]],
  [[8, 1], [2, 1], [2, 5], [6, 4], [8, 7], [6, 10], [1, 9]],
  [[7, 1], [3, 4], [1, 7], [3, 10], [7, 9], [7, 6], [2, 6]],
  [[1, 1], [8, 1], [4, 10]],
];
export const names = ["0", "1", "2", "3", "4", "5", "6", "7"];
function draw(path: [number, number][], q: () => number) {
  const [tilt, wide, tall, dx, dy] = [0.25 * normal(q), 1 + 0.12 * normal(q), 1 + 0.1 * normal(q), 0.6 * normal(q), 0.5 * normal(q)];
  const p = path.map(([x, y]) => { const [a, b] = [x - 4.5, y - 5.5]; return [5.5 + dx + wide * a - tilt * b, 5.5 + dy + tall * b] as const; });
  return Array.from({ length: SIDE * SIDE }, (_, i) => {
    const [x, y] = [i % SIDE, Math.floor(i / SIDE)];
    let near = 9;
    for (let k = 1; k < p.length; k++) {
      const [[x1, y1], [x2, y2]] = [p[k - 1]!, p[k]!];
      const [ux, uy] = [x2 - x1, y2 - y1];
      const t = Math.max(0, Math.min(1, ((x - x1) * ux + (y - y1) * uy) / (ux * ux + uy * uy || 1)));
      near = Math.min(near, Math.hypot(x - x1 - t * ux, y - y1 - t * uy));
    }
    return Math.max(0, Math.min(1, 1.5 - near));
  });
}
export const digits = (() => { const q = seeded(54); return Array.from({ length: 320 }, (_, i) => draw(strokes[i % 8]!, q)); })();
export const PARTS = 60;
let found: ReturnType<typeof directions> | undefined;
/** Worked out once, when the lab first needs it. */
export const digitParts = () => (found ??= directions(digits, PARTS));
export function rebuild(which: number, count: number) {
  const { middle, parts } = digitParts();
  const x = digits[which]!.map((v, j) => v - middle[j]!);
  const out = [...middle];
  for (const part of parts.slice(0, count)) { const s = dot(x, part); part.forEach((v, j) => { out[j]! += s * v; }); }
  return out;
}
export const explained = (count: number) => 100 * digitParts().share.slice(0, count).reduce((s, v) => s + v, 0);

/** Points in ten dimensions for the maps: three groups, of which two are close, or one round cloud without any groups. */
export const farAway = [
  (() => { const q = seeded(55); return Array.from({ length: 90 }, (_, i) => ({ group: i % 3, x: Array.from({ length: 10 }, (_, j) => normal(q) + (i % 3 === 1 && j === 0 ? 8 : 0) + (i % 3 === 2 && j === 1 ? 40 : 0)) })); })(),
  (() => { const q = seeded(56); return Array.from({ length: 90 }, () => ({ group: 0, x: Array.from({ length: 10 }, () => normal(q)) })); })(),
];
/** t-SNE, kept small: it moves points on a flat map until near neighbours are near again. */
export function pretty(which: number, perplexity: number, steps = 400) {
  const data = farAway[which]!;
  const n = data.length;
  const far = data.map((a) => data.map((b) => a.x.reduce((s, v, i) => s + (v - b.x[i]!) ** 2, 0)));
  const near = far.map((row, i) => {
    let [low, high, beta] = [0, Infinity, 1];
    let p: number[] = [];
    for (let k = 0; k < 40; k++) {
      const least = Math.min(...row.filter((_, j) => j !== i));
      p = row.map((d, j) => (j === i ? 0 : Math.exp(-beta * (d - least))));
      const sum = p.reduce((s, v) => s + v, 0);
      p = p.map((v) => v / sum);
      const reach = Math.exp(-p.reduce((s, v) => s + (v > 1e-12 ? v * Math.log(v) : 0), 0));
      if (reach > perplexity) { low = beta; beta = high === Infinity ? beta * 2 : (beta + high) / 2; } else { high = beta; beta = (beta + low) / 2; }
    }
    return p;
  });
  const q = seeded(57);
  const at = data.map(() => [0.01 * normal(q), 0.01 * normal(q)] as [number, number]);
  const speed = data.map(() => [0, 0] as [number, number]);
  for (let step = 0; step < steps; step++) {
    const pull = step < 80 ? 4 : 1;
    let sum = 0;
    const close = at.map((a) => at.map((b) => { const v = 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2); sum += v; return v; }));
    sum -= n;
    const push = at.map((a, i) => { let [gx, gy] = [0, 0]; for (let j = 0; j < n; j++) if (j !== i) { const f = ((pull * (near[i]![j]! + near[j]![i]!)) / (2 * n) - close[i]![j]! / sum) * close[i]![j]!; gx += f * (a[0] - at[j]![0]); gy += f * (a[1] - at[j]![1]); } return [gx, gy] as const; });
    at.forEach((a, i) => { for (const k of [0, 1] as const) { speed[i]![k] = (step < 80 ? 0.5 : 0.8) * speed[i]![k] - 40 * push[i]![k]; a[k] += speed[i]![k]; } });
  }
  const top = Math.max(...at.flatMap((a) => a.map(Math.abs)));
  return at.map((a, i) => ({ group: data[i]!.group, at: [a[0] / top, a[1] / top] as const }));
}
/** The same points seen from the two directions of greatest spread. */
export function flatView(which: number) {
  const rows = farAway[which]!.map((d) => d.x);
  const { middle, parts } = directions(rows, 2);
  const at = rows.map((x) => parts.map((p) => dot(x.map((v, j) => v - middle[j]!), p)));
  const top = Math.max(...at.flat().map(Math.abs));
  return at.map((a, i) => ({ group: farAway[which]![i]!.group, at: [a[0]! / top, a[1]! / top] as const }));
}
/** Distance between the middles of two groups on a map, in spreads of a group. */
export const gapOn = (map: { group: number; at: readonly [number, number] }[], a: number, b: number) => {
  const mid = (g: number) => [0, 1].map((k) => mean(map.filter((p) => p.group === g).map((p) => p.at[k]!)));
  const [m, n] = [mid(a), mid(b)];
  return Math.hypot(m[0]! - n[0]!, m[1]! - n[1]!);
};

/** Thirty neurons during a choice, averaged over left and right trials. Two hidden signals drive them all. */
export const population = (() => {
  const q = seeded(58);
  const share = Array.from({ length: 30 }, () => [normal(q), normal(q)] as const);
  const steps = Array.from({ length: 41 }, (_, t) => t / 40);
  const hiddenSignals = (side: number, t: number) => [3 * Math.sin(Math.PI * t), side * 3 * Math.max(0, t - 0.25)] as const;
  const rows = [-1, 1].flatMap((side) => steps.map((t) => share.map(([a, b]) => { const [u, v] = hiddenSignals(side, t); return a * u + b * v + 0.35 * normal(q); })));
  const { middle, parts, share: held } = directions(rows, 2);
  const path = rows.map((x) => parts.map((p) => dot(x.map((v, j) => v - middle[j]!), p)) as [number, number]);
  return { left: path.slice(0, 41), right: path.slice(41), kept: 100 * (held[0]! + held[1]!) };
})();
