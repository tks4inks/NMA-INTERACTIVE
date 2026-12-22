export const spikeTimes = [12, 31, 45, 60, 88];

/** Python counts from 0, and -1 means the last one. */
export const itemAt = (i: number) => spikeTimes.at(i)!;

export const requests = [
  { text: "Pick out the first spike time.", want: 12, yes: "Yes. The first item has the number 0.", ask: "How many steps from the start of the list is the very first item?" },
  { text: "Pick out the fourth spike time.", want: 60, yes: "Yes. The fourth item is 3 steps from the start.", ask: "Start at the first item. How many steps do you take to reach the fourth?" },
  { text: "Pick out the 45.", want: 45, yes: "Yes. 45 is the third item, so its number is 2.", ask: "Which box glows now, and which box holds 45?" },
  { text: "Pick out the last one without counting the list.", want: 88, last: true, yes: "Yes. -1 always means the last item, however long the list is.", ask: "What happens if you step backwards from the start?" },
];
