export const plan = [
  "Ask: can a mouse tell bold stripes from faint ones?",
  "Predict: it will choose correctly more often when the stripes are bold.",
  "Design a task: the mouse turns a wheel towards the bolder picture.",
  "Train the mouse, then record its choices and its neurons.",
  "Compare the results with the prediction.",
  "Share what you found, and ask the next question.",
];

/** The jumbled order the cards arrive in, as positions in the plan. None starts in its place. */
export const jumbled = [3, 4, 0, 5, 2, 1];

export const countInPlace = (order: number[]) => order.filter((step, i) => step === i).length;

export function move(order: number[], from: number, by: -1 | 1) {
  const to = from + by;
  if (to < 0 || to >= order.length) return order;
  const next = [...order];
  [next[from], next[to]] = [next[to]!, next[from]!];
  return next;
}
