import { seeded } from "../../engine/random";

export const TRIES = 5;
export const STEPS = 100;
/** Spike steps for five tries of one model neuron. Its steady push alone makes it fire, and noise shakes each step. */
export function raster(noise: number, seed: number): number[][] {
  const rng = seeded(seed * 1000 + 7);
  return Array.from({ length: TRIES }, () => {
    let v = -70;
    const spikes: number[] = [];
    for (let i = 0; i < STEPS; i++) {
      v += 0.1 * (-70 + 23 - v) + noise * (rng() * 2 - 1);
      if (v >= -50) {
        spikes.push(i);
        v = -70;
      }
    }
    return spikes;
  });
}
export const total = (rows: number[][]) => rows.reduce((sum, r) => sum + r.length, 0);
export const alike = (rows: number[][]) => rows.every((r) => r.join() === rows[0]!.join());

const LOST = { noise: 4, seed: 13 };
export const MYSTERY = raster(LOST.noise, LOST.seed);
export const requests = [
  { text: "Make all five tries look exactly the same.", ok: (noise: number) => alike(raster(noise, 1)), yes: "Yes. With no noise, the same input gives the same spikes every time.", ask: "What makes one try different from the next?" },
  { text: "Now add noise until no two tries match.", ok: (noise: number, seed: number) => new Set(raster(noise, seed).map(String)).size === TRIES, yes: "Yes. The push is the same, but chance moves each spike.", ask: "Can you still find two rows that match?" },
  { text: `A colleague used a noise of ${LOST.noise} and got the first spike of every try at steps ${MYSTERY.map((r) => r[0]).join(", ")}. Find their seed.`, ok: (noise: number, seed: number) => noise === LOST.noise && raster(noise, seed).map((r) => r[0]).join() === MYSTERY.map((r) => r[0]).join(), yes: "You rebuilt their exact result. That is what a seed is for.", ask: "Is the noise set to 4? Then try one seed after another. Which first spikes match?" },
];
