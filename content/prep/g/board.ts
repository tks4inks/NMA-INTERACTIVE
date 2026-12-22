import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "G",
  title: "Can this machine be trusted?",
  intro: "The assistant has built a machine that guesses left or right from 40 neurons. \"It is right 100% of the time,\" they say. The report on it has four gaps. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "x-perfect", text: "A model that makes no mistakes on its own data is the best model." },
    { id: "x-giant", text: "The larger the learning rate, the sooner the machine is done." },
    { id: "x-inputs", text: "Learning means changing the inputs until the answer fits." },
  ],
  blanks: [
    { id: "b1", prompt: "What is inside the machine, and what does it do when it learns?", answer: "g-knobs", ask: "Which card says what the error is for?" },
    { id: "b2", prompt: "In the first run, the error grew with every step. What went wrong?", answer: "g-descent", ask: "Which card talks about slopes and steps?" },
    { id: "b3", prompt: "The mouse goes left or right. How can a total of 3.7 become an answer?", answer: "g-kinds", ask: "Which card tells amounts and kinds apart?" },
    { id: "b4", prompt: "What do we have to do before we believe the 100%?", answer: "g-test", ask: "Which card talks about data the machine has never seen?" },
  ],
  solved: "Right 100% of the time on its practice trials, and nobody had checked it on new ones. You now know the questions to ask of any learning machine. The Checkpoint is next.",
};
