import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "../cases/c01.sim";
import { commoner, fitVote, hidden, squash, total, training, type Trials } from "../cases/recording";

export { commoner, hidden, training };
export const decoders = ["Straight vote", "Components, then vote", "Small network"] as const;
/** Gives the chance of a right turn for one trial. */
export type Decoder = (x: readonly number[]) => number;

const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
/** The strongest directions in the activity, found one after the other by power iteration on the trials. */
function components(x: number[][], count: number) {
  const n = x[0]!.length;
  const r = seeded(9);
  const found: number[][] = [];
  for (let k = 0; k < count; k++) {
    let d = Array.from({ length: n }, () => normal(r));
    for (let step = 0; step < 60; step++) {
      const next = Array.from({ length: n }, () => 0);
      for (const row of x) { const s = dot(row, d); for (let j = 0; j < n; j++) next[j]! += s * row[j]!; }
      for (const f of found) { const s = dot(next, f); for (let j = 0; j < n; j++) next[j]! -= s * f[j]!; }
      const long = Math.sqrt(dot(next, next));
      d = next.map((v) => v / long);
    }
    found.push(d);
  }
  return found;
}
/** A network with four hidden units, trained with backpropagation and a small price on large weights. */
function network(d: Trials, neurons: number): Decoder {
  const r = seeded(11);
  const H = 4;
  const [T, rate, price] = [d.y.length, 0.3, 0.01];
  const W = Array.from({ length: H }, () => Array.from({ length: neurons }, () => 0.1 * normal(r)));
  const b = Array.from({ length: H }, () => 0);
  const v = Array.from({ length: H }, () => 0.5 * normal(r));
  let c = 0;
  const inside = (x: readonly number[]) => W.map((w, h) => { let s = b[h]!; for (let j = 0; j < neurons; j++) s += w[j]! * x[j]!; return Math.tanh(s); });
  for (let step = 0; step < 150; step++) {
    const [dW, db, dv] = [W.map((w) => w.map(() => 0)), b.map(() => 0), v.map(() => 0)];
    let dc = 0;
    d.x.forEach((x, i) => {
      const h = inside(x);
      const miss = (squash(dot(h, v) + c) - d.y[i]!) / T;
      dc += miss;
      for (let k = 0; k < H; k++) {
        dv[k]! += miss * h[k]!;
        const back = miss * v[k]! * (1 - h[k]! ** 2);
        db[k]! += back;
        for (let j = 0; j < neurons; j++) dW[k]![j]! += back * x[j]!;
      }
    });
    c -= rate * dc;
    for (let k = 0; k < H; k++) { v[k]! -= rate * (dv[k]! + price * v[k]!); b[k]! -= rate * db[k]!; for (let j = 0; j < neurons; j++) W[k]![j]! -= rate * (dW[k]![j]! + price * W[k]![j]!); }
  }
  return (x) => squash(dot(inside(x), v) + c);
}
/** Trains one of the three decoders on the given trials, with the first `neurons` cells in them. */
export function train(kind: number, d: Trials, neurons: number): Decoder {
  if (kind === 2) return network(d, neurons);
  if (kind === 0) { const v = fitVote(d, neurons, { square: 0.02, rate: 0.2, steps: 200 }); return (x) => squash(total(v, x)); }
  const parts = components(d.x.map((x) => x.slice(0, neurons)), Math.min(5, neurons));
  const seen = (x: readonly number[]) => parts.map((p) => p.reduce((s, w, j) => s + w * x[j]!, 0));
  const v = fitVote({ ...d, x: d.x.map(seen) }, parts.length, { rate: 0.2 });
  return (x) => squash(total(v, seen(x)));
}
export const right = (f: Decoder, d: Trials) => d.x.map((x, i) => Number(f(x) > 0.5 === (d.y[i] === 1)));
export const score = (f: Decoder, d: Trials) => mean(right(f, d));
/** How far luck could move a score from this many trials: 95 times out of 100, it stays within this distance. */
export const luck = (s: number, trials: number) => 1.96 * Math.sqrt((s * (1 - s)) / trials);

/** Trains on choices that were dealt out again at random, and tests on the real ones. */
export function shuffled(kind: number, neurons: number, rounds: number) {
  const r = seeded(77);
  return Array.from({ length: rounds }, () => {
    const y = [...training.y];
    for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j]!, y[i]!]; }
    return score(train(kind, { ...training, y }, neurons), hidden);
  });
}
/** How much a neuron differs between left and right training trials. */
export const gapOf = (j: number, d = training) => mean(d.x.filter((_, i) => d.y[i]).map((x) => x[j]!)) - mean(d.x.filter((_, i) => !d.y[i]).map((x) => x[j]!));
/** Takes away the neurons that differ most between left and right, and trains again on the rest. */
export function without(kind: number, neurons: number, drop: number) {
  const order = Array.from({ length: neurons }, (_, j) => j).sort((a, b) => Math.abs(gapOf(b)) - Math.abs(gapOf(a)));
  const keep = order.slice(drop);
  const only = (d: Trials) => ({ ...d, x: d.x.map((x) => keep.map((j) => x[j]!)) });
  return score(train(kind, only(training), keep.length), only(hidden));
}
