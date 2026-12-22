import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";
import { correlation } from "./c05.sim";
import { squash } from "./recording";

/** An eye cell that watches a flickering light. One step is 20 milliseconds. */
export const LAGS = 10;
const r = seeded(33);
export const light = Array.from({ length: 1500 }, () => (r() < 0.5 ? -1 : 1));
/** Weights for the last 200 milliseconds: a bump at the strongest moment, and an opposite one behind it. */
export const weights = (when: number, sign: number, back: number) => Array.from({ length: LAGS }, (_, k) => sign * (Math.exp(-(((k - when) / 1) ** 2) / 2) - back * Math.exp(-(((k - when - 3) / 1.4) ** 2) / 2)));
export const respond = (w: readonly number[]) => light.map((_, t) => w.reduce((s, v, k) => s + v * (light[t - k] ?? 0), 0));
const drive = respond(weights(3, 1, 0.5));
const r3 = seeded(34);
export const poisson = (rng: () => number, rate: number) => { let [k, p] = [0, rng()]; const end = Math.exp(-rate); while (p > end) { k++; p *= rng(); } return k; };
export const counts = drive.map((d) => poisson(r3, Math.exp(0.1 + 0.75 * d)));
export const match = (w: readonly number[]) => correlation(respond(w), counts);

/** Forty moments: how well the light suited the cell, and its spikes. The rule is a rate of exp(0.3 + 0.7 × match). */
const r4 = seeded(35);
export const moments = Array.from({ length: 40 }, (_, i) => { const x = -3 + (6 * i) / 39; return [x, poisson(r4, Math.exp(0.3 + 0.7 * x))] as const; });
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
export const surprise = (slope: number, start: number) => moments.reduce((s, [x, y]) => { const rate = Math.exp(start + slope * x); return s + y * Math.log(rate) - rate - Math.log(factorial(y)); }, 0);

/** Three neurons and forty trials. A likes right, B likes left, and C doesn't care. */
const r5 = seeded(36);
export const votes = Array.from({ length: 40 }, (_, i) => { const right = i % 2; const s = right ? 1 : -1; return { right, x: [0.8 * s + normal(r5), -0.8 * s + normal(r5), normal(r5)] }; });
export const chance = (w: readonly number[], x: readonly number[]) => squash(w.reduce((s, v, i) => s + v * x[i]!, 0));
export const correct = (w: readonly number[]) => mean(votes.map((v) => Number(chance(w, v.x) > 0.5 === (v.right === 1))));
/** How surprised the vote is on average, in bits. Low is good. */
export const loss = (w: readonly number[]) => mean(votes.map((v) => -Math.log2(Math.max(1e-9, v.right ? chance(w, v.x) : 1 - chance(w, v.x)))));
