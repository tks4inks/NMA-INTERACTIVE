import { describe, expect, test } from "vitest";
import { missions, tools } from "./choose-a-tool/sim";
import { seenAt, showIt, STRENGTHS, TRIES } from "./faint-pictures/sim";
import { balance, MAX_MESSAGES } from "./go-and-stop/sim";
import { LINE, simulate, TOP } from "./neuron";
import { looks, MAX_START, TRUE_RATIO } from "./stretched-axis/sim";
import { limits, requests, voltageOf, type Letters } from "./letter-machine/sim";
import { enough, machines, MAX_INPUT, shapes } from "./mystery-machines/sim";
import { events, HIGH, LOW, raised, sizeOf } from "./powers-of-ten/sim";
import { rung, STEPS, valueAt } from "./halve-and-double/sim";
import { counts, orders, resultOf } from "./sum-boxes/sim";
import { LINE as FIRES_AT, moves, REST as RESTS_AT } from "./voltage-meter/sim";
import { countInPlace, jumbled, move, plan } from "./plan-the-day/sim";
import { MAX_PUSH, pushNeuron } from "./spike-threshold/sim";
import { FAVOURITE, listen, rateAt } from "./tilted-stripes/sim";
import { questions, zooms } from "./zoom-levels/sim";

const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);

describe("the model neuron", () => {
  test("fires at the rate the leaky neuron formula predicts", () => {
    // Climbing from the dip at -75 to the line takes 20 ln((drive + 5) / (drive - 20)) ms, plus 3 ms of rest.
    const drive = 40;
    const cycle = 20 * Math.log((drive + 5) / (drive - 20)) + 3;
    expect(Math.abs(simulate(drive, 2000).spikes - 2000 / cycle)).toBeLessThan(3);
  });
  test("never fires when the input can't reach the line", () => {
    const { spikes, peak } = simulate(19.9, 5000);
    expect(spikes).toBe(0);
    expect(peak).toBeLessThan(LINE);
  });
});

describe("push a neuron", () => {
  const runs = range(MAX_PUSH).map(pushNeuron);
  test("weak pushes give nothing, and stronger ones give more spikes", () => {
    const counts = runs.map((r) => r.spikes);
    expect(counts.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(counts.at(-1)).toBeGreaterThanOrEqual(8);
  });
  test("every spike has the same height", () => {
    expect(new Set(runs.filter((r) => r.spikes).map((r) => r.peak))).toEqual(new Set([TOP]));
  });
});

describe("go and stop messages", () => {
  test("stop messages silence a neuron while go messages continue", () => {
    expect(balance(10, 0).spikes).toBeGreaterThan(6);
    expect(balance(10, 10).spikes).toBe(0);
    expect(balance(10, 10).blocked).toBeGreaterThanOrEqual(6);
  });
  test("nothing can be blocked when nothing would have fired", () => {
    for (const stop of range(MAX_MESSAGES)) expect(balance(0, stop).blocked).toBe(0);
  });
});

describe("faint pictures", () => {
  const seen = STRENGTHS.map((s) => showIt(s).filter(Boolean).length / TRIES);
  test("answers climb from almost never to almost always, with a mix between", () => {
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen[0]).toBeLessThanOrEqual(0.1);
    expect(seen.at(-1)).toBeGreaterThanOrEqual(0.9);
    expect(seen.some((s) => s > 0.2 && s < 0.8)).toBe(true);
  });
  test("the simulated answers stay close to the true curve", () => {
    STRENGTHS.forEach((s, i) => expect(Math.abs(seen[i]! - seenAt(s))).toBeLessThan(0.2));
  });
});

describe("tilted stripes", () => {
  test("upright stripes give almost nothing, and the peak passes the goal", () => {
    expect(listen(0).length).toBeLessThan(8);
    expect(listen(FAVOURITE).length).toBeGreaterThanOrEqual(35);
  });
  test("the count is highest near the favourite, so the lab's clue is true", () => {
    const tilts = range(18).map((i) => i * 10);
    const best = tilts.reduce((a, b) => (listen(b).length > listen(a).length ? b : a));
    expect(Math.abs(best - FAVOURITE)).toBeLessThanOrEqual(10);
  });
  test("two tilts share one rate, and a half turn changes nothing", () => {
    expect(rateAt(FAVOURITE - 20)).toBeCloseTo(rateAt(FAVOURITE + 20));
    expect(rateAt(0)).toBeCloseTo(rateAt(180));
  });
});

