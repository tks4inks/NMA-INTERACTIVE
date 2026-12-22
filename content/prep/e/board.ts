import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "E",
  title: "What is wrong with the simulated neuron?",
  intro: "The assistant has built a simulated neuron, and its voltage swings by thousands of millivolts. The report on it has five gaps. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "x-peak", text: "Things change fastest at their highest point." },
    { id: "x-tiny", text: "The smaller the step, the better, without any limit." },
    { id: "x-push", text: "A slow cell is a cell with a weak push." },
    { id: "x-lost", text: "If you only know a rate, the total is lost." },
  ],
  blanks: [
    { id: "b1", prompt: "The voltage swings further with every step. What do we check first?", answer: "e-euler", ask: "Which card talks about following a rule in steps?" },
    { id: "b2", prompt: "The real cell takes 20 milliseconds to cover 63% of the way. What does that tell us?", answer: "e-tau", ask: "Which card tells how fast apart from where?" },
    { id: "b3", prompt: "We only have the current at each moment. How do we find all the charge that came in?", answer: "e-total", ask: "Which card adds up rate times time?" },
    { id: "b4", prompt: "We changed the push and the leak together. Why can't we tell what the push did?", answer: "e-partial", ask: "What should have been held still?" },
    { id: "b5", prompt: "Two linked groups of cells make a rhythm that nobody drives. How do we show it?", answer: "e-pair", ask: "Which card describes a loop or a spiral?" },
  ],
  solved: "The step was longer than the time constant. With a shorter one, the neuron behaves. You can now read slopes, totals and rules of change, and follow them by computer. The Checkpoint is next.",
};
