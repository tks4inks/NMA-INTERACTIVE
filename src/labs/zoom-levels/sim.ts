export const zooms = ["Molecule", "Cell", "Circuit", "Brain", "Behaviour"] as const;

/** The team's questions, each with the zoom that could answer it, and a question back for a poor fit. */
export const questions = [
  { text: "How does this tiny gate open and close?", zoom: 0, ask: "Can you see a single gate at this zoom?" },
  { text: "Does the mouse choose better after a rest?", zoom: 4, ask: "Can you see a mouse making a choice here?" },
  { text: "How often does this one neuron fire?", zoom: 1, ask: "Can you pick out one whole neuron here?" },
  { text: "Which area is busiest while the mouse looks?", zoom: 3, ask: "Can you compare whole areas from here?" },
  { text: "How do these linked neurons pass a signal around?", zoom: 2, ask: "Can you see a group of cells and their links here?" },
];
