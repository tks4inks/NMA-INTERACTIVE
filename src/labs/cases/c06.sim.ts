/** How strongly a crowd of cells answers its input, from 0 to 1. The same curve as in the course: gain 1.2, threshold 2.8. */
export const answer = (input: number, gain = 1.2, need = 2.8) => 1 / (1 + Math.exp(-gain * (input - need))) - 1 / (1 + Math.exp(gain * need));

/** Places where "wants to be" meets "is", from low to high. */
export function resting(self: number, push: number) {
  const change = (r: number) => answer(self * r + push) - r;
  const out: number[] = [];
  for (let i = 0; i < 1000; i++) {
    const [a, b] = [i / 1000, (i + 1) / 1000];
    if (change(a) === 0) out.push(a);
    else if (change(a) * change(b) < 0) out.push(a + (0.001 * change(a)) / (change(a) - change(b)));
  }
  return out;
}

/** Activity over time, in units of the crowd's own time constant. `extra` adds input at some times. */
export function crowd(self: number, push: number, start: number, end = 12, extra: (t: number) => number = () => 0) {
  const dt = 0.05;
  const path: [number, number][] = [[0, start]];
  for (let t = 0; t < end - 1e-9; t += dt) { const r = path.at(-1)![1]; path.push([t + dt, r + dt * (-r + answer(self * r + push + extra(t)))]); }
  return path;
}

/** A go crowd and a stop crowd that drive each other. */
export function goStop(toStop: number, brake: number, push: number, end = 100) {
  const dt = 0.1;
  let [e, i] = [0.25, 0.25];
  const path: [number, number][] = [[e, i]];
  for (let t = 0; t < end; t += dt) {
    const de = -e + answer(6.4 * e - brake * i + push);
    const di = -i + answer(toStop * e - 1.2 * i, 1, 4);
    [e, i] = [e + dt * de, i + (dt / 2) * di];
    path.push([e, i]);
  }
  return path;
}
/** How much the go crowd still moves up and down at the end. */
export const swing = (path: [number, number][]) => { const late = path.slice(-300).map((p) => p[0]); return Math.max(...late) - Math.min(...late); };
