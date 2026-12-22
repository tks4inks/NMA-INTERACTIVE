export type Cell = { name: string; voltage: number; threshold: number; spikes: number };
export const fresh = (): Cell[] => [
  { name: "a", voltage: -70, threshold: -50, spikes: 0 },
  { name: "b", voltage: -70, threshold: -40, spikes: 0 },
];
/** What the blueprint's push does, to the one cell it is called on. */
export function push(cell: Cell, amount: number): Cell {
  const voltage = cell.voltage + amount;
  return voltage >= cell.threshold ? { ...cell, voltage: -70, spikes: cell.spikes + 1 } : { ...cell, voltage };
}

export const requests = [
  { text: "Bring a to -60, and leave b at rest.", ok: ([a, b]: Cell[]) => a!.voltage === -60 && b!.voltage === -70 && !b!.spikes, yes: "Yes. Both came from one blueprint, but each keeps its own voltage.", ask: "How far has a moved, and has b been touched?" },
  { text: "Make a fire once. b must not fire.", ok: ([a, b]: Cell[]) => a!.spikes === 1 && !b!.spikes, yes: "Yes. a reached its own threshold, -50.", ask: "Which of the two has fired, and how often?" },
  { text: "Start again. Give each the same number of pushes, so that only a fires.", ok: ([a, b]: Cell[], pushes: number[]) => pushes[0] === pushes[1] && a!.spikes > 0 && !b!.spikes, yes: "Yes. The same pushes, but b has a higher threshold.", ask: "Have both had the same number of pushes? How many does a need?" },
];
