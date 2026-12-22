export const STEPS = 6;
export const runs = {
  Fading: { start: 64, factor: 0.5 },
  Growing: { start: 1, factor: 2 },
} as const;
export type Run = keyof typeof runs;

export const valueAt = (run: Run, step: number) => runs[run].start * runs[run].factor ** step;
/** Which rung of the doubling ladder a value stands on. */
export const rung = (value: number) => Math.log2(value);
