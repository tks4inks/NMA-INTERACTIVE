/**
 * Typical speed (seconds) and detail (millimetres) of each tool. These are rough, rounded values:
 * real figures vary a lot with the equipment, and the chart says so.
 */
export const tools = [
  { id: "spikes", name: "Spike recording", seconds: 0.001, mm: 0.02, surgery: true, about: "A very thin wire beside a neuron" },
  { id: "lfp", name: "LFP", seconds: 0.004, mm: 0.5, surgery: true, about: "The hum of a neighbourhood of neurons" },
  { id: "calcium", name: "Calcium imaging", seconds: 0.2, mm: 0.01, surgery: true, about: "Cells made to glow when active" },
  { id: "eeg", name: "EEG", seconds: 0.002, mm: 40, surgery: false, about: "Sensors on the scalp" },
  { id: "meg", name: "MEG", seconds: 0.002, mm: 10, surgery: false, about: "Magnetic sensors around the head" },
  { id: "fmri", name: "fMRI", seconds: 2, mm: 3, surgery: false, about: "A scanner that follows blood flow" },
] as const;
export type ToolId = (typeof tools)[number]["id"];

export const missions: { text: string; needs: string; fits: ToolId[]; ask: Record<ToolId, string> }[] = [
  {
    text: "Catch every spike from one mouse neuron.",
    needs: "Very fast. One cell. Surgery is approved.",
    fits: ["spikes"],
    ask: {
      spikes: "",
      lfp: "It is fast. Does it hear one cell, or a whole neighbourhood?",
      calcium: "It sees single cells. Is its glow quick enough to separate every spike?",
      eeg: "It is fast. Can a sensor on the scalp hear one cell?",
      meg: "It is fast. Can it pick out one cell from outside the head?",
      fmri: "A spike lasts a thousandth of a second. How often does this tool look?",
    },
  },
  {
    text: "Find which areas a healthy adult uses to look at faces.",
    needs: "A map of the whole brain. No surgery. Slow is fine.",
    fits: ["fmri"],
    ask: {
      spikes: "What would a healthy adult have to go through for this?",
      lfp: "Where would the wire have to go?",
      calcium: "Would a healthy adult's neurons have been made to glow?",
      eeg: "It needs no surgery. How sharp is its map?",
      meg: "It needs no surgery. Is there a tool with a sharper map, if slow is fine?",
      fmri: "",
    },
  },
  {
    text: "Time how quickly a healthy adult's brain reacts to a flash.",
    needs: "Split-second timing. No surgery. A blurry map is fine.",
    fits: ["eeg", "meg"],
    ask: {
      spikes: "It is fast enough. What about surgery?",
      lfp: "It is fast enough. Where would the wire have to go?",
      calcium: "Would a healthy adult's neurons have been made to glow?",
      eeg: "",
      meg: "",
      fmri: "Blood takes seconds to respond. Can it time a split second?",
    },
  },
  {
    text: "Watch the same 300 mouse neurons for a month.",
    needs: "Many cells, told apart, and found again each day. Surgery is approved.",
    fits: ["calcium"],
    ask: {
      spikes: "It hears single cells. Would a wire stay beside the same 300 for a month?",
      lfp: "Can you tell one cell from another in a hum?",
      calcium: "",
      eeg: "Can sensors on the scalp tell 300 cells apart?",
      meg: "Can it tell 300 cells apart from outside the head?",
      fmri: "How many cells does one dot of its picture blend together?",
    },
  },
  {
    text: "Follow the shared electrical rhythm of one small spot in a mouse's brain.",
    needs: "Fast. A small neighbourhood, not single cells. Surgery is approved.",
    fits: ["lfp"],
    ask: {
      spikes: "It hears single cells. Is the mission about one cell, or the group's rhythm?",
      lfp: "",
      calcium: "Does it pick up an electrical rhythm, or a slow glow?",
      eeg: "It hears rhythms. Can it narrow them down to one small spot?",
      meg: "It hears rhythms. Can it narrow them down to one small spot?",
      fmri: "Is it quick enough to follow a rhythm?",
    },
  },
];
