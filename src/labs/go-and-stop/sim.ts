import { simulate } from "../neuron";

export const MAX_MESSAGES = 10;
export const DURATION = 200;
/** Each go message lifts the voltage's target by 5 millivolts, and each stop message lowers it by 4. */
export function balance(go: number, stop: number) {
  const trace = simulate(go * 5 - stop * 4, DURATION);
  return { ...trace, blocked: simulate(go * 5, DURATION).spikes - trace.spikes };
}
