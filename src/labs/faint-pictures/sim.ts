import { seeded } from "../../engine/random";

export const STRENGTHS = [0, 2, 4, 6, 8, 10];
export const TRIES = 20;

/** How likely a picture is to be seen. A few yes answers come from guessing, and a few chances are missed. */
export const seenAt = (contrast: number, middle = 5) => 0.03 + 0.94 / (1 + Math.exp(-(contrast - middle) / 0.9));

/** Twenty tries at one strength. The seed is fixed, so the lab always tells the same true story. */
export function showIt(contrast: number): boolean[] {
  const rng = seeded(contrast + 3);
  return Array.from({ length: TRIES }, () => rng() < seenAt(contrast));
}
