import { seeded, shuffle } from "../../engine/random";
import { normal } from "../../report/sims";
import { fitCurve } from "../g/sim";

export type Point = readonly [number, number];
export const mean = (v: readonly number[]) => v.reduce((s, x) => s + x, 0) / v.length;

/** Spikes at nine brightness levels. The rule behind them is 2 + 2 × brightness. */
const first = seeded(31);
export const spikes: Point[] = Array.from({ length: 9 }, (_, i) => [i + 1, Math.round(10 * (2 + 2 * (i + 1) + 2 * normal(first))) / 10]);
export const wild: Point[] = spikes.map(([x, y], i) => [x, i === 8 ? 2 : y]);
export const misses = (data: readonly Point[], slope: number, start: number) => data.map(([x, y]) => y - (start + slope * x));
export const squared = (data: readonly Point[], slope: number, start: number) => mean(misses(data, slope, start).map((m) => m * m));
export function bestLine(data: readonly Point[]) {
  const [mx, my] = [mean(data.map((p) => p[0])), mean(data.map((p) => p[1]))];
  const slope = data.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / data.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  return { slope, start: my - slope * mx };
}
/** The logarithm of how likely the data is, if misses follow a bell curve of this width. */
export const logLikelihood = (data: readonly Point[], slope: number, start: number, width: number) =>
  misses(data, slope, start).reduce((s, m) => s - 0.5 * Math.log(2 * Math.PI * width ** 2) - m ** 2 / (2 * width ** 2), 0);

/** The data drawn again with replacement, a thousand times. */
function sampleLine(count: number, seed: number): Point[] {
  const r = seeded(seed);
  return Array.from({ length: count }, () => { const x = 10 * r(); return [x, 1.2 * x + 1 + 2.5 * normal(r)] as const; });
}
export const small = sampleLine(15, 6);
export const large = sampleLine(90, 9);
export function redraw(data: readonly Point[], seed: number): Point[] {
  const r = seeded(seed);
  return data.map(() => data[Math.floor(r() * data.length)]!);
}
export const redrawnSlopes = (data: readonly Point[]) => Array.from({ length: 1000 }, (_, i) => bestLine(redraw(data, 500 + i)).slope);
export const middle95 = (v: readonly number[]) => { const s = [...v].sort((a, b) => a - b); return [s[25]!, s[974]!] as const; };

/** Ten recordings of one cell. The rule behind them bends. */
export const truth = (x: number) => 20 + 14 * Math.sin(x / 2.2);
const record = (seed: number, count = 14): Point[] => { const r = seeded(seed); return Array.from({ length: count }, (_, i) => { const x = (10 * i) / (count - 1); return [x, truth(x) + 5 * normal(r)] as const; }); };
export const recordings = Array.from({ length: 10 }, (_, i) => record(100 + i));
const places = Array.from({ length: 41 }, (_, i) => i / 4);
export function tradeOff(order: number) {
  const curves = recordings.map((r) => fitCurve(r, order));
  const average = (x: number) => mean(curves.map((c) => c(x)));
  return { curves, average, off: mean(places.map((x) => (average(x) - truth(x)) ** 2)), wobble: mean(places.map((x) => mean(curves.map((c) => (c(x) - average(x)) ** 2)))) };
}

/** One small recording of 25 points, in a shuffled order. Its five slices take turns being hidden. */
export const single = shuffle(seeded(3), record(207, 25));
export const sliceOf = (slice: number) => ({ hidden: single.filter((_, i) => i % 5 === slice - 1), seen: single.filter((_, i) => i % 5 !== slice - 1) });
export function sliceError(order: number, slice: number) {
  const { hidden, seen } = sliceOf(slice);
  const f = fitCurve(seen, order);
  return mean(hidden.map(([x, y]) => (f(x) - y) ** 2));
}
export const allSlices = (order: number) => mean([1, 2, 3, 4, 5].map((s) => sliceError(order, s)));
