import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c05-1", title: "Why does the same neuron tick or stutter?", minutes: 25, nmaSource: ["W2D4_T1"], needsLessons: ["E7", "C11"],
    question: "Why does the same neuron tick or stutter?",
    scene: "In a dish, a neuron gets a steady current and ticks like a clock. Back in the living brain, a neuron of the same type stutters. \"They must be different kinds of cell,\" your assistant decides. You have a model neuron on your desk, with two sliders: how strong its input is on average, and how much that input wobbles.",
    predict: {
      prompt: "The average push is too weak to reach the threshold. Can the neuron still fire?",
      options: [
        no("No. Below the threshold is below the threshold.", "average-must-cross", "Does the voltage always sit at its average?"),
        yes("Yes, if the input wobbles enough.", "What would its rhythm be like?"),
        no("Yes, if you wait. The input adds up in the end.", "adds-for-ever", "What does the leak do in the meantime?"),
      ],
      hints: hints("Must a wave be high on average to wash over a wall?", "Average waves may stay below it, and a few higher ones don't.", "A short player on a trampoline can touch the ceiling now and then.", "This is a guess, so any answer lets you continue. In the lab, you will set both the push and the wobble."),
    },
    lab: {
      lab: "tick-or-stutter", goal: ["solved", 3],
      task: "One second in the life of a leaky model neuron. It fires at 20 millivolts above rest, and starts again from rest. An irregularity of 0 is a clock. Around 1, it is as random as raindrops.",
      hints: hints("Who carries the voltage over the line: the push, or the wobble?", "Without noise, the voltage levels off at the size of the push. With noise, it trembles around that level.", "A full bus runs over at every stop. A half-full one does so only on odd days.", "First: 20.5. Second: a push of 15 with noise of 4. Third: a push of 21.5 with noise of 1."),
    },
    confront: { finding: "Below a push of 20.5, the neuron never fired without noise. With noise, a push of 15 gave spikes at odd moments. Above the threshold, it ticked.", ask: "Do the neuron in the dish and the one in the brain have to be different cells?" },
    explain: {
      ask: "Why can the same neuron tick on one day and stutter on another?",
      keyIdeas: ["A push above the threshold carries it over every time", "Below the threshold, only lucky wobbles do", "Luck makes the waits uneven", "The leak keeps small inputs from piling up"],
      sample: "If the push is strong, the voltage climbs to the threshold in the same time again and again, so it ticks. If the push is too weak, it hovers below the line. Then it takes a lucky kick to fire, and luck has no rhythm.",
    },
    name: {
      term: "Leaky integrate-and-fire model",
      meaning: "The bucket from Case 1, in millivolts: it adds up input, leaks, fires and resets. [[Irregularity]] is the spread of the waits divided by their mean. A real cell also has a shape and many channels, and this model leaves them out.",
      equation: {
        spoken: "The voltage changes by the leak plus the push, divided by the time constant.",
        numbers: "At rest with a push of 20: (0 + 20) ÷ 10 = 2 mV per ms",
        parts: [{ show: "dV/dt", means: "How fast the voltage changes." }, "= (−", { show: "V", means: "How far it is above rest." }, "+", { show: "I", means: "The push from the input.", lab: "Average push" }, ") ÷", { show: "τ", means: "The time constant: how slowly the cell reacts." }],
        code: "v = v + dt * (-v + push) / tau",
      },
    },
    transfer: {
      prompt: "In many brain areas, neurons get strong go input and strong stop input that nearly cancel. How will they fire?",
      options: [
        no("Not at all, since the input cancels.", "cancel-means-silent", "Does the wobble cancel too?"),
        yes("Irregularly, on lucky wobbles.", "What would happen if the stop input failed?"),
        no("Like a clock, since both are strong.", "strong-means-regular", "What is the average push, once they cancel?"),
      ],
      hints: hints("What is left, when two noisy inputs cancel on average?", "The average is small, and the wobble is still there.", "Two strong teams pull a rope. It hardly moves, but it jerks all the time.", "A small push and much noise: irregular firing. Many researchers think that this explains the stutter in the brain."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Complete the neuron. Each millisecond, the voltage v, counted from rest, changes by (−v + push) / tau, plus a kick. Fill in the leak and the push.",
      starter: "import numpy as np\nrng = np.random.default_rng(5)\npush, noise, tau = 15, 1.8, 10\nv = 0\nspikes = []\nfor t in range(20000):\n    v = v + ___ + noise * rng.normal()\n    if v >= 20:\n        spikes.append(t)\n        v = 0\nwaits = np.diff(spikes)\nirregular = np.std(waits) / np.mean(waits)\nprint(len(spikes) / 20, irregular)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(5)\npush, noise, tau = 15, 1.8, 10\nv = 0\nspikes = []\nfor t in range(20000):\n    v = v + (-v + push) / tau + noise * rng.normal()\n    if v >= 20:\n        spikes.append(t)\n        v = 0\nwaits = np.diff(spikes)\nirregular = np.std(waits) / np.mean(waits)\nprint(len(spikes) / 20, irregular)\n",
      notes: { "waits = np.diff(spikes)": "The gaps between one spike and the next.", "irregular = np.std(waits) / np.mean(waits)": "0 for a clock, about 1 for raindrops." },
      tests: [
        { name: "It fires, and not like a clock", code: "assert 100 < len(spikes) < 800 and 0.4 < irregular < 1.2", ask: "Does the leak pull v back towards 0?" },
        { name: "Without a threshold, v would hover near the push", code: "assert -30 < v < 20", ask: "Is the whole change divided by tau?" },
      ],
      hints: hints("Which two forces act on the voltage?", "The leak: −v. The push: +push. Both are divided by tau.", "For tea in a cold room: temp = temp + (-temp + room) / tau.", "The gap is (-v + push) / tau"),
    }],
    clue: ["c5-noise", "Noise near the threshold makes firing irregular. A strong push makes the same neuron tick."],
  }),
  lesson({
    id: "c05-2", title: "Do neurons that share input fire together?", minutes: 20, nmaSource: ["W2D4_T2"], needsLessons: ["D1", "F4"],
    question: "Do neurons that share input fire together?",
    scene: "Two neurons in the recording often fire at the same moment. Your assistant draws a thick line between them on the brain map. \"Connected! Case closed.\" You think of two strangers who open their umbrellas at the same moment, on opposite sides of a street.",
    predict: {
      prompt: "Two unconnected neurons share half of their noisy input. How strongly will their spikes agree?",
      options: [
        no("Not at all. They aren't connected.", "together-means-wired", "Why did the two strangers open their umbrellas?"),
        no("By half. What goes in comes out.", "all-comes-through", "Does a neuron pass on everything that happens below its threshold?"),
        yes("Somewhat, and by less than half.", "Where does the rest get lost?"),
      ],
      hints: hints("Is there another reason to act at the same time, besides talking to each other?", "Both hear a common source. But a neuron only shows what gets over its threshold.", "Two people watch one film. They laugh together often, but not at every joke.", "This is a guess, so any answer lets you continue. In the lab, you will choose how much they share."),
    },
    lab: {
      lab: "shared-input", goal: ["solved", 3],
      task: "Two neurons, two rows of spikes, and no wire between them. Choose how much of their noisy input is the same. An agreement of 0 is none, and 1 is perfect.",
      hints: hints("What do they have in common?", "Only the shared part of the input. The rest is each cell's own.", "Two radios on the same station play the same song, even in different houses.", "First: 50%. Second: 80%. Third: a push of 21 at 80%."),
    },
    confront: { finding: "With half of the input shared, the spikes agreed by 0.36. With 80%, it was 0.6. There was never a wire between the two cells.", ask: "What would you erase from your assistant's brain map?" },
    explain: {
      ask: "Why can two neurons fire together without a connection? Why does less agreement come out than went in?",
      keyIdeas: ["A shared source can drive both", "Spikes only show what crosses the threshold", "The cells' own noise blurs the rest", "So agreement alone doesn't show who talks to whom"],
      sample: "If both cells hear the same thing, they will often fire at the same time. But a neuron stays silent about everything below its threshold, so part of the agreement is lost. When I see two cells fire together, I should first ask if something else drives both.",
    },
    name: {
      term: "Correlation",
      meaning: "A number from −1 to 1 that says how closely two lists rise and fall together. Two dancers who follow the same music move together. But dancers can also watch each other, and the number doesn't tell you which it is.",
      equation: {
        spoken: "Multiply the two cells' distances from their means, average that, and divide by both spreads.",
        numbers: "If both always move by 1 spread together: 1 ÷ (1 × 1) = 1",
        parts: [{ show: "r", means: "The correlation, from −1 to 1." }, "= mean of", { show: "dx × dy", means: "How far each cell is from its mean, multiplied.", lab: "Input that both cells share" }, "÷ (", { show: "σ_x", means: "The spread of the first cell." }, "×", { show: "σ_y", means: "The spread of the second cell." }, ")"],
        code: "r = np.corrcoef(a, b)[0, 1]",
      },
    },
    transfer: {
      prompt: "Ice cream sales and sunburn rise and fall together. What is the most likely reason?",
      options: [
        no("Ice cream causes sunburn.", "together-means-wired", "What would happen to sunburn in winter, if you gave away free ice cream?"),
        yes("Sunny weather drives both.", "What plays the sun, in the case of two neurons?"),
        no("It is pure chance.", "correlation-is-chance", "Would chance do it again, year after year?"),
      ],
      hints: hints("Is there a third thing that both depend on?", "In the lab, it was the shared input.", "Two lamps go out at once. Look at the fuse.", "Sun sells ice cream and burns skin. A shared source, no wire."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Make two noisy inputs that share a part c. a is √(1 − c) times own1, plus √c times common. b is the same with own2. Then store their correlation in r, using np.corrcoef(a, b)[0, 1].",
      starter: "import numpy as np\nrng = np.random.default_rng(7)\nown1, own2, common = rng.normal(size=(3, 50000))\nc = 0.5\n",
      solution: "import numpy as np\nrng = np.random.default_rng(7)\nown1, own2, common = rng.normal(size=(3, 50000))\nc = 0.5\na = np.sqrt(1 - c) * own1 + np.sqrt(c) * common\nb = np.sqrt(1 - c) * own2 + np.sqrt(c) * common\nr = np.corrcoef(a, b)[0, 1]\nprint(r)\n",
      tests: [
        { name: "The two inputs agree by about 0.5", code: "assert abs(r - 0.5) < 0.02", ask: "Is it the square root of c that multiplies the common part?" },
        { name: "Each input still has a spread of 1", code: "import numpy as np\nassert abs(np.std(a) - 1) < 0.02 and abs(np.std(b) - 1) < 0.02", ask: "Does each cell's own part get √(1 − c)?" },
      ],
      hints: hints("What are the two parts of each input?", "Its own noise and the common noise, each with its own weight.", "For 20% shared tea in two cups: cup1 = 0.8 * mine + 0.2 * pot.", "a = np.sqrt(1 - c) * own1 + np.sqrt(c) * common. The same for b with own2. Then r = np.corrcoef(a, b)[0, 1]."),
    }],
    clue: ["c5-shared", "Shared input is passed on only in part. Two neurons that fire together need not be connected."],
  }),
  lesson({
    id: "c05-3", title: "Is every message equally loud?", minutes: 20, nmaSource: ["W2D4_T3"], needsLessons: ["A3", "B6"],
    question: "Is every message equally loud?",
    scene: "One neuron talks to the next through a synapse. In your model, that is one number: the weight. Your assistant likes it that way. \"A wire is a wire.\" Then you see a recording. The same neuron sends ten equal spikes in a row, and the answers get smaller and smaller. At the next synapse, they grow.",
    predict: {
      prompt: "A synapse has a store of small packets, and each spike uses up some of them. What happens to ten quick spikes?",
      options: [
        no("All ten arrive equally strong.", "synapse-is-wire", "Can a shop sell the same number of loaves all day, if the oven is slow?"),
        yes("The later ones arrive weaker.", "What if the spikes come slowly?"),
        no("The synapse breaks.", "tired-is-broken", "What happens to the store during a rest?"),
      ],
      hints: hints("What if the store is used faster than it is filled?", "Each spike finds fewer packets than the one before.", "Spray a perfume bottle ten times fast, and then ten times with a pause in between.", "This is a guess, so any answer lets you continue. In the lab, you will try a tiring synapse and a growing one."),
    },
    lab: {
      lab: "ten-messages", goal: ["solved", 3],
      task: "Ten equal spikes arrive, one after another. The bars show how large a message the synapse makes of each, compared with the first. Choose the synapse, and how fast the spikes come.",
      hints: hints("How long does the synapse have to recover?", "At 10 spikes a second, only 100 milliseconds pass between two of them.", "A sprinter who rests runs the same time again. One who doesn't gets slower.", "First: the tiring one at 9. Second: the growing one at 10. Third: the tiring one at 1."),
    },
    confront: { finding: "At 9 spikes a second, the tiring synapse was down to less than half. The growing one more than tripled. At 1 spike a second, the tiring one was as good as new.", ask: "What does a synapse seem to remember?" },
    explain: {
      ask: "Why isn't a synapse a fixed wire? What could it be good for that it changes within a second?",
      keyIdeas: ["Packets run out, and refill slowly", "Calcium left over from the last spike makes the next message larger", "So the message depends on the recent past", "A tiring synapse reports news, a growing one reports persistence"],
      sample: "A synapse has a store that empties and refills. After many quick spikes, it has little left. Other synapses warm up instead. So the same spike can say more or less, depending on what came before. The tiring kind shouts at the start of something, and the growing kind waits until it lasts.",
    },
    name: {
      term: "Short-term plasticity",
      meaning: "A synapse that changes for a moment, because of its own recent activity. Getting weaker is called depression, and getting stronger is called facilitation. It is like a voice that goes hoarse or warms up. But a voice belongs to one speaker. One neuron can have hoarse synapses onto one cell, and warming ones onto another.",
    },
    transfer: {
      prompt: "You walk into a room and smell coffee. After a few minutes, you don't notice it any more. Which synapse could play a part?",
      options: [
        yes("One that tires.", "What would make you notice it again?"),
        no("One that grows.", "growth-means-notice", "Would you notice the smell more and more?"),
        no("Neither. The coffee is gone.", "world-changed", "What would somebody say who walks in right now?"),
      ],
      hints: hints("Does the message get smaller or larger, while the smell stays?", "It gets smaller. Which synapse did that?", "The tiring synapse was loud at the first spike only.", "One that tires. Real getting-used-to has other causes too, so this is only a part."),
    },
    code: [{
      level: "write", packages: [],
      task: "A tiring synapse starts with left = 1. For each of 10 spikes: add the message, half of what is left, to sizes, and take it away from left. Then a share of the empty part refills: left = left + 0.3 * (1 - left).",
      starter: "left = 1.0\nsizes = []\n",
      solution: "left = 1.0\nsizes = []\nfor k in range(10):\n    size = 0.5 * left\n    sizes.append(size)\n    left = left - size\n    left = left + 0.3 * (1 - left)\nprint(sizes)\n",
      tests: [
        { name: "The first message is half the store", code: "assert len(sizes) == 10 and abs(sizes[0] - 0.5) < 1e-9", ask: "Is the message half of what is left?" },
        { name: "The messages shrink, and then level off", code: "assert abs(sizes[1] - 0.325) < 1e-9 and abs(sizes[9] - sizes[8]) < 0.001", ask: "Do you take the message away first, and refill afterwards?" },
      ],
      hints: hints("What are the three things that happen at each spike?", "Send, empty, refill.", "For a jar of sweets: eat = 0.5 * jar, jar = jar - eat, jar = jar + 0.3 * (1 - jar).", "for k in range(10): size = 0.5 * left, then sizes.append(size), left = left - size, and left = left + 0.3 * (1 - left)."),
    }],
    clue: ["c5-synapse", "Synapses remember recent activity. Some tire, and some grow stronger, within a second."],
  }),
];

