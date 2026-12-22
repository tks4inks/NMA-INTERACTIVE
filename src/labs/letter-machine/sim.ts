export type Letters = { Rest: number; Grip: number; Push: number };
export const names = ["Rest", "Grip", "Push"] as const;
export const limits = { Rest: { min: -90, max: -50 }, Grip: { min: 1, max: 10 }, Push: { min: 0, max: 10 } };

/** The voltage a steady push leads to: rest, plus grip times push. */
export const voltageOf = ({ Rest, Grip, Push }: Letters) => Rest + Grip * Push;

/** Each request frees one letter and fixes the other two. */
export const requests: { target: number; free: keyof Letters; start: Letters; ask: string }[] = [
  { target: -50, free: "Push", start: { Rest: -70, Grip: 2, Push: 0 }, ask: "How far is it from -70 up to -50? How many twos make that climb?" },
  { target: -48, free: "Push", start: { Rest: -80, Grip: 4, Push: 0 }, ask: "First find the climb from -80 to -48. Then share it between fours. What do you get?" },
  { target: -40, free: "Grip", start: { Rest: -70, Grip: 1, Push: 6 }, ask: "The climb is 30, and the push is 6. What times 6 makes 30?" },
  { target: -45, free: "Rest", start: { Rest: -50, Grip: 5, Push: 4 }, ask: "5 × 4 is the climb. If you take that climb away from -45, where did it start?" },
];
