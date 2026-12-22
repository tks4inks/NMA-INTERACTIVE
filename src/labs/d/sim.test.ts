import { describe, expect, test } from "vitest";
import * as d from "./sim";

describe("Track D simulations match known results", () => {
  test("the walk spreads with the square root of the steps, and has no favourite side", () => {
    for (const steps of [4, 16, 36, 64, 100]) expect(d.typicalDistance(steps) / Math.sqrt(steps)).toBeCloseTo(1, 1);
    expect(Math.abs(d.averagePlace(100))).toBeLessThan(0.7);
  });
  test("counts: shares add up to 1, and averages are right", () => {
    const total = (f: (k: number) => number) => Array.from({ length: 31 }, (_, k) => f(k)).reduce((a, b) => a + b);
    expect(total((k) => d.binomial(k, 10, 0.7))).toBeCloseTo(1, 9);
    expect(total((k) => d.poisson(k, 3))).toBeCloseTo(1, 9);
    expect(d.turnData.reduce((s, p, k) => s + p * k, 0)).toBeCloseTo(7, 0);
    expect(d.spikeData.reduce((s, p, k) => s + p * k, 0)).toBeCloseTo(3, 0);
  });
  test("the bell curve holds 68, 95 and 99.7%", () => {
    expect([1, 2, 3].map((n) => Math.round(1000 * d.chanceBetween(-n * 2, n * 2, 0, 2)))).toEqual([683, 955, 997]);
  });
  test("the likelihood peaks at the mean and the standard deviation of the data", () => {
    expect(d.mean(d.pointed)).toBe(7.5);
    const best = d.logLikelihood(7.5, 2.75);
    expect(Math.abs(d.deviation(d.pointed) - 2.75)).toBeLessThan(0.13);
    for (const [m, s] of [[7, 2.75], [8, 2.75], [7.5, 2.5], [7.5, 3]] as const) expect(d.logLikelihood(m, s)).toBeLessThan(best);
  });
  test("the two-state mouse settles where the sums say", () => {
    expect(d.resting(90, 80, true, 200).at(-1)).toBeCloseTo((100 * 20) / 30, 6);
    expect(d.resting(90, 80, false, 200).at(-1)).toBeCloseTo((100 * 20) / 30, 6);
  });
  test("the alarm agrees with Bayes' rule", () => {
    expect(d.alarms(5, 90, 10).believe).toBeCloseTo((100 * 0.05 * 0.9) / (0.05 * 0.9 + 0.95 * 0.1), 9);
  });
});
