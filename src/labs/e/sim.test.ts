import { describe, expect, test } from "vitest";
import * as e from "./sim";

const slope = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

describe("Track E simulations match known results", () => {
  test("the slopes shown are the slopes of the curves", () => {
    for (const t of [1, 2.5, 4, 7]) expect(e.bumpSlope(t)).toBeCloseTo(slope(e.bump, t), 5);
    for (const n of [1, 2, 3]) expect(e.powerSlope(2, n)).toBeCloseTo(slope((x) => e.power(x, n), 2), 5);
  });
  test("the measured slope is best in the middle", () => {
    expect(e.miss(8)).toBeLessThan(e.miss(2));
    expect(e.miss(8)).toBeLessThan(e.miss(15));
  });
  test("thin slices approach the exact total", () => {
    expect(slope(e.exactTotal, 3)).toBeCloseTo(e.rate(3), 5);
    expect(Math.abs(e.sliced(10, 5000).total - e.exactTotal(10))).toBeLessThan(0.1);
  });
  test("growth and leak obey their own rules", () => {
    expect(slope((t) => e.grown(5, 0.3, t), 4)).toBeCloseTo(0.3 * e.grown(5, 0.3, 4), 4);
    expect(slope((t) => e.leaky(t, 20, 15), 9)).toBeCloseTo((-(e.leaky(9, 20, 15) + 70) + 15) / 20, 5);
    expect((e.leaky(20, 20, 10) + 70) / 10).toBeCloseTo(1 - 1 / Math.E, 9);
  });
  test("Euler steps: halving the step roughly halves the error, and long steps blow up", () => {
    expect(e.worst(2) / e.worst(1)).toBeGreaterThan(1.7);
    expect(e.worst(2) / e.worst(1)).toBeLessThan(2.4);
    expect(Math.abs(e.euler(24).at(-1)![1] + 70)).toBeGreaterThan(20);
  });
  test("the linked pair obeys both rules", () => {
    const [E, I] = e.pair(0.3, 1.5, 2);
    expect(slope((t) => e.pair(0.3, 1.5, t)[0], 2)).toBeCloseTo(-0.3 * E - 1.5 * I, 5);
    expect(slope((t) => e.pair(0.3, 1.5, t)[1], 2)).toBeCloseTo(1.5 * E - 0.3 * I, 5);
  });
});
