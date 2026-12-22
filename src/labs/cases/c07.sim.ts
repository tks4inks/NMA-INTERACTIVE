import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { mean } from "./c01.sim";

/** A wheel that turns `speed` times a second, filmed with `frames` pictures a second. Returns the turns a second that you seem to see. */
export const seems = (speed: number, frames: number) => { const s = speed - frames * Math.round(speed / frames); return Math.abs(s) < 1e-9 ? 0 : s; };

/** Two mystery chords: how strong each note is. The second one is noisy. */
export const notes = [3, 7, 12];
export const chords = [[1.5, 0, 0.5], [0.5, 1, 0.8]] as const;
const r = seeded(9);
const hiss = Array.from({ length: 201 }, () => 0.5 * normal(r));
export const mix = (strengths: readonly number[], t: number) => strengths.reduce((s, a, i) => s + a * Math.sin(2 * Math.PI * notes[i]! * t), 0);
export const chord = (which: number): [number, number][] => Array.from({ length: 201 }, (_, i) => [i / 200, mix(chords[which]!, i / 200) + (which ? hiss[i]! : 0)]);
export const chordError = (which: number, strengths: readonly number[]) => Math.sqrt(mean(chord(which).map(([t, v]) => (v - mix(strengths, t)) ** 2)));
/** How strongly a trace holds each whole-number pitch, from 1 to `top` waves in its second. */
export const strengthsOf = (trace: [number, number][], top = 15) => Array.from({ length: top }, (_, k) => { const x = trace.slice(0, 200); const turn = (f: (a: number) => number) => (2 / 200) * x.reduce((s, [t, v]) => s + v * f(2 * Math.PI * (k + 1) * t), 0); return Math.hypot(turn(Math.sin), turn(Math.cos)); });

/** A recording of one second: a slow wave, noise, and three fast spikes. One step is 2 milliseconds. */
const slow = (t: number) => 20 * Math.sin(2 * Math.PI * 3 * t);
export const spikeTimes = [0.21, 0.52, 0.83];
const r2 = seeded(14);
export const recording = Array.from({ length: 501 }, (_, i) => { const t = i / 500; return slow(t) + 6 * normal(r2) + spikeTimes.reduce((s, at) => s + 45 * Math.exp(-(((t - at) / 0.003) ** 2)), 0); });
export const wave = Array.from({ length: 501 }, (_, i) => slow(i / 500));
/** The mean of a window that slides along. `width` is in milliseconds. */
export function smooth(x: readonly number[], width: number) {
  const k = Math.round(width / 4);
  return x.map((_, i) => mean(x.slice(Math.max(0, i - k), i + k + 1)));
}
export const waveError = (width: number) => { const s = smooth(recording, width); return Math.sqrt(mean(s.map((v, i) => (v - wave[i]!) ** 2).slice(50, 450))); };
export const height = (width: number) => { const s = smooth(wave, width).slice(50, 450); return (Math.max(...s) - Math.min(...s)) / 2; };

/** Two seconds of a rhythm: 8 waves a second, and after one second 18 and 26 together. 200 samples a second. */
const rhythm = Array.from({ length: 401 }, (_, i) => { const t = i / 200; return t < 1 ? Math.sin(2 * Math.PI * 8 * t) : Math.sin(2 * Math.PI * 18 * t) + Math.sin(2 * Math.PI * 26 * t); });
export const pitches = Array.from({ length: 28 }, (_, i) => 4 + i);
/** Power at each time and pitch, seen through a window of `width` milliseconds. Each value is from 0 to 1. */
export function spectrogram(width: number) {
  const half = Math.round(width / 10);
  const grid = Array.from({ length: 40 }, (_, c) => pitches.map((f) => {
    const mid = c * 10 + 5;
    let [a, b, sum] = [0, 0, 0];
    for (let i = -half; i <= half; i++) {
      const w = 0.5 + 0.5 * Math.cos((Math.PI * i) / (half + 1));
      const v = rhythm[mid + i] ?? 0;
      a += w * v * Math.cos((2 * Math.PI * f * i) / 200);
      b += w * v * Math.sin((2 * Math.PI * f * i) / 200);
      sum += w;
    }
    return Math.min(1, (2 * Math.hypot(a, b)) / sum);
  }));
  return grid;
}
/** Two pitches count as told apart when the power dips between them. */
export const apart = (width: number) => { const g = spectrogram(width)[30]!; const at = (f: number) => g[f - 4]!; return at(22) < 0.6 * Math.min(at(18), at(26)); };
