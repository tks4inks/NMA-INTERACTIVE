import type { BoardInput } from "../../../src/engine/schema";

export const board: BoardInput = {
  track: "D",
  title: "Is the new finding real, or luck?",
  intro: "The assistant found a neuron that seems to love Tuesdays, and has written a report about it. The team wants five answers before it goes any further. Some cards belong to the assistant, and they are mistaken.",
  decoys: [
    { id: "x-fair", text: "If the chances are fair, small samples come out even." },
    { id: "x-height", text: "The height of a bell curve is the chance of that value." },
    { id: "x-flip", text: "The chance of A given B is the same as the chance of B given A." },
    { id: "x-proof", text: "The story with the best score has been proved true." },
  ],
  blanks: [
    { id: "b1", prompt: "One Tuesday had 90 spikes and the others about 10. Why is the average misleading?", answer: "d-typical", ask: "Which card compares the mean with the median?" },
    { id: "b2", prompt: "There are only four Tuesdays in the data. Why does that worry us?", answer: "d-lumpy", ask: "What did 20 draws look like in the lab, although every chance was equal?" },
    { id: "b3", prompt: "Which kind of model suits the number of spikes in a day?", answer: "d-counts", ask: "Is there a fixed number of tries behind a spike count?" },
    { id: "b4", prompt: "The Tuesday story explains the data best of all we tried. What can we say?", answer: "d-story", ask: "Which card talks about scoring stories?" },
    { id: "b5", prompt: "Very few neurons know what day it is. How should that change our belief?", answer: "d-bayes", ask: "Which card says that what was common beforehand matters?" },
  ],
  solved: "The Tuesday neuron goes back in the drawer until there is more data. You can describe data, expect luck, choose a model, score it and update a belief. The Checkpoint is next.",
};
