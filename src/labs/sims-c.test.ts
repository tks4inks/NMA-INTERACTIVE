import { describe, expect, test } from "vitest";
import * as bars from "./bar-count/sim";
import * as blueprint from "./blueprint/sim";
import { after, hunts, linesIn } from "./bug-hunt/sim";
import * as slice from "./cut-a-slice/sim";
import { faults } from "./error-clinic/sim";
import * as noisy from "./noisy-raster/sim";
import * as list from "./pick-from-list/sim";
import * as rest from "./rest-period/sim";
import * as table from "./rows-and-columns/sim";
import * as steps from "./step-the-voltage/sim";
import { programs, questionsIn } from "./tracer/programs";
import * as branches from "./which-branch/sim";

const upTo = (n: number, from = 0) => Array.from({ length: n - from + 1 }, (_, i) => from + i);

describe("Track C labs can all be solved", () => {
  test("error clinic: each fault sits inside its line", () => {
    for (const f of faults) {
      expect(f.from).toBeLessThanOrEqual(f.to);
      expect(f.to).toBeLessThanOrEqual(f.line.length);
      expect(f.fixed).toContain(f.prints);
    }
  });
  test("pick from a list: every request is reachable, and the last one only from the end", () => {
    for (const r of list.requests) expect(upTo(4).map(list.itemAt)).toContain(r.want);
    expect(list.itemAt(-1)).toBe(88);
  });
  test("which branch: one voltage fits each edge", () => {
    const fits = branches.requests.map((r) => upTo(-30, -80).filter(r.ok));
    expect(fits[0]!.length).toBeGreaterThan(1);
    expect(fits[1]).toEqual([-50]);
    expect(fits[2]).toEqual([-60]);
  });
  test("bar count: one bar hides the two hills, and too many bars break them", () => {
    expect(bars.countInto(1)).toEqual([bars.waits.length]);
    expect(bars.countInto(7).reduce((a, b) => a + b)).toBe(bars.waits.length);
    for (const r of bars.requests) {
      expect(r.ok(1)).toBe(false);
      expect(upTo(60, 1).some(r.ok)).toBe(true);
    }
  });
  test("step the voltage: matches the exact sum, and every request is reachable", () => {
    expect(steps.walk(20, 10).at(-1)).toBeCloseTo(-70 + 20 * (1 - 0.9 ** 10), 9);
    for (const r of steps.requests) expect(upTo(40).some((p) => upTo(60).some((s) => r.ok(p, s)))).toBe(true);
    expect(upTo(20).some((s) => steps.requests[2]!.ok(20, s))).toBe(false); // heading for the line is not enough
  });
  test("slices and tables: the words quote the right numbers", () => {
    expect(slice.requests.map((r) => slice.meanOf(slice.cut(r.want[0]!, r.want[1]!)))).toEqual([2, 10, 2]);
    expect(table.requests.map((r) => table.average(...r.want))).toEqual([8, 5, 5]);
  });
  test("noisy raster: chance is repeatable, and one seed fits the lost result", () => {
    expect(noisy.raster(4, 5)).toEqual(noisy.raster(4, 5));
    expect(noisy.requests[0]!.ok(0, 1)).toBe(true);
    expect(noisy.requests[1]!.ok(4, 1)).toBe(true);
    expect(noisy.MYSTERY.every((r) => r.length > 0)).toBe(true);
    expect(upTo(40).filter((s) => noisy.requests[2]!.ok(4, s))).toEqual([13]);
  });
  test("rest period: rest caps the rate, however hard the push", () => {
    expect(rest.spikesIn(200, 0).length).toBeGreaterThan(200);
    expect(rest.spikesIn(200, 10).length).toBeLessThan(100);
    expect(rest.spikesIn(19, 0)).toEqual([]);
    expect(rest.spikesIn(200, 5).length).toBeLessThanOrEqual(200);
  });
  test("blueprint: equal pushes can make only a fire", () => {
    const run = (n: number) => blueprint.fresh().map((c) => upTo(n, 1).reduce((x) => blueprint.push(x, 5), c));
    expect(blueprint.requests[2]!.ok(run(4), [4, 4])).toBe(true);
    expect(blueprint.requests[2]!.ok(run(6), [6, 6])).toBe(false);
  });
  test("bug hunt: the marked line runs, and stores something", () => {
    for (const h of hunts) {
      expect(h.bug).toBeLessThanOrEqual(linesIn(h.id).length);
      expect(after(h.id, h.bug).length).toBeGreaterThan(0);
    }
  });
  test("tracer: every question has an answer from the real run", () => {
    for (const id of ["names", "loop", "tool"] as const) {
      expect(questionsIn(id)).toHaveLength(programs[id].stops.length);
      for (const q of questionsIn(id)) expect(q.answer).toMatch(/^-?\d+$/);
    }
  });
});
