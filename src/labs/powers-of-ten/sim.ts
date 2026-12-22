export const LOW = -3;
export const HIGH = 3;

/** Things to time. Each belongs at one power of ten, in seconds. */
export const events = [
  { text: "One spike. It lasts about a thousandth of a second.", power: -3, ask: "A thousandth has three places after the point. Which power shows 0.001?" },
  { text: "A short song. It lasts about 100 seconds.", power: 2, ask: "100 is 10 × 10. How many tens did you multiply?" },
  { text: "One resting heartbeat. It lasts about 1 second.", power: 0, ask: "Which power gives exactly 1, with no tens multiplied at all?" },
  { text: "A quick blink. It lasts about a tenth of a second.", power: -1, ask: "If you share 1 second between 10, which power do you reach?" },
  { text: "A neuron fires 100 evenly spaced spikes in one second. How long is the wait from one to the next?", power: -2, ask: "100 waits must fit inside 1 second. How long can each one be?" },
] as const;

export const raised = (power: number) => `10${[...String(power)].map((c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)])).join("")}`;

/** The same length of time in seconds, and in milliseconds. */
export function sizeOf(power: number) {
  const seconds = Number((10 ** power).toFixed(3));
  return { seconds: seconds.toLocaleString("en-GB"), milliseconds: Math.round(seconds * 1000).toLocaleString("en-GB") };
}
