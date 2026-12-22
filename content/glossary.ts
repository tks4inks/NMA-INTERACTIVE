/** Every technical word in the open lessons, in plain English. Keys are lower case unless the word never is. */
export const glossary: Record<string, string> = {
  behaviour: "What an animal or person does, such as turning a wheel or pressing a button.",
  "calcium imaging": "A way to watch many neurons at once. The cells are made to glow brighter when they are active, and a microscope films them.",
  cell: "The smallest living building block of the body. Your brain contains many kinds.",
  channel: "A tiny gate in a cell's wall that lets charged particles through.",
  checkpoint: "The tasks at the end of a track that show you are ready to go on.",
  circuit: "A group of neurons connected to each other that do a job together.",
  contrast: "How strongly the dark and light parts of a picture differ. Low contrast looks faint.",
  "detection threshold": "The strength at which something is noticed half the time. This is about a person or animal, not a neuron's voltage.",
  EEG: "Short for electroencephalography. Sensors on the scalp pick up the combined electrical activity of huge numbers of neurons. It is fast but blurry.",
  excitation: "A message that pushes a neuron towards firing. A go message.",
  "firing rate": "How many spikes a neuron fires in one second.",
  fMRI: "Short for functional magnetic resonance imaging. A scanner that follows blood flow to show which brain areas are working harder. It covers the whole brain but is slow.",
  hypothesis: "A possible answer that a test could show to be wrong.",
  inhibition: "A message that holds a neuron back from firing. A stop message.",
  "level of organisation": "The scale you choose to look at, from molecules up to behaviour.",
  LFP: "Short for local field potential. The combined electrical hum of a neighbourhood of neurons, picked up by a thin wire inside the brain.",
  MEG: "Short for magnetoencephalography. Sensors around the head pick up the tiny magnetic fields that active neurons make. It is as fast as EEG.",
  millisecond: "A thousandth of a second, written ms. A spike lasts about one.",
  millivolt: "A thousandth of a volt, written mV. The voltages in neurons are measured in these.",
  molecule: "A tiny group of atoms joined together. Cells are built from molecules.",
  neuron: "A nerve cell that sends messages using quick electrical pulses.",
  neurotransmitter: "A chemical that carries a message from one neuron to the next.",
  "preferred stimulus": "The version of a picture, sound or touch that makes a neuron fire most.",
  "psychometric curve": "A graph of how often something is noticed at each strength.",
  resolution: "How fine a tool's detail is, in time or in space.",
  "resting voltage": "The low voltage a neuron sits at when nothing is pushing it, often near -70 millivolts.",
  spike: "The quick, full-size electrical pulse a neuron fires. Scientists also call it an action potential.",
  "spike recording": "Listening to single spikes with a very thin wire placed beside a neuron.",
  stimulus: "Anything shown, played or done to a person or animal to see how they respond.",
  synapse: "The meeting point where one neuron passes a message to another.",
  task: "What the animal or person does while you measure.",
  threshold: "The voltage at which a neuron fires a spike.",
  "tuning curve": "A graph of how much a neuron fires for each version of what you show it.",
  voltage: "The electrical push between two places, such as the two ends of a battery or the inside and outside of a cell.",
};

/** Finds an entry however the word is written: "Spikes", "spike" or "Tuning curve". */
export function define(word: string): { term: string; meaning: string } | undefined {
  for (const form of [word, word.toLowerCase(), word.toLowerCase().replace(/s$/, "")]) {
    const meaning = glossary[form];
    if (meaning) return { term: form, meaning };
  }
  return undefined;
}
