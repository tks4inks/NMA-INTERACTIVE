/** One row for each neuron, one column for each try. */
export const table = [[4, 6, 5, 5], [1, 0, 2, 1], [9, 8, 10, 9]];
export type Cut = "One box" | "Whole row" | "Whole column";
export const cuts: Cut[] = ["One box", "Whole row", "Whole column"];

const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
export const chosen = (cut: Cut, row: number, column: number) =>
  cut === "One box" ? [table[row]![column]!] : cut === "Whole row" ? table[row]! : table.map((r) => r[column]!);
export const average = (cut: Cut, row: number, column: number) => mean(chosen(cut, row, column));
export const codeFor = (cut: Cut, row: number, column: number) =>
  cut === "One box" ? `table[${row}, ${column}]` : cut === "Whole row" ? `table[${row}, :].mean()` : `table[:, ${column}].mean()`;

export const requests: { text: string; want: [Cut, number, number]; yes: string; ask: string }[] = [
  { text: "How many spikes did neuron 2 fire on try 1?", want: ["One box", 2, 1], yes: "Yes, 8. The row comes first, then the column.", ask: "Which way do the neurons run, and which way do the tries run?" },
  { text: "What does neuron 0 fire on average, over all its tries?", want: ["Whole row", 0, 0], yes: "Yes, 5. One neuron is one row, so you averaged along the row.", ask: "Where do all the counts for one neuron sit?" },
  { text: "How active was the whole group on try 3?", want: ["Whole column", 0, 3], yes: "Yes, 5. One try is one column, so you averaged down it.", ask: "Where do you find one try for every neuron?" },
];
export const fits = ([cut, row, column]: [Cut, number, number], now: Cut, r: number, c: number) =>
  cut === now && (cut === "Whole column" || r === row) && (cut === "Whole row" || c === column);
