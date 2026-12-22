import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "F",
  title: "Why does nobody notice the light?",
  intro: "A light goes on, and two input neurons react strongly. The listening neurons deeper in the brain stay silent. The report has five gaps. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "x-more", text: "More input always means more response." },
    { id: "x-count", text: "As many neurons as inputs is always enough to see everything." },
    { id: "x-swap", text: "Two tables in a row can be swapped freely." },
    { id: "x-steps", text: "Only a long simulation can show how linked neurons end up." },
  ],
  blanks: [
    { id: "b1", prompt: "We draw the light as one arrow. What do its length and direction stand for?", answer: "f-vector", ask: "Which card explains how a list becomes an arrow?" },
    { id: "b2", prompt: "One listener has strong input and gives no response. How can that be?", answer: "f-dot", ask: "Which card talks about agreement, and about a right angle?" },
    { id: "b3", prompt: "Both listeners weigh the inputs in the same proportions. What does that cost us?", answer: "f-lost", ask: "Which card counts neurons that listen alike?" },
    { id: "b4", prompt: "Can we work out the light from the listeners alone?", answer: "f-undo", ask: "Which card says when a table can be run backwards?" },
    { id: "b5", prompt: "The listeners are linked in a loop. Will an echo in them die away?", answer: "f-fate", ask: "Which card tells the future from a few numbers?" },
  ],
  solved: "The light lies in the null space of the listeners. Nothing was broken. You can now draw activity as arrows, move it through tables and foresee where a loop ends. The Checkpoint is next.",
};
