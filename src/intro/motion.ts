/** Timing helpers. Every drawing is worked out from the time alone, so any moment can be shown. */

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Goes smoothly from 0 to 1, over `length` seconds after time zero. */
export function ease(t: number, length = 0.5) {
  const x = clamp(t / length);
  return x * x * (3 - 2 * x);
}

/** Goes from 0 to 1 with a small overshoot, the way real things settle. */
export const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(9.5 * t));

/** Fires for a moment every `every` seconds: 1 at the start, fading to 0. */
export const beat = (t: number, every: number) => (t < 0 ? 0 : Math.max(0, 1 - (t % every) / 0.4));

/** Moves through a list of [time, value] points, easing between them. */
export function track(t: number, points: [number, number][]) {
  const next = points.findIndex(([at]) => at > t);
  if (next === 0) return points[0]![1];
  if (next < 0) return points.at(-1)![1];
  const [t0, v0] = points[next - 1]!;
  const [t1, v1] = points[next]!;
  return mix(v0, v1, ease(t - t0, t1 - t0));
}

/** The cartoons keep one set of colours in both themes, like pages of a picture book. */
export const paint = {
  ink: "#26323f", paper: "#fffaf0", wall: "#cfe4df", wallDark: "#b4d2cc", floor: "#e6cda8", floorDark: "#d0b284",
  teal: "#1d8a86", tealDark: "#136562", mint: "#8ed6c4", coral: "#ef6f53", amber: "#f6b545", plum: "#8e4a86", rose: "#f3a7a0",
  sky: "#a9dcf0", night: "#1b2050", deep: "#2a2f6e", glow: "#ffd873", cell: "#f29a86", cellDark: "#cf6a5d", violet: "#8f86e0",
};
