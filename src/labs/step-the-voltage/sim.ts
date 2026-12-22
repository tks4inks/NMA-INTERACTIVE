import { LINE, REST } from "../neuron";

export const MOVE = 0.1; // the share of the gap that closes in one step

/** Every voltage from the start, one per step: move a tenth of the way towards rest plus push. */
export function walk(push: number, steps: number): number[] {
  const path = [REST];
  for (let i = 0; i < steps; i++) path.push(path.at(-1)! + MOVE * (REST + push - path.at(-1)!));
  return path;
}
const end = (push: number, steps: number) => walk(push, steps).at(-1)!;

export const requests = [
  { text: "Set Push to 20 and take one step. Can you land on -68?", ok: (p: number, s: number) => Math.abs(end(p, s) + 68) < 0.05,
    yes: "Yes. The gap was 20, and one step closes a tenth of it.", ask: "How many steps have you taken, and how big is the push?" },
  { text: "Make the voltage level off at -60.", ok: (p: number, s: number) => p === 10 && s >= 30,
    yes: "Yes. Each step closes a tenth of what is left, so it slows down and settles.", ask: "Where does it level off now? Take plenty of steps to see." },
  { text: `Reach the line at ${LINE} within 20 steps.`, ok: (p: number, s: number) => s <= 20 && end(p, s) >= LINE,
    yes: "Yes. It was heading above the line, so it crossed on the way.", ask: "If it levels off at the line, will it get there in time? Where should it be heading?" },
];
