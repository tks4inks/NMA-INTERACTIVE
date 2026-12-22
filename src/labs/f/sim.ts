export type V = readonly [number, number];
/** A table of two rows. */
export type M = readonly [V, V];

export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
export const size = (v: V) => Math.hypot(v[0], v[1]);
export const mix = (a: number, x: V, b: number, y: V): V => [a * x[0] + b * y[0], a * x[1] + b * y[1]];
/** Turns an angle in degrees into an arrow. */
export const arrow = (degrees: number, long = 1): V => [long * Math.cos((degrees * Math.PI) / 180), long * Math.sin((degrees * Math.PI) / 180)];
export const move = (m: M, v: V): V => [dot(m[0], v), dot(m[1], v)];
/** One table that does `first`, then `then`. */
export const chain = (then: M, first: M): M => {
  const [x, y] = [move(then, [first[0][0], first[1][0]]), move(then, [first[0][1], first[1][1]])];
  return [[x[0], y[0]], [x[1], y[1]]];
};
export const determinant = (m: M) => m[0][0] * m[1][1] - m[0][1] * m[1][0];

/** The letter F as an outline, so that a flip shows. */
export const letter: V[] = [[0, 0], [0, 3], [2, 3], [2, 2.4], [0.6, 2.4], [0.6, 1.8], [1.6, 1.8], [1.6, 1.2], [0.6, 1.2], [0.6, 0], [0, 0]];

/** F6: the three moves to choose from. */
export const moves: M[] = [[[0, -1], [1, 0]], [[-1, 0], [0, 1]], [[1.5, 0], [0, 1]]];
export const same = (a: M, b: M) => a.every((row, i) => row.every((v, j) => Math.abs(v - b[i]![j]!) < 1e-9));

/** F10: two neurons that drive each other. */
export const wiring = (self: number, aToB: number, bToA: number): M => [[self, bToA], [aToB, self]];
/** The two eigenvalues: a middle, and what is added and taken away. With `turns`, the second part is imaginary. */
export function eigenvalues(m: M) {
  const middle = (m[0][0] + m[1][1]) / 2;
  const inside = middle ** 2 - determinant(m);
  const part = Math.sqrt(Math.abs(inside));
  const turns = inside < -1e-9;
  return { middle, part, turns, largest: turns ? Math.hypot(middle, part) : Math.max(Math.abs(middle + part), Math.abs(middle - part)) };
}
export function activity(m: M, start: V, steps: number): V[] {
  const path: V[] = [start];
  for (let i = 0; i < steps; i++) path.push(move(m, path.at(-1)!));
  return path;
}
