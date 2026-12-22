/** The simplest useful model neuron: it leaks towards rest, input pushes it up, and at the line it fires. */
export const REST = -70;
export const LINE = -50;
export const TOP = 30;
const DIP = -75;
const LEAK_MS = 20;

export type Trace = { points: [number, number][]; spikes: number; peak: number };

/** `drive` is how many millivolts above rest the input would lift the voltage if it never fired. */
export function simulate(drive: number, ms: number): Trace {
  const step = 0.5;
  const points: [number, number][] = [[0, REST]];
  let v = REST;
  let spikes = 0;
  let resting = 0; // milliseconds left before it can climb again
  for (let t = step; t <= ms; t += step) {
    if (resting > 0) {
      resting -= step;
    } else {
      v += (step / LEAK_MS) * (REST + drive - v);
      if (v >= LINE) {
        spikes += 1;
        points.push([t, LINE], [t + 0.2, TOP]);
        v = DIP;
        resting = 3;
      }
    }
    points.push([t + (points.at(-1)![1] === TOP ? 0.4 : 0), v]);
  }
  return { points, spikes, peak: Math.max(...points.map((p) => p[1])) };
}
