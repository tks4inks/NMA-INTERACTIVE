import { seeded, type Rng } from "../../engine/random";

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: readonly number[]) => sum(xs) / xs.length;
export function median(xs: readonly number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}
export const variance = (xs: readonly number[]) => mean(xs.map((x) => (x - mean(xs)) ** 2));
export const deviation = (xs: readonly number[]) => Math.sqrt(variance(xs));

/** D1: four ordinary waits, and a last one the learner chooses. */
export const waitsWith = (last: number) => [4, 5, 6, 7, last];

/** D2: how many of `n` even draws land in each of ten equal boxes. */
export function evenDraws(n: number, seed: number): number[] {
  const rng = seeded(seed * 7919);
  const boxes = Array<number>(10).fill(0);
  for (let i = 0; i < n; i++) boxes[Math.floor(rng() * 10)]! += 1;
  return boxes;
}

/** D3: walkers that step one left or one right, on the toss of a coin. */
export const WALKERS = 2000;
const LONGEST = 100;
const paths = (() => {
  const rng = seeded(5);
  return Array.from({ length: WALKERS }, () => {
    const path = [0];
    for (let i = 0; i < LONGEST; i++) path.push(path.at(-1)! + (rng() < 0.5 ? -1 : 1));
    return path;
  });
})();
export const somePaths = (steps: number) => paths.slice(0, 6).map((p) => p.slice(0, steps + 1));
export const averagePlace = (steps: number) => mean(paths.map((p) => p[steps]!));
/** Typical distance from the start: the standard deviation of where the walkers are. */
export const typicalDistance = (steps: number) => deviation(paths.map((p) => p[steps]!));

/** D4: two kinds of count. */
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));
export const binomial = (k: number, n: number, p: number) => (k > n ? 0 : (factorial(n) / (factorial(k) * factorial(n - k))) * p ** k * (1 - p) ** (n - k));
export const poisson = (k: number, average: number) => (average ** k * Math.exp(-average)) / factorial(k);
function tally(times: number, most: number, draw: (rng: Rng) => number) {
  const rng = seeded(31);
  const counts = Array<number>(most + 1).fill(0);
  for (let i = 0; i < times; i++) counts[Math.min(most, draw(rng))]! += 1;
  return counts.map((c) => c / times);
}
export const TURNS = 10;
/** Shares of 1000 sessions in which a mouse turned left 0 to 10 times out of 10. */
export const turnData = tally(1000, 14, (rng) => Array.from({ length: TURNS }).filter(() => rng() < 0.7).length);
/** Shares of 1000 seconds in which a neuron fired 0, 1, 2… spikes. */
export const spikeData = tally(1000, 14, (rng) => {
  let k = 0;
  for (let left = rng(); left > Math.exp(-3); left *= rng()) k += 1;
  return k;
});

/** D5: the normal distribution. */
export const density = (x: number, centre: number, sd: number) => Math.exp(-((x - centre) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
/** The chance of landing between two places, added up in thin strips. */
export function chanceBetween(from: number, to: number, centre: number, sd: number) {
  const strips = 400;
  const wide = (to - from) / strips;
  let total = 0;
  for (let i = 0; i < strips; i++) total += density(from + (i + 0.5) * wide, centre, sd) * wide;
  return total;
}

/** D6: 100 neurons, sorted by which stripes they answer to. NMA's made-up numbers. */
export const neurons = { both: 3, onlyVertical: 27, onlyHorizontal: 37, neither: 33 };
const groups = [
  { who: ["both", "onlyVertical", "onlyHorizontal", "neither"] },
  { who: ["both", "onlyVertical"] },
  { who: ["both", "onlyHorizontal"] },
] as const;
const counted = [["both", "onlyVertical"], ["both", "onlyHorizontal"], ["both"]] as const;
type Kind = keyof typeof neurons;
export const isAmong = (among: number, kind: Kind) => (groups[among]!.who as readonly Kind[]).includes(kind);
export const isCounted = (count: number, kind: Kind) => (counted[count] as readonly Kind[]).includes(kind);
const kinds = Object.keys(neurons) as Kind[];
export const groupSize = (among: number) => sum(kinds.filter((k) => isAmong(among, k)).map((k) => neurons[k]));
export const hits = (among: number, count: number) => sum(kinds.filter((k) => isAmong(among, k) && isCounted(count, k)).map((k) => neurons[k]));

/** D7: the chance of resting after each step, for a mouse that rests or runs. Chances are out of 100. */
export function resting(stayResting: number, stayRunning: number, startsResting: boolean, steps: number): number[] {
  const path = [startsResting ? 100 : 0];
  for (let i = 0; i < steps; i++) {
    const p = path.at(-1)!;
    path.push((p * stayResting + (100 - p) * (100 - stayRunning)) / 100);
  }
  return path;
}

/** D8: where eight people pointed when a sound came from an unknown direction, in degrees. */
export const pointed = [3, 5, 6, 7, 8, 9, 10, 12];
/** The log of the chance of seeing all the data, if this bell curve made it. */
export const logLikelihood = (centre: number, sd: number) => sum(pointed.map((x) => Math.log(density(x, centre, sd))));

/** D9: 1000 moments in a recording, and an alarm that is meant to go off at every spike. */
export function alarms(common: number, caught: number, falseAlarms: number) {
  const spikes = common * 10;
  const real = (spikes * caught) / 100;
  const fake = ((1000 - spikes) * falseAlarms) / 100;
  return { spikes, real, fake, believe: real + fake ? (100 * real) / (real + fake) : 0 };
}
