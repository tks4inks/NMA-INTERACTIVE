/** Spikes counted in five tries. x₁ is the first. */
export const counts = [4, 7, 3, 6, 5];

export type Shorthand = { from: number; to: number; shared: boolean };
export const total = ({ from, to }: Shorthand) => counts.slice(from - 1, to).reduce((a, b) => a + b, 0);
export const resultOf = (s: Shorthand) => (s.shared ? total(s) / (s.to - s.from + 1) : total(s));

export const orders: { text: string; want: Shorthand; ask: string }[] = [
  { text: "Add the first three counts.", want: { from: 1, to: 3, shared: false }, ask: "Which box should i start at, and which should it stop at?" },
  { text: "Add the second, third and fourth counts.", want: { from: 2, to: 4, shared: false }, ask: "Which boxes are lit now, and which ones did the order name?" },
  { text: "Add every count.", want: { from: 1, to: 5, shared: false }, ask: "Is any box still dark?" },
  { text: "Find the average of all five counts.", want: { from: 1, to: 5, shared: true }, ask: "An average shares the total out equally. Have you shared it yet?" },
];