const cold = [
  lesson({
    id: "c05-cold1", title: "Does it matter who fires first?", minutes: 20, nmaSource: ["W2D4_T4"], needsLessons: ["A3", "B6"],
    question: "Does it matter who fires first?",
    scene: "The last lab was about seconds. But you still remember things from years ago. So some synapses must change for good. \"Easy,\" says your assistant. \"Cells that fire together, wire together.\" You look at the data of an old experiment. In half of the cases, the two cells fired nearly together, and the synapse got weaker.",
    predict: {
      prompt: "An input fires 10 milliseconds after the cell has fired. What will happen to the synapse, if this repeats 60 times?",
      options: [
        no("It gets stronger, since they fire together.", "together-always-strengthens", "Can the input have caused the spike, if it came afterwards?"),
        yes("It gets weaker.", "And if the input comes 10 milliseconds before?"),
        no("Nothing. Order doesn't matter to a cell.", "order-is-nothing", "How would you teach a dog that a bell means food?"),
      ],
      hints: hints("Did this input help to make the spike?", "It came too late. A cell could turn such an input down.", "You thank the friend who pushed the car before it started, not the one who came after.", "This is a guess, so any answer lets you continue. In the lab, you will choose the order."),
    },
    lab: {
      lab: "who-was-first", goal: ["solved", 3],
      task: "One input and one cell fire a pair of spikes, again and again. You choose who goes first, and by how much. The chart shows how the synapse has changed in the end.",
      hints: hints("Which side of the chart is for an input that comes first?", "The right side. The closer the two spikes are, the larger the change.", "Touch a hot pan, and you learn at once. If it hurt an hour later, you wouldn't.", "First: 5 milliseconds. Second: −5. Third: 60."),
    },
    confront: { finding: "Input first: up to 37% stronger. Cell first: up to 39% weaker. With 60 milliseconds between them, almost nothing happened.", ask: "What does this rule seem to ask about each input?" },
    explain: {
      ask: "What is missing from \"cells that fire together wire together\"?",
      keyIdeas: ["The order counts, not only the closeness", "An input that comes before may have helped", "An input that comes after can't have helped", "Far apart, nothing changes"],
      sample: "It isn't enough that both fire. If the input comes a moment before the cell, it gets stronger, as if it had helped. If it comes a moment after, it gets weaker. So the synapse goes by order, a little like cause and effect.",
    },
    name: {
      term: "Spike-timing dependent plasticity",
      meaning: "A lasting change of a synapse that depends on which spike came first, and by how many milliseconds. It is like giving credit to whoever spoke right before the good idea. But whoever spoke first need not have caused it. The rule can be fooled. How much it matters in a living brain, we don't know for sure.",
    },
    transfer: {
      prompt: "Ten inputs always fire together, shortly before the cell. A hundred others fire at random times. What will this rule do, over a long time?",
      options: [
        yes("Strengthen the ten, and weaken most of the others.", "What does the cell respond to, once that has happened?"),
        no("Strengthen all of them.", "together-always-strengthens", "How often does a random input come a moment before, and how often a moment after?"),
        no("Weaken the ten. They tire.", "tiring-is-forgetting", "Which of the two kinds of change lasts?"),
      ],
      hints: hints("Who comes a moment before the cell, time after time?", "The ten, because together they make the cell fire.", "If ten friends always shout together, you turn to them.", "The ten get stronger. Random inputs come before and after equally often, and here, weakening is a bit larger."),
    },
    clue: ["c5-order", "Order matters: an input that comes a moment before the spike grows, and one that comes after shrinks."],
  }),
];

