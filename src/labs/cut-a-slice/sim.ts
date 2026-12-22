/** Spikes counted in eight tenths of a second. A light was on for boxes 3, 4 and 5. */
export const counts = [2, 3, 1, 9, 12, 9, 3, 1];
export const cut = (from: number, to: number) => counts.slice(from, to);
export const meanOf = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

export const requests = [
  { text: "Cut out the first three counts, before the light came on.", want: [0, 3], yes: "Yes. counts[0:3] gives boxes 0, 1 and 2. It stops before 3.", ask: "Which boxes are lit? Is the box at the stop number one of them?" },
  { text: "The light was on in boxes 3, 4 and 5. Cut out those three.", want: [3, 6], yes: "Yes. The average is 10 with the light on, and it was 2 before.", ask: "The slice stops before its second number. Where must it stop to keep box 5?" },
  { text: "Cut out everything after the light went off.", want: [6, 8], yes: "Yes. counts[6:8] holds two items, because 8 - 6 is 2.", ask: "Which was the first box after the light? How many boxes are there in all?" },
];
