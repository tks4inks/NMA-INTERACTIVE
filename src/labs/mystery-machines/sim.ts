export const shapes = ["Straight line", "Bending curve", "Threshold"] as const;
export type Shape = (typeof shapes)[number];
export const ENOUGH = 4;
export const MAX_INPUT = 10;

/** Three hidden rules. Each turns an input from 0 to 10 into an output. */
export const machines: { rule: (x: number) => number; shape: Shape }[] = [
  { rule: (x) => 4 * x, shape: "Straight line" },
  { rule: (x) => (x < 6 ? 0 : 30), shape: "Threshold" },
  { rule: (x) => Math.round((48 * x) / (x + 2)), shape: "Bending curve" },
];

/** Whether these tests tell the three shapes apart: enough of them, with both a low and a high input. */
export const enough = (inputs: number[]) => inputs.length >= ENOUGH && Math.min(...inputs) <= 3 && Math.max(...inputs) >= 8;

export const askAbout: Record<Shape, string> = {
  "Straight line": "On a straight line, equal steps in always give equal steps out. Do your dots do that?",
  "Bending curve": "A bending curve climbs fast and then levels off. Is that what the dots show?",
  Threshold: "A threshold gives nothing, and then jumps. Can you see a jump?",
};
