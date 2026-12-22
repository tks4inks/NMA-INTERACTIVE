import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "C",
  title: "Can your neuron program be trusted?",
  intro: "The assistant finished the neuron program overnight. It runs, and its spikes look wonderful. The team wants you to answer five questions before anyone believes it. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "x-runs", text: "A program that runs without an error gives the right answer." },
    { id: "x-random", text: "A result made with random numbers can never be shown again." },
    { id: "x-first", text: "The first item in a list has the index 1." },
    { id: "x-both", text: "When two tests are both true, Python runs both branches." },
  ],
  blanks: [
    { id: "b1", prompt: "The program seems to miss the first spike in the list. What should we remember?", answer: "c-lists", ask: "Which card says where counting starts?" },
    { id: "b2", prompt: "The voltage moves quickly at first and then slows down. Is that a mistake?", answer: "c-steps", ask: "What does the neuron close a share of, on every step?" },
    { id: "b3", prompt: "A colleague wants to see exactly the same noisy spikes. What makes that possible?", answer: "c-chance", ask: "In the lab, which slider brought back a lost picture?" },
    { id: "b4", prompt: "Why can the neuron never fire more than 100 times a second?", answer: "c-drawers", ask: "Which card talks about a forced rest?" },
    { id: "b5", prompt: "The average wait looks too small, and there is no error. How do we find out why?", answer: "c-bugs", ask: "Did you find the lab's bugs by guessing, or by looking at values?" },
  ],
  solved: "The program is checked. You can read lists, step a voltage, repeat chance, limit a firing rate and hunt a bug down. The Checkpoint is next, and it asks you to write code yourself.",
};
