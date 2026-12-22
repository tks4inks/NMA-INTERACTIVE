/** E1: a voltage that rises and falls once, over 10 milliseconds. */
export const bump = (t: number) => -70 + 40 * Math.exp(-(((t - 4) / 1.5) ** 2) / 2);
export const bumpSlope = (t: number) => (bump(t) + 70) * (-(t - 4) / 1.5 ** 2);

/** E2: a power, and how steep it is. */
export const power = (x: number, n: number) => x ** n;
export const powerSlope = (x: number, n: number) => n * x ** (n - 1);

/** E3: the slope of a sine at 1, measured with a step of ten to the minus k. */
export const measured = (k: number) => (Math.sin(1 + 10 ** -k) - Math.sin(1)) / 10 ** -k;
export const miss = (k: number) => Math.abs(measured(k) - Math.cos(1));

/** E4: a firing rate that rises and falls over 10 seconds, in spikes per second. */
export const rate = (t: number) => 20 + 15 * Math.sin((t / 10) * 2 * Math.PI);
export const exactTotal = (t: number) => 20 * t + ((15 * 10) / (2 * Math.PI)) * (1 - Math.cos((t / 10) * 2 * Math.PI));
/** Adds up slices, each as high as the rate at its left edge. */
export function sliced(end: number, slices: number) {
  const wide = end / slices;
  const bars = Array.from({ length: slices }, (_, i) => ({ from: i * wide, to: (i + 1) * wide, high: rate(i * wide) }));
  return { bars, total: bars.reduce((s, b) => s + b.high * wide, 0) };
}

/** E5: a neuron that hears go and stop messages. */
export const fires = (go: number, stop: number) => 60 / (1 + Math.exp(-(0.5 * go - 0.4 * stop - 5)));

/** E6: something that changes by `a` times its own size. */
export const grown = (start: number, a: number, t: number) => start * Math.exp(a * t);

/** E7: a leaky cell after a push that starts at time 0. */
export const leaky = (t: number, tau: number, push: number) => -70 + push * (1 - Math.exp(-t / tau));

/** E8: a leaking cell, left alone at -50 with a time constant of 10, in steps of `dt`. */
export const fading = (t: number) => -70 + 20 * Math.exp(-t / 10);
export function euler(dt: number, end = 60): [number, number][] {
  const path: [number, number][] = [[0, -50]];
  while (path.at(-1)![0] + dt <= end + 1e-9) {
    const [t, v] = path.at(-1)!;
    path.push([t + dt, v + dt * (-(v + 70) / 10)]);
  }
  return path;
}
export const worst = (dt: number) => Math.max(...euler(dt).map(([t, v]) => Math.abs(v - fading(t))));

/** E9: go cells and stop cells that drive each other. Exact for these two linked rules. */
export function pair(leak: number, link: number, t: number): [number, number] {
  const size = 10 * Math.exp(-leak * t);
  return [size * Math.cos(link * t), size * Math.sin(link * t)];
}
