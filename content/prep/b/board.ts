import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "B",
  title: "Can you trust these numbers?",
  intro: "The assistant wrote a report full of numbers, letters and graphs. The team wants you to check it. Answer each question with a card from your board. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "y-digits", text: "The number with the bigger digits is always the higher voltage, so -70 beats -50." },
    { id: "y-tall", text: "If one bar is twice as tall, the thing it shows is twice as big." },
    { id: "y-line", text: "What fades by half in one step is gone after two." },
  ],
  blanks: [
    { id: "b1", prompt: "One mouse got 15 out of 20 right, and another got 30 out of 50. How can we compare them fairly?", answer: "b-parts", ask: "Which card talks about sizes that share the same whole?" },
    { id: "b2", prompt: "The report gives a formula with one letter missing its number. How can we find it?", answer: "b-letters", ask: "In the letter machine, how did you work backwards from the voltage you wanted?" },
    { id: "b3", prompt: "A graph makes a small change look huge. What should we check first?", answer: "b-graph", ask: "Which slider changed how the bars looked, without changing the numbers?" },
    { id: "b4", prompt: "A voltage of 64 fell to 32, then 16. What pattern is that?", answer: "b-fading", ask: "Does it lose the same amount each time, or the same share?" },
    { id: "b5", prompt: "What does the strange Σ in the last line ask us to do?", answer: "b-sigma", ask: "Which card would you read aloud as an instruction?" },
  ],
  solved: "The report is checked. You can compare parts of different wholes, work a formula backwards, read an axis, spot halving, and read mathematical shorthand. The Checkpoint is next.",
};
