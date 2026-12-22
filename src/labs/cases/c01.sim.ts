import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";

export const mean = (v: readonly number[]) => v.reduce((s, x) => s + x, 0) / v.length;
export const median = (v: readonly number[]) => { const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
export const spread = (v: readonly number[]) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
/** Share of values below a mark, in percent. */
export const below = (v: readonly number[], mark: number) => (100 * v.filter((x) => x < mark).length) / v.length;

/** Spikes a minute of 734 made-up neurons: most are quiet, and a few are very loud. */
const rng = seeded(5);
export const loudness = Array.from({ length: 734 }, () => Math.min(1990, Math.round(100 * Math.exp(0.95 * normal(rng)))));
const cut = [...loudness].sort((a, b) => b - a)[29]!;
export const withoutLoudest = loudness.filter((v) => v < cut);
export const bins = (v: readonly number[], width: number, count: number) => { const out = Array.from({ length: count }, () => 0); for (const x of v) { const i = Math.floor(x / width); if (i < count) out[i]! += 1; } return out; };

/** Ten waits that always add up to one second. At 0 they are equal, at 1 they are ruled by chance. */
export function tenWaits(irregular: number, seed = 4) {
  const r = seeded(seed);
  const raw = Array.from({ length: 10 }, () => (1 - irregular) + irregular * -Math.log(1 - r()));
  const sum = raw.reduce((s, x) => s + x, 0);
  return raw.map((x) => (1000 * x) / sum);
}
export const irregularity = (waits: readonly number[]) => (waits.length > 1 ? spread(waits) / mean(waits) : 0);
export const timesOf = (waits: readonly number[]) => { let t = 0; return waits.map((w) => (t += w)); };

/** A bucket that fills, leaks and tips over at 1. One step is a millisecond, for two seconds. */
export function bucket(inflow: number, leak: number, splash: number, seed = 8) {
  const r = seeded(seed);
  let level = 0;
  const levels: number[] = [];
  const tips: number[] = [];
  for (let t = 0; t < 2000; t++) {
    level = Math.max(-0.5, level + (inflow - leak * level) / 1000 + splash * 0.02 * normal(r));
    if (level >= 1) { tips.push(t); level = 0; }
    levels.push(level);
  }
  return { levels, tips, waits: tips.slice(1).map((t, i) => t - tips[i]!) };
}

/** Four possible waits, and how many of the learner's cards lie on each. */
export const waitLengths = [50, 100, 150, 200];
export const shares = (cards: readonly number[]) => { const all = cards.reduce((s, x) => s + x, 0); return cards.map((c) => (all ? c / all : 0)); };
export const entropy = (p: readonly number[]) => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0) + 0;
export const averageWait = (p: readonly number[]) => p.reduce((s, x, i) => s + x * waitLengths[i]!, 0);