test("zoom levels: every zoom answers exactly one question", () => {
  expect(questions.map((q) => q.zoom).sort()).toEqual(zooms.map((_, i) => i));
});

test("plan the day: starts jumbled, and moves can put it in order", () => {
  expect(countInPlace(jumbled)).toBe(0);
  let order = jumbled;
  for (let target = 0; target < plan.length; target++)
    while (order[target] !== target) order = move(order, order.indexOf(target), -1);
  expect(countInPlace(order)).toBe(plan.length);
  expect(move(order, 0, -1)).toEqual(order);
});

test("choose a tool: every tool has a use, and every poor fit gets a question", () => {
  expect(new Set(missions.flatMap((m) => m.fits)).size).toBe(tools.length);
  for (const m of missions)
    for (const t of tools)
      if (m.fits.includes(t.id)) expect(m.ask[t.id]).toBe("");
      else expect(m.ask[t.id]).toMatch(/\?$/);
});

test("voltage meter: every move lands where its words say", () => {
  const climb = FIRES_AT - RESTS_AT;
  expect(moves.map((m) => m.to)).toEqual([RESTS_AT + 15, -55 - 20, RESTS_AT + climb / 2, RESTS_AT + climb * 0.75, RESTS_AT + climb / 10]);
});

test("powers of ten: each step is ten times the last, and every request is on the ladder", () => {
  expect(raised(-3)).toBe("10⁻³");
  expect(sizeOf(-3)).toEqual({ seconds: "0.001", milliseconds: "1" });
  expect(sizeOf(-2)).toEqual({ seconds: "0.01", milliseconds: "10" });
  expect(sizeOf(3)).toEqual({ seconds: "1,000", milliseconds: "1,000,000" });
  for (const e of events) expect(e.power >= LOW && e.power <= HIGH).toBe(true);
});

test("letter machine: each request has exactly one answer on its slider, and not at the start", () => {
  for (const { target, free, start } of requests) {
    const { min, max } = limits[free];
    const fits = range(max - min).map((i) => min + i).filter((v) => voltageOf({ ...start, [free]: v } as Letters) === target);
    expect(fits).toHaveLength(1);
    expect(voltageOf(start)).not.toBe(target);
  }
});

test("stretched axis: a start of 46 doubles the look, and 0 tells the truth", () => {
  expect(looks(46)).toBe(2);
  expect(looks(0)).toBe(TRUE_RATIO);
  expect(Number.isFinite(looks(MAX_START))).toBe(true);
});

test("mystery machines: one of each shape, and the tests asked for tell them apart", () => {
  expect(machines.map((m) => m.shape).sort()).toEqual([...shapes].sort());
  const step = (rule: (x: number) => number) => range(MAX_INPUT - 1).map((x) => rule(x + 1) - rule(x));
  const [line, threshold, curve] = machines.map((m) => step(m.rule)) as [number[], number[], number[]];
  expect(new Set(line).size).toBe(1);
  expect(threshold.filter(Boolean)).toHaveLength(1);
  expect(curve[0]).toBeGreaterThan(5 * curve.at(-1)!);
  expect(enough([0, 1, 2, 3])).toBe(false);
  expect(enough([0, 3, 6, 10])).toBe(true);
});

test("halve and double: fading mirrors growing, and the ladder makes both straight", () => {
  expect(range(STEPS).map((s) => valueAt("Fading", s))).toEqual([64, 32, 16, 8, 4, 2, 1]);
  expect(range(STEPS).map((s) => rung(valueAt("Growing", s)))).toEqual(range(STEPS));
});

test("sum boxes: the orders give the sums their words describe", () => {
  expect(orders.map((o) => resultOf(o.want))).toEqual([14, 16, 25, 5]);
  expect(counts).toEqual([4, 7, 3, 6, 5]); // the lesson names these
});