export const c05 = {
  number: 5,
  lessons,
  cold,
  board: {
    track: "5",
    title: "Can you build a neuron?",
    intro: "Your assistant wants to sell your model neuron as \"a complete brain cell\". Before that happens, answer three questions from a sharp customer. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x5-wire", text: "Two neurons that fire together must be connected." },
      { id: "x5-fixed", text: "A synapse is a wire with a fixed strength." },
      { id: "x5-sum", text: "A neuron adds up its input for ever." },
    ],
    blanks: [
      { id: "b1", prompt: "It ticks here and stutters there. Is it broken?", answer: "c5-noise", ask: "Which card explains two rhythms with one cell?" },
      { id: "b2", prompt: "These two fire together. Did you wire them up?", answer: "c5-shared", ask: "Which card has a source for both?" },
      { id: "b3", prompt: "Why do its messages get weaker?", answer: "c5-synapse", ask: "Which card has a memory of the last second?" },
    ],
    solved: "The customer is impressed, and buys nothing. But you now have a neuron with a threshold, noise, neighbours and moody synapses. Next, you put a whole crowd of them together.",
  },
  report: project({
    id: "c05-report", title: "My model of a recorded neuron", minutes: 20, nmaSource: [], figure: "c05",
    question: "How close can a simple model come to a recorded cell, and what does it miss?",
    beats: [
      { kind: "scene", text: "Your page compares a recorded neuron, here a simulated one, with a leaky model neuron that was tuned to it. The model's average push is 13, and its noise is 6. The rates match nicely. Now look at the waits: the recorded cell has more very short ones and more very long ones." },
      { kind: "explain", ask: "Where does the model match the recorded cell, and which part of the model makes that happen?", keyIdeas: ["Both fire about 18 times a second", "Both are irregular", "The push is below the threshold, so noise makes the spikes"], sample: "Both cells fire about 18 times a second and at odd moments. In my model, the push alone is too weak, and lucky kicks do the rest. That gives the same rate and nearly the same stutter." },
      { kind: "explain", ask: "What does the model still get wrong, and what might be missing from it?", keyIdeas: ["The recorded cell is more irregular", "Long pauses are missing from the model", "Its input may change over time, or it may have states", "A match in the rate doesn't prove the mechanism"], sample: "The real cell pauses for longer than my model ever does. Maybe its input comes and goes, and my input is always the same. So the rate fits, but I can't claim that this is how the cell works." },
      { kind: "clue", clueId: "c5-page", text: "I can tune a model neuron to a recorded one, and say what the model still gets wrong." },
    ],
  }),
  misconceptions: {
    "average-must-cross": { belief: "If the average push is below the threshold, a neuron stays silent.", tempting: "Below is below.", counterexample: "With a push of 15 and some noise, it fired at odd moments." },
    "adds-for-ever": { belief: "A neuron adds up its input for ever.", tempting: "Adding is what it does.", counterexample: "Without noise, a push of 20 never made it fire, because the leak kept pace." },
    "cancel-means-silent": { belief: "Go and stop input that cancel leave a neuron silent.", tempting: "The sum is zero.", counterexample: "The averages cancel. The wobble stays, and makes it fire." },
    "strong-means-regular": { belief: "Strong inputs always make regular firing.", tempting: "A strong push did it in the lab.", counterexample: "If strong go and stop input cancel, only noise is left." },
    "together-means-wired": { belief: "Neurons that fire together are connected.", tempting: "It is the simplest story.", counterexample: "The two cells in the lab had no wire, and still agreed by 0.6." },
    "all-comes-through": { belief: "A neuron passes on all that its input has in common with others.", tempting: "What goes in should come out.", counterexample: "0.8 went in, and about 0.6 came out." },
    "correlation-is-chance": { belief: "Things that rise together without causing each other do so by chance.", tempting: "No cause sounds like luck.", counterexample: "The sun drives both ice cream and sunburn, every summer." },
    "synapse-is-wire": { belief: "A synapse is a wire of fixed strength.", tempting: "Many models draw it that way.", counterexample: "Ten equal spikes gave ten different messages." },
    "tired-is-broken": { belief: "A synapse that weakens is damaged.", tempting: "Things that get weaker often are.", counterexample: "At one spike a second, it was as good as new." },
    "growth-means-notice": { belief: "A growing synapse explains why you stop noticing things.", tempting: "Growth sounds like getting used to something.", counterexample: "Its messages get larger, so you would notice more." },
    "world-changed": { belief: "If you stop noticing something, it is gone.", tempting: "Your senses feel like a window.", counterexample: "Anyone who walks in smells the coffee at once." },
    "together-always-strengthens": { belief: "Whatever fires together gets wired together.", tempting: "It rhymes.", counterexample: "With the input 5 milliseconds late, the synapse got 39% weaker." },
    "order-is-nothing": { belief: "For a synapse, order doesn't matter.", tempting: "A few milliseconds sound like nothing.", counterexample: "The same pair of spikes, swapped, turned growth into shrinking." },
    "tiring-is-forgetting": { belief: "A tired synapse has lost its memory for good.", tempting: "Both are called plasticity.", counterexample: "Tiring lasts about a second. The change by order lasts." },
  },
  words: {
    "leaky integrate-and-fire model": "A model neuron that adds up its input, leaks, fires at a threshold and starts again.",
    irregularity: "How uneven the waits between spikes are: their spread divided by their mean. Also called the coefficient of variation.",
    correlation: "A number from −1 to 1 that says how closely two lists rise and fall together.",
    "dx × dy": "Two distances from the mean, multiplied. It is above 0 when both are on the same side.",
    "σ_x": "The spread of the first list.",
    "σ_y": "The spread of the second list.",
    "short-term plasticity": "A change in a synapse that lasts for about a second, caused by its own recent activity.",
    "spike-timing dependent plasticity": "A lasting change in a synapse that depends on which of two cells fired first.",
  },
};
