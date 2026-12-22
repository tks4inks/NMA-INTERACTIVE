import type { Generator } from "../../../src/engine/practice";
import { int, pick, shuffle, type Rng } from "../../../src/engine/random";
import { hints } from "../../build";
import { num, which, write } from "../exercises";

const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const sorted = (x: number[]) => [...x].sort((a, b) => a - b);
const list = (x: number[]) => x.join(", ");
const make = (skill: string, name: string, f: (rng: Rng) => ReturnType<Generator["make"]>, code = false): Generator => ({ id: `${skill.toLowerCase()}-${name}`, skill, make: f, ...(code && { write: true }) });

/** Five different whole numbers whose mean is whole. */
function fiveWith(rng: Rng) {
  for (;;) {
    const x = shuffle(rng, Array.from({ length: 20 }, (_, i) => i + 2)).slice(0, 5);
    if (sum(x) % 5 === 0 && sum(x) / 5 !== sorted(x)[2] && x[2] !== sorted(x)[2]) return x;
  }
}

export const practice: Generator[] = [
  // D1. Typical and spread
  make("D1", "mean", (rng) => {
    const x = fiveWith(rng);
    return num(`Five waits, in milliseconds: ${list(x)}. What is the mean?`, sum(x) / 5, "milliseconds", "What do they add up to, and how many are there?",
      [[sorted(x)[2]!, "Is that the middle one, or the average?"], [sum(x), "That is the total. How many values share it?"]],
      hints("Which sum gives an average?", "Add all five, then divide by 5.", "For 2, 4 and 9: the total is 15, and 15 ÷ 3 = 5.", `They add up to ${sum(x)}. ${sum(x)} ÷ 5 = ${sum(x) / 5}.`));
  }),
  make("D1", "median", (rng) => {
    const x = fiveWith(rng);
    return num(`Five waits, in milliseconds: ${list(x)}. What is the median?`, sorted(x)[2]!, "milliseconds", "Have you put them in order first?",
      [[x[2]!, "That is the middle of the list as written. Are they in order?"], [sum(x) / 5, "Is that the middle value, or the average?"]],
      hints("What must you do before you look for the middle?", "Sort them from small to large, then take the third.", "For 9, 1 and 4: sorted, they are 1, 4, 9. The median is 4.", `Sorted: ${list(sorted(x))}. The middle one is ${sorted(x)[2]}.`));
  }),
  make("D1", "choose", (rng) => {
    const usual = int(rng, 10, 20);
    const odd = usual * int(rng, 10, 20);
    const skewed = rng() < 0.5;
    const x = shuffle(rng, [usual - 1, usual, usual + 1, usual + 2, skewed ? odd : usual - 2]);
    return which(rng, `Response times: ${list(x)} milliseconds. Which statement fits?`,
      [skewed ? "The median describes a typical value better here" : "The mean and the median nearly agree here", "Which value would you change to alter that?"],
      [["The median describes a typical value better here", "Is there an extreme value in this list?"], ["The mean and the median nearly agree here", "What does the largest value do to the mean?"], ["The mean is always the best choice", "What happened to the mean in the lab when one wait moved far away?"]],
      hints("Is any value far from the others?", "One extreme value drags the mean, and leaves the median alone.", "In 3, 4, 5 and 90, the mean is over 25 and the median is 4.5.", skewed ? `${odd} is far from the rest, so it drags the mean. The median stays typical.` : "All five are close together, so nothing drags the mean away from the median."));
  }),
  make("D1", "spread", (rng) => {
    const centre = int(rng, 5, 40) * 2;
    const away = int(rng, 2, 9);
    return num(`Half of the values are ${centre - away} and half are ${centre + away}. What is the standard deviation?`, away, "", "What is the mean, and how far is each value from it?",
      [[2 * away, "Is that the distance from the mean, or from one value to the other?"], [away * away, "That is the variance. What undoes the squaring?"], [centre, "Is that the centre, or the spread?"]],
      hints("How far is each value from the mean?", `The mean is ${centre}. Every value is equally far from it.`, "Half are 8 and half are 12: the mean is 10, and all are 2 away. So the spread is 2.", `Every value is ${away} away from ${centre}. The squares average ${away * away}, and the root of that is ${away}.`));
  }),
  make("D1", "write", (rng) => {
    const x = Array.from({ length: 6 }, () => int(rng, 3, 60));
    return write("times is ready. Store its median in middle, and its standard deviation in spread.", {
      packages: ["numpy"], starter: `import numpy as np\ntimes = np.array([${list(x)}])\n`,
      solution: `import numpy as np\ntimes = np.array([${list(x)}])\nmiddle = np.median(times)\nspread = np.std(times)\n`,
      tests: [{ name: "middle is the median", code: "import numpy as np\nassert middle == np.median(times)", ask: "Which NumPy tool sorts and takes the middle?" }, { name: "spread is the standard deviation", code: "import numpy as np\nassert abs(spread - np.std(times)) < 1e-9", ask: "Which NumPy tool is short for standard deviation?" }],
    }, hints("What are the two NumPy tools called?", "One is spelled in full, the other has three letters.", "To store the mean: average = np.mean(times).", "middle = np.median(times) and spread = np.std(times)"));
  }, true),

  // D2. Random but not lawless
  make("D2", "expect", (rng) => {
    const boxes = pick(rng, [4, 5, 10]);
    const each = int(rng, 6, 90);
    return num(`${boxes * each} draws fall into ${boxes} boxes, all equally likely. How many would you expect in each box, on average?`, each, "draws", "How do you share the draws between the boxes?",
      [[boxes * each, "Do all of them land in one box?"], [boxes, "Is that the number of boxes?"]],
      hints("If all shares were equal, how big would each be?", "Divide the draws by the boxes.", "60 draws in 3 boxes: about 20 each.", `${boxes * each} ÷ ${boxes} = ${each}. The real counts will scatter around that.`));
  }),
  make("D2", "sample", (rng) => {
    const few = int(rng, 8, 20);
    const many = int(rng, 5, 20) * 1000;
    const asksEven = rng() < 0.5;
    return which(rng, `One histogram holds ${few} fair draws, and another holds ${many}. Which one is likely to look ${asksEven ? "more level" : "lumpier"}?`,
      [`The one with ${asksEven ? many : few} draws`, "What would you see if you took more draws?"],
      [[`The one with ${asksEven ? few : many} draws`, "Which one gives luck less time to even out?"], ["Neither, since all draws are fair", "In the lab, did fair draws always give level bars?"]],
      hints("What did 20 draws look like in the lab, and what did 5000 look like?", "Luck evens out over many draws.", "Ten coin tosses can easily give 7 heads. Ten thousand won't give 7000.", `Small samples are lumpy and large ones settle. So the answer is ${asksEven ? many : few} draws.`));
  }),
  make("D2", "chance", (rng) => {
    const total = pick(rng, [20, 25, 50]);
    const hit = int(rng, 3, total - 4);
    return num(`${hit} of ${total} trials had a spike. As a percentage, what share is that?`, (100 * hit) / total, "%", "What would the count be out of 100 trials?",
      [[hit, "Is that out of 100, or out of fewer?"], [100 - (100 * hit) / total, "Is that the share with a spike, or without?"]],
      hints("How do you turn a share into a percentage?", `How many times does ${total} go into 100?`, "7 of 10 is 70 of 100, so 70%.", `${total} goes into 100 ${100 / total} times. ${hit} × ${100 / total} = ${(100 * hit) / total}%.`));
  }),
  make("D2", "write", (rng) => {
    const n = int(rng, 3, 20) * 100;
    const [low, high] = pick(rng, [[0, 1], [-5, 5], [10, 20], [0, 360]] as const);
    return write(`Draw ${n} numbers between ${low} and ${high}, all equally likely. Store them in draws. Use rng.uniform.`, {
      packages: ["numpy"], starter: "import numpy as np\nrng = np.random.default_rng(0)\n",
      solution: `import numpy as np\nrng = np.random.default_rng(0)\ndraws = rng.uniform(${low}, ${high}, size=${n})\n`,
      tests: [{ name: `There are ${n} draws`, code: `assert len(draws) == ${n}`, ask: "What does size= do?" }, { name: "They fill the range", code: `assert draws.min() >= ${low} and draws.max() <= ${high} and draws.max() - draws.min() > ${(high - low) * 0.9}`, ask: "Which two numbers set the ends of the range?" }],
    }, hints("Which three things does rng.uniform need?", "The lowest value, the highest value, and size=.", "rng.uniform(0, 10, size=5) gives five numbers up to 10.", `draws = rng.uniform(${low}, ${high}, size=${n})`));
  }, true),

  // D3. A drunkard's walk
  make("D3", "distance", (rng) => {
    const d = int(rng, 3, 12);
    return num(`A crowd of random walkers takes ${d * d} steps of size 1. What is their typical distance from the start?`, d, "", "Which root links steps and distance?",
      [[d * d, "Would every step have to go the same way?"], [0, "Is that the average place, or the typical distance?"]],
      hints("Does distance grow as fast as the steps?", "Take the square root of the number of steps.", "After 400 steps, the typical distance is 20.", `√${d * d} = ${d}.`));
  }),
  make("D3", "steps", (rng) => {
    const d = int(rng, 2, 6);
    const times = pick(rng, [2, 3]);
    return num(`After ${d * d} steps, a crowd's typical distance is ${d}. How many steps in total does it need for ${times * d}?`, (times * d) ** 2, "steps", "Which number, squared, gives the steps?",
      [[times * d * d, `Do ${times} times the steps give ${times} times the distance?`], [times * d, "Is that a distance, or a number of steps?"]],
      hints("How many times as many steps did double the distance need in the lab?", "Square the distance you want.", "For a distance of 10, it takes 100 steps.", `${times * d} squared is ${(times * d) ** 2}.`));
  }),
  make("D3", "place", (rng) => {
    const steps = Array.from({ length: 6 }, () => (rng() < 0.5 ? -1 : 1));
    const end = sum(steps);
    return num(`A walker starts at 0 and takes these steps: ${list(steps)}. Where does it end?`, end, "", "Add the steps one after another. What do you get?",
      [[6, "Do all steps go the same way?"], [-end, "Which direction is a step of -1?"]],
      hints("How do you combine steps in both directions?", "Count the steps of 1, and take away the steps of -1.", "1, 1, -1 ends at 1.", `${steps.filter((s) => s > 0).length} steps up and ${steps.filter((s) => s < 0).length} down: it ends at ${end}.`));
  }),
  make("D3", "write", (rng) => {
    const [walkers, steps] = [int(rng, 2, 9) * 100, int(rng, 2, 9) * 10];
    return write(`moves holds ${walkers} walks, one per row, with ${steps} steps each. Store where each walk ends in ends, and the mean of ends in centre.`, {
      packages: ["numpy"], starter: `import numpy as np\nrng = np.random.default_rng(1)\nmoves = rng.choice([-1, 1], size=(${walkers}, ${steps}))\n`,
      solution: `import numpy as np\nrng = np.random.default_rng(1)\nmoves = rng.choice([-1, 1], size=(${walkers}, ${steps}))\nends = moves.sum(axis=1)\ncentre = np.mean(ends)\n`,
      tests: [{ name: "There is one end for each walk", code: "assert ends.shape == (moves.shape[0],) and (ends == moves.sum(axis=1)).all()", ask: "Which axis adds along a row?" }, { name: "centre is their mean", code: "assert abs(centre - ends.mean()) < 1e-9", ask: "Did you average ends, or moves?" }],
    }, hints("Which direction runs along one walk?", "axis=1 adds along each row.", "Totals per shop, with one row per shop: sales.sum(axis=1).", "ends = moves.sum(axis=1), then centre = np.mean(ends)"));
  }, true),

  // D4. Counting events
  make("D4", "kind", (rng) => {
    const cases = [
      ["You count how many of 40 flashes a person notices.", true], ["You count how many of 12 mice find the food.", true], ["You count the correct choices in 50 trials.", true],
      ["You count the spikes a neuron fires in one second.", false], ["You count the eye blinks in one minute.", false], ["You count how many messages reach a synapse in an hour.", false],
    ] as const;
    const [story, fixed] = pick(rng, cases);
    return which(rng, `${story} Which model fits best?`, [fixed ? "Binomial" : "Poisson", "Which numbers would you need to use it?"],
      [["Binomial", "How many tries were there? Is that number fixed?"], ["Poisson", "Is there a top limit to this count?"], ["A bell curve, because it is the most common", "Can a count be 3.7?"]],
      hints("Is there a largest possible count?", "Look for a fixed number of tries, each with a yes or a no.", "Heads in 10 tosses is binomial. Calls in an hour is Poisson.", fixed ? "The tries are fixed, and each is a yes or a no. That is binomial." : "Nothing fixes a top number. That is Poisson."));
  }),
  make("D4", "average", (rng) => {
    const n = pick(rng, [10, 20, 30, 50]);
    const p = int(rng, 1, 9) * 10;
    return num(`A neuron answers each flash with a chance of ${p}%. You show ${n} flashes. How many answers do you expect on average?`, (n * p) / 100, "answers", "What is that percentage of the flashes?",
      [[p, "Is that out of 100, or out of the flashes you showed?"], [n, "Does it answer every time?"], [n - (n * p) / 100, "Are you counting answers, or misses?"]],
      hints("What share of the flashes gets an answer?", "Multiply the number of tries by the chance.", "40 tries with a 25% chance: 10 on average.", `${n} × ${p / 100} = ${(n * p) / 100}.`));
  }),
  make("D4", "rate", (rng) => {
    const rate = int(rng, 2, 12);
    const seconds = int(rng, 3, 9);
    return num(`A neuron fires ${rate} spikes a second on average. What is the average count in a window of ${seconds} seconds?`, rate * seconds, "spikes", "How many seconds are you counting for?",
      [[rate, "Is that for one second, or for the whole window?"], [rate + seconds, "Do seconds and spikes add up?"]],
      hints("What happens to a count when you watch for longer?", "Multiply the average per second by the seconds.", "5 a second for 4 seconds is 20.", `${rate} × ${seconds} = ${rate * seconds}.`));
  }),
  make("D4", "write", (rng) => {
    const average = int(rng, 2, 12);
    const n = int(rng, 3, 9) * 1000;
    return write(`Draw ${n} Poisson counts with an average of ${average}. Store them in counts. Then store the share of counts that are 0 in silent.`, {
      packages: ["numpy"], starter: "import numpy as np\nrng = np.random.default_rng(3)\n",
      solution: `import numpy as np\nrng = np.random.default_rng(3)\ncounts = rng.poisson(${average}, size=${n})\nsilent = np.mean(counts == 0)\n`,
      tests: [{ name: "The counts are right", code: `assert len(counts) == ${n} and abs(counts.mean() - ${average}) < 0.3 and counts.min() >= 0`, ask: "Which comes first in rng.poisson: the average, or the size?" }, { name: "silent is the share of zeros", code: "assert abs(silent - (counts == 0).mean()) < 1e-9", ask: "How do you get a share from a mask?" }],
    }, hints("Which tool draws Poisson counts?", "rng.poisson(average, size=how many). Then the mean of a mask.", "rng.poisson(3, size=10), then np.mean(x == 5).", `counts = rng.poisson(${average}, size=${n}), then silent = np.mean(counts == 0)`));
  }, true),

  // D5. The bell curve
  make("D5", "range", (rng) => {
    const m = -int(rng, 55, 75);
    const sd = int(rng, 2, 5);
    const high = rng() < 0.5;
    return num(`Voltages follow a bell curve with a mean of ${m} and a standard deviation of ${sd} millivolts. About 95% lie within two standard deviations. What is the ${high ? "top" : "bottom"} of that range?`, m + (high ? 2 : -2) * sd, "millivolts", "How big are two standard deviations?",
      [[m + (high ? 1 : -1) * sd, "Is that one standard deviation, or two?"], [m - (high ? 2 : -2) * sd, "Which end of the range is that?"], [2 * sd, "That is the distance. Where do you measure it from?"]],
      hints("How far is the edge from the mean?", "Double the standard deviation. Then move that far from the mean.", "Mean 100 and spread 15: the range is 70 to 130.", `Two standard deviations are ${2 * sd}. ${m} ${high ? "+" : "−"} ${2 * sd} = ${m + (high ? 2 : -2) * sd}.`));
  }),
  make("D5", "away", (rng) => {
    const m = int(rng, 20, 60);
    const sd = int(rng, 2, 9);
    const k = int(rng, 1, 4);
    return num(`Reaction scores have a mean of ${m} and a standard deviation of ${sd}. How many standard deviations above the mean is ${m + k * sd}?`, k, "standard deviations", "How far is it from the mean, and how many spreads fit into that?",
      [[k * sd, "That is the distance in points. How many standard deviations is it?"]],
      hints("How far above the mean is the score?", "Divide the distance by the standard deviation.", "With a mean of 50 and a spread of 10, a score of 80 is 3 spreads above.", `${m + k * sd} − ${m} = ${k * sd}, and ${k * sd} ÷ ${sd} = ${k}.`));
  }),
  make("D5", "meaning", (rng) => {
    const h = pick(rng, [0.2, 0.4, 0.8, 1.3, 1.6]);
    return which(rng, `A bell curve is ${h} high at its centre. What can you say?`, [`Values are most crowded there, but ${h} is not a chance`, "What would you need, to turn it into a chance?"],
      [[`The chance of the exact centre value is ${h > 1 ? "more than certain" : `${h * 100}%`}`, "How wide is one exact value?"], ["The curve must be wrong if it is above 1", "What must add up to 1: the height, or the area?"], [`${h > 1 ? "All" : `${h * 100}%`} of values are above the centre`, "What share of a balanced curve lies on each side?"]],
      hints("Is a height the same as an area?", "Density says how crowded values are. A chance needs a width too.", "A road with 30 cars per kilometre has no car at one exact point.", `${h} is a density. It says values pile up at the centre. A chance is an area under the curve.`));
  }),
  make("D5", "write", (rng) => {
    const m = -int(rng, 50, 75);
    const sd = int(rng, 1, 6);
    return write(`Draw 5000 voltages from a bell curve with a mean of ${m} and a standard deviation of ${sd}. Store them in v. Then store the share above ${m + sd} in high.`, {
      packages: ["numpy"], starter: "import numpy as np\nrng = np.random.default_rng(5)\n",
      solution: `import numpy as np\nrng = np.random.default_rng(5)\nv = rng.normal(${m}, ${sd}, size=5000)\nhigh = np.mean(v > ${m + sd})\n`,
      tests: [{ name: "v has the right centre and spread", code: `assert len(v) == 5000 and abs(v.mean() - ${m}) < ${sd * 0.1} and abs(v.std() - ${sd}) < ${sd * 0.1}`, ask: "Is the mean first, and the standard deviation second?" }, { name: "high is the share above the line", code: `assert abs(high - (v > ${m + sd}).mean()) < 1e-9`, ask: "Which test marks the high voltages?" }],
    }, hints("Which tool draws from a bell curve?", "rng.normal(mean, spread, size=how many), then the mean of a mask.", "rng.normal(0, 1, size=9), then np.mean(x > 1).", `v = rng.normal(${m}, ${sd}, size=5000), then high = np.mean(v > ${m + sd})`));
  }, true),

  // D6. If this, then what?
  make("D6", "given", (rng) => {
    const crowd = pick(rng, [20, 25, 50]);
    const both = int(rng, 2, crowd / 2);
    const other = int(rng, 5, 40);
    return num(`${crowd} neurons like vertical stripes. Of these, ${both} also like horizontal. Another ${other} like only horizontal. What percentage of the vertical fans like horizontal?`, (100 * both) / crowd, "%", "Which crowd does the question look among?",
      [[both, "Is that a count, or a percentage?"], [Math.round((100 * both) / (both + other)), "Did you look among the horizontal fans instead?"]],
      hints("Which number is the size of the crowd?", `Only the ${crowd} vertical fans matter here.`, "Of 10 cats, 4 are black: 40%.", `${both} of ${crowd} is ${(100 * both) / crowd}%.`));
  }),
  make("D6", "joint", (rng) => {
    const b = pick(rng, [20, 40, 50, 60]);
    const g = pick(rng, [10, 30, 50, 80]);
    return num(`${b}% of neurons like faces. Among those, ${g}% also like houses. What percentage of all neurons like both?`, (b * g) / 100, "%", "What is that part of the first crowd, compared with everyone?",
      [[b + g, "Do you add shares, or take a share of a share?"], [g, "Is that a share of all neurons, or of the face fans?"], [b, "Do all face fans like houses?"]],
      hints("What is a share of a share?", `Picture 100 neurons. How many like faces, and how many of those like houses?`, "Half of the class plays, and 20% of those play chess: 10% of the class.", `Of 100 neurons, ${b} like faces. ${g}% of ${b} is ${(b * g) / 100}. So ${(b * g) / 100}%.`));
  }),
  make("D6", "flip", (rng) => {
    const both = int(rng, 2, 6);
    const [a, b] = [both * int(rng, 2, 4), both * int(rng, 5, 9)];
    return which(rng, `${both} neurons like both sounds and lights. In all, ${a} like sounds and ${b} like lights. Which chance is higher?`,
      ["Likes lights, given that it likes sounds", "How would you make the two chances equal?"],
      [["Likes sounds, given that it likes lights", "How big is the crowd of light fans?"], ["They are equal, since the same neurons like both", "Are the same neurons shared between the same number?"]],
      hints("What do you divide by in each case?", "The word \"given\" names the crowd. A smaller crowd gives a bigger share.", "2 of 4 is half, but 2 of 20 is a tenth.", `Given sounds: ${both} of ${a}. Given lights: ${both} of ${b}. The first is a bigger share.`));
  }),
  make("D6", "write", (rng) => {
    const n = 12;
    const bits = () => { const x = Array.from({ length: n }, () => int(rng, 0, 1)); x[0] = 1; x[1] = 0; return x; };
    const [a, b] = [bits(), bits()];
    return write("face and spike are masks over 12 trials. Store the chance of a spike, given a face, in answer.", {
      packages: ["numpy"], starter: `import numpy as np\nface = np.array([${list(a)}]) == 1\nspike = np.array([${list(b)}]) == 1\n`,
      solution: `import numpy as np\nface = np.array([${list(a)}]) == 1\nspike = np.array([${list(b)}]) == 1\nanswer = np.mean(face & spike) / np.mean(face)\n`,
      tests: [{ name: "answer is the share of face trials with a spike", code: "assert abs(answer - spike[face].mean()) < 1e-9", ask: "Which crowd comes after the word \"given\"?" }],
    }, hints("Which crowd do you look among?", "Divide the share with both by the share with a face.", "The chance of cold, given rain: np.mean(cold & rain) / np.mean(rain).", "answer = np.mean(face & spike) / np.mean(face)"));
  }, true),

  // D7. Where next?
  make("D7", "step", (rng) => {
    const stay = pick(rng, [60, 70, 80, 90]);
    const go = pick(rng, [10, 20, 30, 40]);
    const p = pick(rng, [0, 50, 100]);
    const next = (p * stay + (100 - p) * go) / 100;
    return num(`A mouse is resting with a chance of ${p}%. It stays at rest ${stay}% of the time, and stops running ${go}% of the time. What is the chance, in percent, that it rests next?`, next, "%", "Which two ways are there to be resting next?",
      [[p, "Has it taken a step yet?"], ...(p === 50 ? [[(p * stay) / 100, "Can a running mouse also stop and rest?"], [stay + go, "Did you weigh each part by its chance?"]] as [number, string][] : [[p ? go : stay, "Which state is it surely in right now?"]] as [number, string][])],
      hints("How could it come to rest: from resting, from running, or both?", "Weigh each route by the chance of being there now. Then add.", "At 50%, with 80 and 20: 40 + 10 = 50%.", `${p}% of ${stay} is ${(p * stay) / 100}. ${100 - p}% of ${go} is ${((100 - p) * go) / 100}. Together: ${next}%.`));
  }),
  make("D7", "leave", (rng) => {
    const stay = int(rng, 2, 18) * 5;
    const [state, other] = pick(rng, [["open", "closed"], ["resting", "running"], ["up", "down"]] as const);
    return num(`There are two states, ${state} and ${other}. From ${state}, the chance of staying is ${stay}%. What is the chance of moving to ${other}?`, 100 - stay, "%", "What must the two chances add up to?",
      [[stay, "Is that staying, or moving?"]],
      hints("What can happen on the next step?", "It stays or it moves. The two chances add up to 100%.", "Staying 35% means moving 65%.", `100 − ${stay} = ${100 - stay}.`));
  }),
  make("D7", "long", (rng) => {
    const [a, b] = pick(rng, [[95, 60], [60, 95], [80, 80], [90, 50], [50, 90], [70, 70]] as const);
    const right = a === b ? "Equal time in both" : a > b ? "Mostly resting" : "Mostly running";
    return which(rng, `A mouse stays resting ${a}% of the time and stays running ${b}% of the time. After many steps, where does it spend its time?`, [right, "What would you change to reverse that?"],
      [["Mostly resting", "Which state is easier to leave?"], ["Mostly running", "Which state is easier to leave?"], ["Equal time in both", "Does it leave both states equally often?"], ["It depends on where it began", "What did the two lines in the lab do in the end?"]],
      hints("Which state is stickier?", "Time piles up in the state that is left rarely.", "Staying asleep 99% and awake 10%: mostly asleep.", `It leaves rest ${100 - a}% of the time, and running ${100 - b}% of the time. So: ${right.toLowerCase()}.`));
  }),
  make("D7", "write", (rng) => {
    const [a, b] = [int(rng, 5, 9) / 10, int(rng, 1, 5) / 10];
    const steps = int(rng, 3, 12);
    let p = 1;
    for (let i = 0; i < steps; i++) p = p * a + (1 - p) * b;
    return write(`A channel is open at the start, so p is 1. On each step it stays open with chance ${a}, and a closed one opens with chance ${b}. Take ${steps} steps in a loop. Leave the chance of open in p.`, {
      starter: "p = 1\n", solution: `p = 1\nfor step in range(${steps}):\n    p = p * ${a} + (1 - p) * ${b}\n`,
      tests: [{ name: `After ${steps} steps, p is right`, code: `assert abs(p - ${p}) < 1e-9`, ask: "Open next can come from open now, or from closed now. Did you add both?" }],
    }, hints("Which two routes lead to open?", "p times staying, plus (1 - p) times opening.", "With 0.5 and 0.1: p = p * 0.5 + (1 - p) * 0.1", `for step in range(${steps}): and then p = p * ${a} + (1 - p) * ${b}, indented.`));
  }, true),

  // D8. Which story fits?
  make("D8", "best", (rng) => {
    const scores = shuffle(rng, [int(rng, 12, 18), int(rng, 20, 28), int(rng, 30, 48)]).map((s) => -s);
    const best = Math.max(...scores);
    const names = ["A", "B", "C"];
    return which(rng, `Three stories have these log-likelihood scores. A: ${scores[0]}, B: ${scores[1]}, C: ${scores[2]}. Which explains the data best?`, [names[scores.indexOf(best)]!, "Does the best score prove the story?"],
      names.map((n, i) => [n, scores[i] === Math.min(...scores) ? "With negative numbers, which is higher: the one closer to 0, or further away?" : "Is any score closer to 0?"]),
      hints("Which of these numbers is the highest?", "Negative numbers are higher when they are closer to 0.", "-3 beats -10.", `${best} is closest to 0, so it is the highest. That is story ${names[scores.indexOf(best)]}.`));
  }),
  make("D8", "centre", (rng) => {
    const x = fiveWith(rng);
    return num(`Five people pointed at ${list(x)} degrees. Your stories are bell curves with a fixed width. Which centre has the highest likelihood?`, sum(x) / 5, "degrees", "What did the best centre turn out to be in the lab?",
      [[sorted(x)[2]!, "Is that the mean, or the median?"], [Math.max(...x), "Would the lowest guesses be likely then?"]],
      hints("In the lab, which summary of the data was the best centre?", "For bell curves, it is the mean of the data.", "For 2, 4 and 6, the best centre is 4.", `The mean is ${sum(x)} ÷ 5 = ${sum(x) / 5}.`));
  }),
  make("D8", "word", (rng) => {
    const [q, right, ask] = pick(rng, [
      ["What does the likelihood of a story tell you?", "How probable the data would be if the story were true", "What else would you need, to say how believable the story is?"],
      ["What does the best-scoring story give you?", "The best explanation among those you tried", "How could you find out whether a better one exists?"],
    ] as const);
    return which(rng, q, [right, ask], [["How probable the story is, whatever you knew before", "Does the score know how common such stories are?"], ["Proof that the story is true", "Could a story you didn't try fit even better?"], ["How many data points you have", "Would two different stories get the same score then?"]],
      hints("What did you suppose first in the lab: the data, or the story?", "You suppose the story, then ask about the data.", "If it rained, wet grass is likely. That is about the grass, given rain.", `The right answer: ${right.toLowerCase()}. It never proves the story.`));
  }),
  make("D8", "write", (rng) => {
    const x = Array.from({ length: 5 }, () => int(rng, 2, 20));
    const [m, sd] = [int(rng, 5, 15), int(rng, 2, 6)];
    return write(`Score the story "centre ${m}, spread ${sd}" for the data x. Store the log-likelihood in score. Use norm.pdf(x, ${m}, ${sd}).`, {
      packages: ["numpy", "scipy"], starter: `import numpy as np\nfrom scipy.stats import norm\nx = np.array([${list(x)}])\n`,
      solution: `import numpy as np\nfrom scipy.stats import norm\nx = np.array([${list(x)}])\nscore = np.sum(np.log(norm.pdf(x, ${m}, ${sd})))\n`,
      tests: [{ name: "The score is right", code: `assert abs(score - norm.logpdf(x, ${m}, ${sd}).sum()) < 1e-6`, ask: "Did you take the logs first, and add them up afterwards?" }],
    }, hints("What are the three steps from data to score?", "Heights, then logs, then a sum.", "np.sum(np.log(p)) for heights p.", `score = np.sum(np.log(norm.pdf(x, ${m}, ${sd})))`));
  }, true),

  // D9. Changing your mind
  make("D9", "rings", (rng) => {
    const common = pick(rng, [2, 10, 20]);
    const fake = pick(rng, [5, 10, 20]);
    const quiet = 1000 - common * 10;
    return num(`In 1000 moments, ${common}% hold a spike. The alarm rings in ${fake}% of the quiet moments. How many false alarms is that?`, (quiet * fake) / 100, "false alarms", "How many quiet moments are there?",
      [[(1000 * fake) / 100, "Are all 1000 moments quiet?"], [(common * 10 * fake) / 100, "Did you use the moments with a spike instead?"], [quiet, "Does it ring in every quiet moment?"]],
      hints("Which moments can cause a false alarm?", "First find the number of quiet moments. Then take the share that rings.", "With 100 moments and 10 spikes, 90 are quiet. 10% of 90 is 9.", `${quiet} moments are quiet. ${fake}% of ${quiet} is ${(quiet * fake) / 100}.`));
  }),
  make("D9", "believe", (rng) => {
    const share = pick(rng, [10, 20, 25, 40, 50, 60, 75, 80]);
    const total = pick(rng, [20, 40, 100, 200]);
    const real = (share * total) / 100;
    return num(`An alarm rang ${real} times for a real spike, and ${total - real} times for nothing. It rings again. What is the chance, in percent, of a real spike?`, share, "%", "How many rings were there in all?",
      [[real, "That is a count. What share of all rings is it?"], [100 - share, "Is that the share that was real?"]],
      hints("Which crowd should you look among?", "Look among all rings, real and false.", "30 real and 90 false: 30 of 120 is 25%.", `${real} of ${total} rings were real. That is ${share}%.`));
  }),
  make("D9", "prior", (rng) => {
    const up = rng() < 0.5;
    return which(rng, `The same alarm is moved to a neuron that fires ${up ? "far more" : "far less"} often. It rings. How should you feel about that ring now?`, [up ? "More sure that a spike is there" : "Less sure that a spike is there", "Which part of Bayes' rule changed?"],
      [["More sure that a spike is there", "Are real rings more common now, or rarer?"], ["Less sure that a spike is there", "Are real rings more common now, or rarer?"], ["The same, because the alarm is the same", "What happened in the lab when only the first slider moved?"]],
      hints("What did you believe before the ring?", "The more common spikes are, the larger the share of real rings.", "A knock at noon is probably the post. At 3 a.m. it probably isn't.", `Spikes are ${up ? "more" : "less"} common, so a ${up ? "larger" : "smaller"} share of the rings is real.`));
  }),
  make("D9", "write", (rng) => {
    const [prior, hit, fake] = [int(rng, 1, 6) / 20, int(rng, 6, 9) / 10, int(rng, 1, 4) / 20];
    return write(`Before the ring, the chance of a spike is ${prior}. The alarm catches ${hit} of spikes and rings in ${fake} of quiet moments. Store the chance after a ring in posterior.`, {
      starter: "", solution: `prior = ${prior}\nreal = prior * ${hit}\nfalse = (1 - prior) * ${fake}\nposterior = real / (real + false)\n`,
      tests: [{ name: "The posterior is right", code: `assert abs(posterior - ${(prior * hit) / (prior * hit + (1 - prior) * fake)}) < 1e-9`, ask: "Do you divide the real rings by all rings, real and false?" }],
    }, hints("How big is each kind of ring?", "Real: prior times hits. False: the rest times false alarms.", "With 0.5, 0.8 and 0.2: 0.4 / (0.4 + 0.1) = 0.8.", `real = ${prior} * ${hit}, false = (1 - ${prior}) * ${fake}, then posterior = real / (real + false)`));
  }, true),
];
