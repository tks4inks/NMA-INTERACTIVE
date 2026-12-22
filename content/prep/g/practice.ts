import type { Generator } from "../../../src/engine/practice";
import { int, pick } from "../../../src/engine/random";
import { hints } from "../../build";
import { make, num, which, write } from "../exercises";

const minus = (n: number) => String(n).replace("-", "−");
const list = (v: readonly number[]) => v.map(minus).join(", ");
/** Whole numbers a python list can hold. */
const python = (v: readonly number[]) => `np.array([${v.join(", ")}])`;

export const practice: Generator[] = [
  // G1. A guess with knobs
  make("G1", "predict", (rng) => {
    const [w1, w2, x1, x2] = [int(rng, 2, 6), -int(rng, 1, 4), int(rng, 1, 6), int(rng, 1, 5)];
    const p = w1 * x1 + w2 * x2;
    return num(`A machine has the weights ${w1} and ${minus(w2)}. The inputs are ${x1} and ${x2}. What does it predict?`, p, "", "Which number goes with which weight?",
      [[w1 * x1 - w2 * x2, "What does the minus sign of the second weight do?"], [w1 + w2 + x1 + x2, "Do you add an input to its weight, or multiply them?"], [w1 * x2 + w2 * x1, "Which input belongs to the first weight?"]],
      hints("How do an input and its weight go together?", "Multiply each input by its own weight. Then add.", "Weights 2 and −1, inputs 3 and 4: 6 − 4 = 2.", `${w1} × ${x1} = ${w1 * x1}, and ${minus(w2)} × ${x2} = ${minus(w2 * x2)}. Together: ${minus(p)}.`));
  }),
  make("G1", "error", (rng) => {
    const [a, b] = pick(rng, [[1, 3], [2, 4], [1, 5], [3, 5], [2, 6], [1, 1], [4, 6], [3, 7]] as const);
    const truth = [int(rng, 3, 20), int(rng, 3, 20)] as const;
    const guess = [truth[0] + a, truth[1] - b] as const;
    const mse = (a * a + b * b) / 2;
    return num(`A machine predicts ${list(guess)}. The truth is ${list(truth)}. What is the mean squared error?`, mse, "", "What do you do to each miss before you take the mean?",
      [[(a + b) / 2, "Did you square the misses?"], [a * a + b * b, "That is the sum. How many misses were there?"], [(a - b) / 2, "Can one miss cancel another?"]],
      hints("How far off was each guess?", "Square both misses. Then take their mean.", "Misses 1 and 3: (1 + 9) ÷ 2 = 5.", `The misses are ${a} and ${minus(-b)}. (${a * a} + ${b * b}) ÷ 2 = ${mse}.`));
  }),
  make("G1", "which-changes", (rng) => {
    const [thing, input, answer] = pick(rng, [["how fast a cell fires", "the brightness of a lamp", "the spikes that were counted"], ["how long a mouse sleeps", "the hours it ran", "the hours it slept"], ["how loud a sound seems", "the strength of the sound", "the rating that people gave"], ["how fast a wheel turns", "the size of a treat", "the speed that was measured"]] as const);
    return which(rng, `A machine learns to predict ${thing} from ${input}. What changes while it learns?`, ["Its weight", "What decides which way it changes?"],
      [[`${input[0]!.toUpperCase()}${input.slice(1)}`, "Is that inside the machine, or out in the world?"], [`${answer[0]!.toUpperCase()}${answer.slice(1)}`, "Can a machine change what was measured?"], ["All of them", "Which of these numbers does the machine own?"]],
      hints("Which number belongs to the machine itself?", "The data stays as it was measured.", "On a sound desk, you turn the knobs. The music comes in as it is.", "Only the weight changes. The inputs and the true answers are data."));
  }),
  make("G1", "write", (rng) => {
    const X = Array.from({ length: 3 }, () => [int(rng, 0, 5), int(rng, 0, 5)]);
    const w = [int(rng, 1, 4), -int(rng, 1, 4)];
    const y = X.map((r) => r[0]! * w[0]! + r[1]! * w[1]! + int(rng, 1, 3));
    const start = `import numpy as np\nX = np.array([${X.map((r) => `[${r.join(", ")}]`).join(", ")}])\ny = ${python(y)}\nw = ${python(w)}\n`;
    return write("X, y and w are ready. Store the machine's guesses in prediction. Then store the mean squared error in error.", {
      packages: ["numpy"], starter: start, solution: `${start}prediction = X @ w\nerror = np.mean((prediction - y) ** 2)\n`,
      tests: [{ name: "prediction is right", code: "import numpy as np\nassert np.allclose(prediction, X @ w)", ask: "Which sign takes the dot product of every row with w?" }, { name: "error is right", code: "import numpy as np\nassert abs(error - np.mean((X @ w - y) ** 2)) < 1e-9", ask: "Did you subtract y, square, and then take the mean?" }],
    }, hints("What are the two steps?", "Predict with X @ w. Then compare with y.", "np.mean((guess - truth) ** 2) is a mean squared error.", "prediction = X @ w, then error = np.mean((prediction - y) ** 2)"));
  }, true),

  // G2. Downhill in fog
  make("G2", "step", (rng) => {
    const slope = pick(rng, [-30, -20, -10, 10, 20, 30]);
    const tenth = int(rng, 1, 5);
    const w = int(rng, 2, 9);
    const next = w - (tenth * slope) / 10;
    return num(`The weight is ${w}, the slope of the error is ${minus(slope)}, and the learning rate is 0.${tenth}. What is the weight after one step?`, next, "", "Which way does the step go, compared with the slope?",
      [[w + (tenth * slope) / 10, "Is that uphill or downhill?"], [w - slope, "Where is the learning rate?"], [-(tenth * slope) / 10, "That is the step. Where did it start from?"]],
      hints("How long is the step, and which way does it go?", "Weight, minus learning rate times slope.", "Weight 5, slope 10, rate 0.1: 5 − 1 = 4.", `${w} − 0.${tenth} × ${minus(slope)} = ${minus(next)}.`));
  }),
  make("G2", "direction", (rng) => {
    const up = rng() < 0.5;
    const slope = int(rng, 2, 40) / 2;
    return which(rng, `At the present weight, the slope of the error is ${up ? "" : "−"}${slope}. Which way should the weight go?`, [up ? "Down: a smaller weight" : "Up: a larger weight", "And if the slope were 0?"],
      [["Up: a larger weight", "Would the error rise or fall that way?"], ["Down: a smaller weight", "Would the error rise or fall that way?"], ["Nowhere: this is the bottom", "What is the slope at the bottom?"]],
      hints("What does the error do if the weight grows a little?", `The slope is ${up ? "above" : "below"} 0, so the error ${up ? "rises" : "falls"} when the weight grows.`, "If the path rises to the right, downhill is to the left.", up ? "Down: a smaller weight. Always go against the slope." : "Up: a larger weight. Always go against the slope."));
  }),
  make("G2", "read-run", (rng) => {
    const start = int(rng, 4, 9);
    const kind = int(rng, 0, 2);
    const run = [0, 1, 2, 3].map((i) => Math.round(10 * start * [0.99, 0.4, 1.9][kind]! ** i) / 10);
    const names = ["It is too small", "It is about right", "It is too large"];
    return which(rng, `The error during learning goes ${run.join(", ")}. What do you say about the learning rate?`, [names[kind]!, "What would you try next?"],
      [["It is too small", "Is the error creeping, dropping or growing?"], ["It is about right", "Is the error creeping, dropping or growing?"], ["It is too large", "Is the error creeping, dropping or growing?"]],
      hints("Is the error falling? How fast?", "Hardly falling: too small. Falling well: fine. Growing: too large.", "9, 13, 19 means that every step jumps over the bottom.", `${names[kind]}: the error is ${["creeping down", "dropping fast", "growing"][kind]}.`));
  }),
  make("G2", "write", (rng) => {
    const [target, start, steps] = [int(rng, 2, 9), int(rng, 10, 20), int(rng, 5, 30)];
    return write(`The error is (w - ${target}) ** 2, so its slope is 2 * (w - ${target}). Take ${steps} steps downhill with the learning rate rate. Leave the result in w.`, {
      starter: `w = ${start}\nrate = 0.1\n`, solution: `w = ${start}\nrate = 0.1\nfor step in range(${steps}):\n    w = w - rate * 2 * (w - ${target})\n`, packages: [],
      tests: [{ name: `w is right after ${steps} steps`, code: `assert abs(w - (${target} + ${start - target} * 0.8 ** ${steps})) < 1e-6`, ask: "Does every step use the slope at the new w?" }],
    }, hints("What repeats?", "One line inside a loop: w, minus rate times slope.", "For a slope of 3 * w: w = w - rate * 3 * w.", `for step in range(${steps}): and inside it w = w - rate * 2 * (w - ${target})`));
  }, true),

  // G3. The practice exam problem
  make("G3", "split", (rng) => {
    const [total, share] = [int(rng, 2, 30) * 20, pick(rng, [10, 20, 25, 30, 40])];
    const test = (total * share) / 100;
    return num(`You have ${total} trials and keep ${share}% of them as a test set. How many trials are left for training?`, total - test, "", "Which part does the machine learn from?",
      [[test, "Is that the training part, or the hidden part?"], [total, "May the machine practise on the hidden trials?"], [total - share, "Is that a percentage, or a number of trials?"]],
      hints("How many trials do you hide?", `Work out ${share}% of ${total}. Take it away.`, "20% of 100 is 20, which leaves 80.", `${share}% of ${total} is ${test}. ${total} − ${test} = ${total - test}.`));
  }),
  make("G3", "choose", (rng) => {
    const good = [int(rng, 18, 25), int(rng, 26, 32)];
    const wild = [int(rng, 0, 4), int(rng, 60, 95)];
    const stiff = [int(rng, 45, 55), int(rng, 56, 64)];
    const row = ([a, b]: number[]) => `training error ${a}, test error ${b}`;
    return which(rng, "Three models learned from the same data. Which one do you choose for new cells?", [`The one with ${row(good)}`, "What is wrong with the other two?"],
      [[`The one with ${row(wild)}`, "Which of its two errors tells you about new cells?"], [`The one with ${row(stiff)}`, "Is there one that does better on new data?"]],
      hints("Which error tells you about data the model hasn't seen?", "Compare the test errors only.", "Training 0 and test 90 means that it memorised.", `Test errors: ${good[1]}, ${wild[1]} and ${stiff[1]}. The smallest is ${good[1]}.`));
  }),
  make("G3", "diagnose", (rng) => {
    const kind = int(rng, 0, 2);
    const [train, test] = [[int(rng, 95, 100), int(rng, 50, 58)], [int(rng, 80, 88), int(rng, 78, 86)], [int(rng, 51, 56), int(rng, 49, 55)]][kind]!;
    const names = ["It has memorised its training data", "It has learned something that holds for new data", "It has learned hardly anything"];
    return which(rng, `A machine guesses left or right. It is right for ${train}% of the training trials and ${test}% of the test trials. A coin gets 50%. What happened?`, [names[kind]!, "Which of the two scores told you?"],
      names.filter((_, i) => i !== kind).map((n) => [n, "How far is each score from what a coin would get?"]),
      hints("How do the two scores compare with a coin?", "Both high: learned. Only training high: memorised. Both near 50%: nothing.", "100% and 51% means memorised.", `${names[kind]}: ${train}% in training, and ${test}% on new trials.`));
  }),
  make("G3", "write", (rng) => {
    const n = int(rng, 4, 10) * 10;
    const cut = (n / 10) * pick(rng, [7, 8]);
    const seed = int(rng, 1, 99);
    return write(`Shuffle the numbers 0 to ${n - 1} with rng.permutation(${n}). Store the first ${cut} in train, and the rest in test.`, {
      packages: ["numpy"], starter: `import numpy as np\nrng = np.random.default_rng(${seed})\n`,
      solution: `import numpy as np\nrng = np.random.default_rng(${seed})\norder = rng.permutation(${n})\ntrain = order[:${cut}]\ntest = order[${cut}:]\n`,
      tests: [{ name: "The sizes are right", code: `assert len(train) == ${cut} and len(test) == ${n - cut}`, ask: "Which slice takes the first part, and which the rest?" }, { name: "Every number is used once", code: `assert sorted(list(train) + list(test)) == list(range(${n}))`, ask: "Did you shuffle once, and cut that same list twice?" }, { name: "It is shuffled", code: "assert list(train) != sorted(train)", ask: "Did you use rng.permutation?" }],
    }, hints("How often do you shuffle?", "Once. Then cut the shuffled list in two.", "order[:5] and order[5:] are two parts of one list.", `order = rng.permutation(${n}), then train = order[:${cut}] and test = order[${cut}:]`));
  }, true),

  // G4. Two kinds of answer
  make("G4", "kind", (rng) => {
    const amounts = ["How many spikes will the cell fire?", "How long will the mouse take to answer?", "How far will the mouse run?", "How high will the voltage climb?"];
    const kinds = ["Will the mouse go left or right?", "Is the mouse asleep or awake?", "Did the cell fire, yes or no?", "Which of three odours was it?"];
    const isKind = rng() < 0.5;
    return which(rng, `"${pick(rng, isKind ? kinds : amounts)}" What sort of prediction is this?`, [isKind ? "Classification" : "Regression", "What would the machine's answer look like?"],
      [["Classification", "Is the answer one of a few kinds?"], ["Regression", "Is the answer an amount?"], ["Neither, because the answer isn't known yet", "Is that not true of every prediction?"]],
      hints("Is the answer an amount, or one of a few kinds?", "An amount means regression. A kind means classification.", "\"How warm?\" asks for an amount. \"Rain or no rain?\" asks for a kind.", isKind ? "The answer is one of a few kinds, so this is classification." : "The answer is an amount, so this is regression."));
  }),
  make("G4", "squash", (rng) => {
    const [z, right] = pick(rng, [[0, "Exactly 50%"], [6, "Nearly 100%"], [8, "Nearly 100%"], [-6, "Nearly 0%"], [-9, "Nearly 0%"], [1, "About 73%"], [-1, "About 27%"]] as const);
    return which(rng, `The weighted total is ${minus(z)}. After the sigmoid, what is the chance?`, [right, "What would twice the total give?"],
      [["Exactly 50%", "Which total means an even chance?"], ["Nearly 100%", "Is the total far above 0?"], ["Nearly 0%", "Is the total far below 0?"], [`${minus(z)}00%`, "Can a chance be outside 0 to 100%?"]].filter(([t]) => t !== right).slice(0, 3) as [string, string][],
      hints("Is the total above 0, below 0, or 0?", "At 0, it is even. Far above 0 is nearly sure, and far below is nearly never.", "Total 2 gives 88%.", `${right}. The curve passes one half at a total of 0.`));
  }),
  make("G4", "total", (rng) => {
    const [w, x, b] = [int(rng, 2, 6), int(rng, 1, 6), int(rng, 1, 9) * (rng() < 0.5 ? -1 : 1)];
    const z = w * x + b;
    return num(`A machine has the weight ${w} and the bias ${minus(b)}. The input is ${x}. What is the total, before the sigmoid?`, z, "", "What does the bias do to the total?",
      [[w * x, "What happened to the bias?"], [w * (x + b), "Is the bias multiplied by the weight?"], [w * x - b, "Is the bias added, or taken away?"]],
      hints("Which part doesn't depend on the input?", "Weight times input, plus the bias.", "Weight 2, input 3, bias −1: 6 − 1 = 5.", `${w} × ${x} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${minus(z)}.`));
  }),
  make("G4", "write", (rng) => {
    const [w, b] = [int(rng, 1, 4), int(rng, -3, 3)];
    const x = Array.from({ length: 5 }, () => int(rng, -4, 4));
    const start = `import numpy as np\nx = ${python(x)}\nw = ${w}\nb = ${b}\n`;
    return write("x, w and b are ready. Store the chance of right for every trial in p. Then store in right how many of them are above one half.", {
      packages: ["numpy"], starter: start, solution: `${start}p = 1 / (1 + np.exp(-(w * x + b)))\nright = np.sum(p > 0.5)\n`,
      tests: [{ name: "p is right", code: "import numpy as np\nassert np.allclose(p, 1 / (1 + np.exp(-(w * x + b))))", ask: "Is the whole total, with its bias, inside the brackets after the minus sign?" }, { name: "right counts the trials", code: "import numpy as np\nassert right == np.sum(w * x + b > 0)", ask: "What does the sum of a mask tell you?" }],
    }, hints("What comes first: the total, or the squashing?", "The total is w * x + b. Then squash it with 1 / (1 + np.exp(-total)).", "np.sum(v > 3) counts the values above 3.", "p = 1 / (1 + np.exp(-(w * x + b))) and then right = np.sum(p > 0.5)"));
  }, true),
];
