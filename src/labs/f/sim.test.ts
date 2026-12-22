import { expect, test } from "vitest";
import * as f from "./sim";

test("a dot product is length times length times agreement", () => {
  expect(f.dot(f.arrow(30, 2), f.arrow(90, 3))).toBeCloseTo(3, 9);
  expect(f.dot(f.arrow(30), f.arrow(120))).toBeCloseTo(0, 9);
});

test("one table can do two moves, in the right order", () => {
  const [turn, mirror] = [f.moves[0]!, f.moves[1]!];
  const both = f.chain(turn, mirror);
  for (const v of f.letter) {
    const [x, y] = f.move(turn, f.move(mirror, v));
    expect(f.move(both, v)[0]).toBeCloseTo(x, 9);
    expect(f.move(both, v)[1]).toBeCloseTo(y, 9);
  }
  expect(f.same(both, f.chain(mirror, turn))).toBe(false);
});

test("determinants multiply, and a flat table has none", () => {
  const [a, b]: f.M[] = [[[2, 1], [0, 3]], [[1, 2], [3, 4]]];
  expect(f.determinant(f.chain(a!, b!))).toBeCloseTo(f.determinant(a!) * f.determinant(b!), 9);
  expect(f.determinant([[1, 2], [2, 4]])).toBe(0);
});

test("eigenvalues predict growth, decay and turning", () => {
  expect(f.eigenvalues([[2, 1], [1, 2]])).toMatchObject({ middle: 2, part: 1, turns: false, largest: 3 });
  const turning = f.wiring(0.8, 0.5, -0.5);
  expect(f.eigenvalues(turning).turns).toBe(true);
  for (const m of [turning, f.wiring(0.9, 0.3, 0.3), f.wiring(0.5, 0.1, 0.2)]) {
    const path = f.activity(m, [2, 0.5], 60);
    expect(f.size(path.at(-1)!) > f.size(path[30]!)).toBe(f.eigenvalues(m).largest > 1);
  }
});
