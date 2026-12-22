export const REST = -70;
export const LINE = -50;

/** Requests for the meter. `from` is where the needle starts, and `ask` replies to a miss. */
export const moves = [
  { text: "The neuron rests at -70. A push lifts it by 15. Where is it now?", from: -70, to: -55, ask: "Lifting moves it towards zero. Which way did you count?" },
  { text: "It sits at -55. A stop message drops it by 20.", from: -55, to: -75, ask: "Dropping moves it away from zero. Is your answer lower than -55?" },
  { text: "Start at rest, -70. Climb half of the way to the line at -50.", from: -70, to: -60, ask: "How many steps is the whole climb, and how many are in half of it?" },
  { text: "Start at rest again. Climb 0.75 of the way to the line.", from: -70, to: -55, ask: "0.75 is three quarters. How big is one quarter of the climb?" },
  { text: "Start at rest. Climb 10% of the way to the line.", from: -70, to: -68, ask: "10% means 10 out of every 100, or one tenth. What is a tenth of 20 steps?" },
] as const;
