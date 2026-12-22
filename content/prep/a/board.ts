import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "A",
  title: "What have you learned about brains?",
  intro: "The team wants a short report before you go on. Answer each question with a card from your board. Some cards are not yours: your assistant pinned them there.",
  decoys: [
    { id: "x-size", text: "A stronger push makes each spike bigger, so important news travels in tall spikes." },
    { id: "x-once", text: "Show each picture once. The first answer tells you exactly what was seen." },
    { id: "x-name", text: "A neuron that fires has seen its favourite thing, so one neuron is enough." },
  ],
  blanks: [
    { id: "b1", prompt: "The mouse turned left. Where should we look for the reason?", answer: "a-levels", ask: "Which card is about choosing where to look?" },
    { id: "b2", prompt: "What makes one of its neurons send a message?", answer: "a-spike", ask: "In your lab, did a harder push change the height of a spike, or something else?" },
    { id: "b3", prompt: "How do its neurons affect each other?", answer: "a-talk", ask: "Which card mentions what passes between two neurons?" },
    { id: "b4", prompt: "How can we find out how well the mouse sees a picture?", answer: "a-behaviour", ask: "If the same picture gets mixed answers, is one try enough?" },
    { id: "b5", prompt: "How can we find out what one of its neurons responds to?", answer: "a-tuning", ask: "If two tilts give the same count, can firing alone prove which was shown?" },
  ],
  solved: "Your report is ready. You know where to look, how neurons fire and talk, how to measure what an animal sees, and how to find what a neuron answers. The Checkpoint is next.",
};
