/** Waits between spikes, in milliseconds, for a simulated neuron that fires in bursts: short waits, then a long rest. */
export const waits = [4, 5, 6, 6, 7, 7, 7, 8, 8, 9, 10, 11, 12, 13, 38, 40, 42, 43, 45, 47, 51];
export const LONGEST = 60;

export function countInto(bars: number): number[] {
  const counts = Array<number>(bars).fill(0);
  for (const w of waits) counts[Math.min(bars - 1, Math.floor((w / LONGEST) * bars))]! += 1;
  return counts;
}

/** Groups of bars standing side by side, with empty space around them. */
export const hills = (counts: number[]) => counts.filter((c, i) => c > 0 && !(counts[i - 1]! > 0)).length;

export const requests = [
  { text: "This one bar holds every wait. Add bars until you see two separate hills.", ok: (bars: number) => hills(countInto(bars)) === 2,
    yes: "There they are: many short waits, a few long ones, and nothing between.", ask: "How many separate hills can you see now?" },
  { text: "Now go too far. Break the picture into at least six bits.", ok: (bars: number) => hills(countInto(bars)) >= 6,
    yes: "The two hills are lost in crumbs. The waits never changed, only the bars did.", ask: "What happens to each bar as you add more of them?" },
];
