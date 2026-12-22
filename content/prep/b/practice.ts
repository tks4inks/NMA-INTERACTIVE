import { choice, distinct, stepped, type Exercise, type Figure, type Generator } from "../../../src/engine/practice";
import { int, pick, shuffle, type Rng } from "../../../src/engine/random";
import type { Hints } from "../../../src/engine/schema";

type Slip = { value: number; ask: string };
/** A task whose answer is one whole number. */
function numberTask(prompt: string, value: number, unit: string, ask: string, slips: Slip[], hints: Hints, figure?: Figure): Exercise {
  return { prompt, figure, answer: { kind: "number", value, tolerance: 0, unit, ask, slips: distinct(value, slips) }, hints };
}
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// B1. Below zero, parts and percentages

const b1Higher: Generator = {
  id: "b1-higher", skill: "B1",
  make: (rng) => {
    const [a, b, c] = shuffle(rng, Array.from({ length: 16 }, (_, i) => 40 + i * 3)).slice(0, 3).sort((x, y) => x - y) as [number, number, number];
    const top = rng() < 0.5;
    const right = top ? a : c;
    return {
      prompt: `Three neurons sit at ${shuffle(rng, [a, b, c]).map((v) => `-${v}`).join(", ")} millivolts. Which voltage is ${top ? "highest" : "lowest"}?`,
      answer: choice(rng, { text: `-${right}`, ask: "Where would the other two sit on a thermometer?" },
        [a, b, c].filter((v) => v !== right).map((v) => ({ text: `-${v}`, ask: `Is ${v} below zero ${top ? "warmer" : "colder"} than ${right} below zero?` }))),
      hints: {
        nudge: "Which one is closest to zero, and which is furthest below it?",
        pointer: "Below zero, bigger digits mean lower down.",
        similar: "Out of -5, -9 and -2, the highest is -2 and the lowest is -9.",
        walkthrough: `From high to low they run -${a}, -${b}, -${c}. So the ${top ? "highest" : "lowest"} is -${right}.`,
      },
    };
  },
};

const b1Move: Generator = {
  id: "b1-move", skill: "B1",
  make: (rng) => {
    const start = int(rng, 55, 85);
    const by = int(rng, 6, 25);
    const up = rng() < 0.6;
    const end = up ? -start + by : -start - by;
    return numberTask(`A neuron sits at -${start} millivolts. Its voltage ${up ? "rises" : "falls"} by ${by}. Where is it now?`, end, "millivolts",
      "Which way does it move on the voltage line, and by how many steps?",
      [
        { value: -end, ask: "The size is right. Which side of zero is the neuron on?" },
        { value: up ? -start - by : -start + by, ask: `That moves it the other way. Does ${up ? "rising" : "falling"} go towards zero, or away?` },
      ],
      {
        nudge: `Does ${up ? "rising" : "falling"} take it towards zero, or further below?`,
        pointer: `Start at -${start} and count ${by} steps ${up ? "up" : "down"}.`,
        similar: up ? "From -30, rising by 12 leaves it 18 below zero, at -18." : "From -30, falling by 12 leaves it 42 below zero, at -42.",
        walkthrough: `It starts ${start} below zero and moves ${by} ${up ? "towards zero" : "further away"}. ${start} ${up ? "-" : "+"} ${by} = ${-end}, so it is at ${end}.`,
      });
  },
};

const b1Percent: Generator = {
  id: "b1-percent", skill: "B1",
  make: (rng) => {
    const whole = pick(rng, [10, 20, 25, 50]);
    const part = int(rng, 2, whole - 1);
    const value = (part * 100) / whole;
    return numberTask(`A mouse gets ${part} of ${whole} choices right. What percentage is that?`, value, "%",
      "If the mouse had 100 chances and kept the same share, how many would it get right?",
      [
        { value: part, ask: "That is the count. How many would it be out of 100?" },
        { value: 100 - value, ask: "That is the share it got wrong. What about the share it got right?" },
      ],
      {
        nudge: "How many times does the whole fit into 100?",
        pointer: `${whole} goes into 100 exactly ${100 / whole} times. Do the same to the part.`,
        similar: "2 out of 5 choices: 5 goes into 100 twenty times, and 2 × 20 is 40. So it is 40%.",
        walkthrough: `${whole} × ${100 / whole} = 100, so do the same to ${part}. ${part} × ${100 / whole} = ${value}. The answer is ${value}%.`,
      });
  },
};

const b1Same: Generator = {
  id: "b1-same", skill: "B1",
  make: (rng) => {
    const rows = [["1/2", "0.5", "50%"], ["1/4", "0.25", "25%"], ["3/4", "0.75", "75%"], ["1/10", "0.1", "10%"], ["1/5", "0.2", "20%"], ["2/5", "0.4", "40%"], ["9/10", "0.9", "90%"]] as const;
    const row = pick(rng, rows);
    const [from, to] = shuffle(rng, [0, 1, 2]) as [0 | 1 | 2, 0 | 1 | 2];
    const others = shuffle(rng, rows.filter((r) => r !== row)).slice(0, 2);
    return {
      prompt: `Which of these is the same share as ${row[from]}?`,
      answer: choice(rng, { text: row[to], ask: "How would you write the same share a third way?" },
        others.map((o) => ({ text: o[to], ask: `Picture a cake. Is ${o[to]} of it the same slice as ${row[from]}?` }))),
      hints: {
        nudge: "Out of 100 pieces of cake, how many would this be?",
        pointer: "Turn each one into a number out of 100, then compare.",
        similar: "3/10 means 3 pieces out of 10. That is 30 out of 100, so it is 30% or 0.3.",
        walkthrough: `${row[0]}, ${row[1]} and ${row[2]} are three ways to write the same share. So the match is ${row[to]}.`,
      },
    };
  },
};

// B2. Big, small and units

const b2Milliseconds: Generator = {
  id: "b2-ms", skill: "B2",
  make: (rng) => {
    const tenths = int(rng, 1, 9);
    const hundredths = rng() < 0.5;
    const seconds = hundredths ? `0.0${tenths}` : `0.${tenths}`;
    const value = tenths * (hundredths ? 10 : 100);
    return numberTask(`A signal lasts ${seconds} seconds. How many milliseconds is that?`, value, "milliseconds",
      "There are 1000 milliseconds in one second. What share of them is this?",
      [
        { value: value / 10, ask: "Close. How many times must you multiply by 10 to get from seconds to milliseconds?" },
        ...(value * 10 < 1000 ? [{ value: value * 10, ask: "Would that be longer than the time you started with?" }] : []),
        { value: tenths, ask: "Where did the zeros go? How many milliseconds are in one whole second?" },
      ],
      {
        nudge: "Are milliseconds bigger or smaller than seconds? So will there be more of them, or fewer?",
        pointer: "Multiply by 1000. That moves the point three places to the right.",
        similar: "0.25 seconds is 0.25 × 1000, which is 250 milliseconds.",
        walkthrough: `${seconds} × 1000 = ${value}, so it lasts ${value} milliseconds.`,
      });
  },
};

const b2Hertz: Generator = {
  id: "b2-hertz", skill: "B2",
  make: (rng) => {
    const [ms, times] = pick(rng, [[500, 2], [250, 4], [200, 5], [100, 10]] as const);
    const spikes = int(rng, 2, 12);
    const value = spikes * times;
    return numberTask(`A neuron fires ${spikes} spikes in ${ms} milliseconds. How many hertz is that?`, value, "hertz",
      "Hertz counts spikes in one whole second. How many would there be?",
      [
        { value: spikes, ask: "That is the count so far. Was it a whole second?" },
        { value: spikes / times, ask: "In a whole second, would you count more spikes than this, or fewer?" },
      ].filter((s) => Number.isInteger(s.value)),
      {
        nudge: `How many times does ${ms} milliseconds fit into one second?`,
        pointer: "One second is 1000 milliseconds. Find how many of these stretches fill it.",
        similar: "9 spikes in 500 milliseconds: two of those stretches fill a second, so 2 × 9 is 18 hertz.",
        walkthrough: `${ms} milliseconds fits into 1000 exactly ${times} times. ${spikes} × ${times} = ${value} hertz.`,
      });
  },
};

const b2Wait: Generator = {
  id: "b2-wait", skill: "B2",
  make: (rng) => {
    const rate = pick(rng, [2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200]);
    const value = 1000 / rate;
    return numberTask(`A neuron fires at a steady ${rate} hertz. How many milliseconds pass from one spike to the next?`, value, "milliseconds",
      `${rate} waits must fill one second. How long is each?`,
      [{ value: rate, ask: "That is how many spikes there are in a second. How long is the gap between two of them?" }],
      {
        nudge: "If the neuron fires faster, does each wait get longer or shorter?",
        pointer: `Share 1000 milliseconds equally between ${rate} waits.`,
        similar: "At 500 hertz, 1000 ÷ 500 is 2. Each wait is 2 milliseconds.",
        walkthrough: `1000 ÷ ${rate} = ${value}, so each wait is ${value} milliseconds.`,
      });
  },
};

const digits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const b2Power: Generator = {
  id: "b2-power", skill: "B2",
  make: (rng) => {
    const power = int(rng, 2, 9);
    const lead = pick(rng, [2, 3, 4, 5, 6, 7, 8]);
    const small = rng() < 0.4 && power < 7;
    const write = (p: number) => (small ? `0.${"0".repeat(p - 1)}${lead}` : (lead * 10 ** p).toLocaleString("en-GB"));
    const right = `${lead} × 10${small ? "⁻" : ""}${digits[power]}`;
    return {
      prompt: `Which number is ${right}?`,
      answer: choice(rng, { text: write(power), ask: "What would one more power of ten do to it?" }, [
        { text: write(power - 1), ask: `Count the places. Did the point move ${power} times?` },
        { text: write(power + 1), ask: `Count the places. Did the point move more than ${power} times?` },
      ]),
      hints: {
        nudge: small ? "What does the minus sign tell you: multiply, or divide?" : "How many tens are being multiplied together?",
        pointer: `Start from ${lead}. Move the point ${power} places to the ${small ? "left" : "right"}.`,
        similar: small ? "9 × 10⁻² means divide 9 by 10 twice: 0.9, then 0.09." : "9 × 10² means multiply 9 by 10 twice: 90, then 900.",
        walkthrough: `${small ? "Divide" : "Multiply"} ${lead} by 10, ${power} times over. That gives ${write(power)}.`,
      },
    };
  },
};

// B3. Letters that hold numbers

const b3Forwards: Generator = {
  id: "b3-forwards", skill: "B3",
  make: (rng) => {
    const rest = stepped(rng, 60, 80, 1);
    const grip = int(rng, 2, 6);
    const push = int(rng, 2, 9);
    const value = -rest + grip * push;
    return numberTask(`V = E + R × I. Here E is -${rest}, R is ${grip} and I is ${push}. What is V?`, value, "millivolts",
      "Multiply first, then add. What do you get?",
      [
        { value: -rest + grip + push, ask: "Did you multiply R by I, or add them?" },
        { value: (-rest + grip) * push, ask: "Which comes first here: the multiplying or the adding?" },
        { value: grip * push, ask: "That is the climb. Where did the climb start?" },
      ],
      {
        nudge: "Which part of the formula should you work out first?",
        pointer: "Work out R × I. Then add it to E.",
        similar: "If E is -50, R is 3 and I is 4, then 3 × 4 is 12. And -50 + 12 is -38.",
        walkthrough: `${grip} × ${push} = ${grip * push}. Then -${rest} + ${grip * push} = ${value}.`,
      });
  },
};

const b3Backwards: Generator = {
  id: "b3-backwards", skill: "B3",
  make: (rng) => {
    const times = int(rng, 2, 6);
    const plus = int(rng, 1, 12);
    const input = int(rng, 2, 12);
    const out = times * input + plus;
    return numberTask(`Rate = ${times} × input + ${plus}. The rate is ${out}. What was the input?`, input, "",
      "Which step can you undo first?",
      [
        { value: out - plus, ask: `You took away the ${plus}. What did the ${times} do to the input?` },
        { value: times * out + plus, ask: `Is ${out} what went in, or what came out?` },
      ],
      {
        nudge: "What was the last thing done to the input?",
        pointer: `Take away ${plus} first. Then share what is left by ${times}.`,
        similar: "Rate = 7 × input + 3, and the rate is 31. 31 - 3 is 28, and 28 ÷ 7 is 4.",
        walkthrough: `${out} - ${plus} = ${out - plus}. Then ${out - plus} ÷ ${times} = ${input}.`,
      });
  },
};

const b3Rearrange: Generator = {
  id: "b3-rearrange", skill: "B3",
  make: (rng) => {
    const [whole, a, b, story] = pick(rng, [
      ["distance", "speed", "time", "A signal travels along a nerve."],
      ["spikes", "rate", "seconds", "A neuron fires steadily."],
      ["climb", "grip", "push", "A push lifts a neuron's voltage."],
      ["total", "average", "tries", "You add up every count."],
      ["cost", "price", "mice", "The lab buys some mice."],
    ] as const);
    const [want, other] = rng() < 0.5 ? [a, b] : [b, a];
    return {
      prompt: `${story} ${whole} = ${a} × ${b}. You know the ${whole} and the ${other}. How do you find the ${want}?`,
      answer: choice(rng, { text: `${whole} ÷ ${other}`, ask: "Can you check it by putting in small numbers?" }, [
        { text: `${whole} × ${other}`, ask: "Multiplying was how the formula ran forwards. What undoes it?" },
        { text: `${whole} - ${other}`, ask: "Taking away undoes adding. What undoes multiplying?" },
        { text: `${other} ÷ ${whole}`, ask: "Try 12 = 3 × 4. Which way round must you divide to get back to 3?" },
      ]),
      hints: {
        nudge: "What undoes multiplying?",
        pointer: "Try it with 12 = 3 × 4. If you know 12 and 4, how do you get 3?",
        similar: "Pay = hours × wage. If you know the pay and the wage, then hours = pay ÷ wage.",
        walkthrough: `The ${whole} was made by multiplying. Dividing by the ${other} undoes that, and leaves the ${want}.`,
      },
    };
  },
};

// B4. Reading a graph

const steadyLine = (from: number, to: number, y: Figure["y"], summary: string): Figure => ({
  summary, y,
  points: [[0, from], [100, to]],
  x: { label: "Time (milliseconds)", min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
});

const b4Read: Generator = {
  id: "b4-read", skill: "B4",
  make: (rng) => {
    const slope = pick(rng, [1, 2, 3, 4]); // spikes for every 10 milliseconds
    const base = pick(rng, [0, 5, 10]);
    const at = pick(rng, [20, 40, 60, 80]);
    const value = base + (slope * at) / 10;
    const swap = rng() < 0.4;
    const answer = swap ? at : value;
    const near = swap ? 3 : 1;
    const figure = steadyLine(base, base + slope * 10, { label: "Spikes so far", min: 0, max: 50, ticks: [0, 10, 20, 30, 40, 50] },
      `A straight line that starts at ${base} and climbs to ${base + slope * 10} spikes at 100 milliseconds.`);
    const task = numberTask(swap ? `When does the count reach ${value} spikes?` : `How many spikes are there by ${at} milliseconds?`, answer, swap ? "milliseconds" : "spikes",
        swap ? `Find ${value} on the upright axis. Go across to the line, then down. Where do you land?` : `Find ${at} on the flat axis. Go up to the line, then across. Where do you land?`,
        // A reading from a picture may be a little off.
        [{ value: swap ? value : at, ask: "That number was in the question. Which axis holds the answer?" }].filter((s) => Math.abs(s.value - answer) > near),
        {
          nudge: "Which axis holds the number in the question?",
          pointer: swap ? "Start on the upright axis. Go across to the line, then straight down." : "Start on the flat axis. Go straight up to the line, then across.",
          similar: "On a graph of height against age, find age 10 on the flat axis. Go up to the line, and read the height on the side.",
          walkthrough: `The line passes above ${at} milliseconds at a height of ${value} spikes. So the answer is ${answer}.`,
        }, figure);
    return { ...task, answer: { ...task.answer, tolerance: near } as Exercise["answer"] };
  },
};
const b4Axis: Generator = {
  id: "b4-axis", skill: "B4",
  make: (rng) => {
    const small = int(rng, 4, 18) * 5;
    const rise = pick(rng, [2, 3, 4, 5]);
    const start = small - rise;
    const names = pick(rng, [["Monday", "Tuesday"], ["Quiet", "Music"], ["Rest", "Coffee"], ["Left", "Right"]] as const);
    return {
      prompt: `A bar graph starts at ${start}. "${names[0]}" is ${small} and "${names[1]}" is ${small + rise}. The second bar looks twice as tall. What is true?`,
      answer: choice(rng, { text: `${names[1]} is ${rise} more`, ask: "How would the bars look if the graph started at 0?" }, [
        { text: `${names[1]} is twice as big`, ask: `Is ${small + rise} twice ${small}?` },
        { text: "The numbers are false", ask: "Did the graph change the numbers, or only how they look?" },
      ]),
      hints: {
        nudge: "What do the numbers say, if you cover up the bars?",
        pointer: `Compare ${small} with ${small + rise}. Ignore how tall the bars look.`,
        similar: "Bars of 30 and 33 on a graph that starts at 27 look like 3 and 6. The true difference is 3.",
        walkthrough: `The bars stand ${rise} and ${2 * rise} above the start, so one looks double. But ${small + rise} - ${small} = ${rise}.`,
      },
    };
  },
};

const b4Slope: Generator = {
  id: "b4-shape", skill: "B4",
  make: (rng) => {
    const kind = pick(rng, ["rising", "falling", "flat"] as const);
    const low = -int(rng, 70, 80);
    const high = -int(rng, 40, 55);
    const [from, to] = kind === "rising" ? [low, high] : kind === "falling" ? [high, low] : [low, low];
    const words = { rising: "The voltage went up", falling: "The voltage went down", flat: "The voltage stayed the same" };
    const asks = {
      rising: "Go from left to right along the line. Does it end higher than it began?",
      falling: "Go from left to right along the line. Does it end lower than it began?",
      flat: "Compare the two ends of the line. Are they level?",
    };
    return {
      prompt: "What happened to this neuron as time passed?",
      figure: steadyLine(from, to, { label: "Voltage (millivolts)", min: -90, max: -30, ticks: [-90, -70, -50, -30] },
        `A straight line from ${from} millivolts at the start to ${to} at 100 milliseconds.`),
      answer: choice(rng, { text: words[kind], ask: "What number did it start at, and what did it end at?" },
        (Object.keys(words) as (keyof typeof words)[]).filter((k) => k !== kind).map((k) => ({ text: words[k], ask: asks[k] }))),
      hints: {
        nudge: "Which way does time run on this graph?",
        pointer: "Read the height at the left end. Then read it at the right end.",
        similar: "A line that starts at 10 degrees and ends at 25 shows a day getting warmer.",
        walkthrough: `It starts at ${from} and ends at ${to}. ${words[kind]}.`,
      },
    };
  },
};

// B5. Machines

const b5Run: Generator = {
  id: "b5-run", skill: "B5",
  make: (rng) => {
    const a = int(rng, 2, 7);
    const b = int(rng, 1, 12);
    const x = int(rng, 2, 10);
    const value = a * x + b;
    return numberTask(`A machine's rule is f(x) = ${a} × x + ${b}. What is f(${x})?`, value, "",
      `Put ${x} wherever you see x. What comes out?`,
      [
        { value: a * (x + b), ask: `Which comes first: multiplying by ${a}, or adding ${b}?` },
        { value: a * x, ask: "Good start. Is there a step left in the rule?" },
        { value: a + x + b, ask: `Does the rule add ${a} and x, or multiply them?` },
      ],
      {
        nudge: "Which number goes into the machine?",
        pointer: `Swap x for ${x}. Multiply first, then add.`,
        similar: "If f(x) = 8 × x + 3, then f(2) is 8 × 2 + 3, which is 19.",
        walkthrough: `${a} × ${x} = ${a * x}. Then ${a * x} + ${b} = ${value}.`,
      });
  },
};

const b5Shape: Generator = {
  id: "b5-shape", skill: "B5",
  make: (rng) => {
    const kind = pick(rng, ["line", "curve", "threshold"] as const);
    const k = int(rng, 2, 8);
    const jump = int(rng, 2, 4);
    const outputs = [1, 2, 3, 4, 5].map((x) => (kind === "line" ? k * x : kind === "threshold" ? (x > jump ? k * 5 : 0) : k * [8, 12, 14, 15, 15][x - 1]!));
    const words = { line: "A straight line", curve: "A curve that levels off", threshold: "A threshold" };
    const asks = {
      line: "Is the step from one output to the next always the same size?",
      curve: "Do the steps shrink little by little?",
      threshold: "Is there one sudden jump, with nothing before it?",
    };
    return {
      prompt: `Inputs of 1, 2, 3, 4 and 5 give ${outputs.slice(0, 4).join(", ")} and ${outputs[4]}. Which shape is this?`,
      answer: choice(rng, { text: words[kind], ask: "What would you expect an input of 6 to give?" },
        (Object.keys(words) as (keyof typeof words)[]).filter((w) => w !== kind).map((w) => ({ text: words[w], ask: asks[w] }))),
      hints: {
        nudge: "How big is each step from one output to the next?",
        pointer: "Write down the four gaps between the five outputs.",
        similar: "Outputs 6, 12, 18, 24 and 30 have gaps of 6, 6, 6 and 6. Equal gaps make a straight line.",
        walkthrough: `The gaps are ${outputs.slice(1).map((o, i) => o - outputs[i]!).join(", ")}. ${{ line: "They are all equal, so it is a straight line.", curve: "They shrink towards nothing, so it is a curve that levels off.", threshold: "There is one jump and nothing else, so it is a threshold." }[kind]}`,
      },
    };
  },
};

const b5Rule: Generator = {
  id: "b5-rule", skill: "B5",
  make: (rng) => {
    const a = int(rng, 2, 9);
    const x = int(rng, 3, 6);
    const next = int(rng, 7, 12);
    const value = a * next;
    return numberTask(`Tests show this machine is a straight line through zero. An input of ${x} gives ${a * x}. What does ${next} give?`, value, "",
      "How much comes out for each 1 that goes in?",
      [
        { value: a * x + (next - x), ask: `The input went up by ${next - x}. Does the output go up by the same amount?` },
        { value: a, ask: "That is what one step gives. How many steps go in this time?" },
      ],
      {
        nudge: "What would an input of 1 give?",
        pointer: `Share ${a * x} between ${x} to find what each 1 gives.`,
        similar: "If 2 gives 22, each 1 gives 11. So 5 gives 5 × 11, which is 55.",
        walkthrough: `${a * x} ÷ ${x} = ${a} for each 1. So ${next} gives ${next} × ${a} = ${value}.`,
      });
  },
};

// B6. Growth and fading

const b6Fade: Generator = {
  id: "b6-fade", skill: "B6",
  make: (rng) => {
    const steps = int(rng, 2, 4);
    const end = int(rng, 1, 12);
    const start = end * 2 ** steps;
    const chain = Array.from({ length: steps + 1 }, (_, i) => start / 2 ** i);
    return numberTask(`A voltage is ${start} above rest. It halves every step. How much is left after ${steps} steps?`, end, "",
      "Halve the last number each time. Where do you end up?",
      [
        { value: 0, ask: "It loses half of what is left. Does half of something ever leave nothing?" },
        { value: start / 2, ask: `That is one step. What happens in the other ${steps - 1}?` },
        ...(start % (2 * steps) === 0 ? [{ value: start / (2 * steps), ask: `Did you divide by 2 again and again, or once by 2 × ${steps}?` }] : []),
      ],
      {
        nudge: "Does each step take the same amount, or the same share?",
        pointer: "Write the numbers in a row. Each one is half of the one before.",
        similar: "From 200, three halvings give 100, 50, then 25.",
        walkthrough: `${chain.join(", then ")}. After ${steps} steps, ${end} ${end === 1 ? "is" : "are"} left.`,
      });
  },
};

const b6Count: Generator = {
  id: "b6-count", skill: "B6",
  make: (rng) => {
    const steps = int(rng, 2, 6);
    const start = pick(rng, [1, 2, 3, 5, 10]);
    const end = start * 2 ** steps;
    const grow = rng() < 0.5;
    const chain = Array.from({ length: steps + 1 }, (_, i) => (grow ? start * 2 ** i : end / 2 ** i));
    return numberTask(grow ? `A group of ${plural(start, "cell")} doubles every day. After how many days are there ${end}?` : `A signal of ${end} halves every step. After how many steps is it ${start}?`,
      steps, grow ? "days" : "steps",
      `Count the ${grow ? "doublings" : "halvings"} one at a time. How many are there?`,
      [
        { value: end / start, ask: `That is how many times ${grow ? "bigger" : "smaller"} it got. How many ${grow ? "doublings" : "halvings"} does that take?` },
        { value: steps + 1, ask: "Did you count the starting number as a step?" },
      ],
      {
        nudge: `What is it after one ${grow ? "day" : "step"}? And after two?`,
        pointer: `Write the numbers in a row, and count the ${grow ? "doublings" : "halvings"} between them.`,
        similar: "From 7 to 56: 7, 14, 28, 56. That is three doublings.",
        walkthrough: `${chain.join(", ")}. That is ${steps} ${grow ? "doublings" : "halvings"}. The answer is ${steps}.`,
      });
  },
};

const b6Kind: Generator = {
  id: "b6-kind", skill: "B6",
  make: (rng) => {
    const multiplies = rng() < 0.5;
    const up = rng() < 0.5;
    const start = int(rng, 1, 6);
    const by = int(rng, 3, 12);
    const rising = [0, 1, 2, 3].map((i) => (multiplies ? start * 2 ** i : start + by * i));
    const list = up ? rising : [...rising].reverse();
    const right = multiplies ? "It multiplies by the same number each step" : "It changes by the same amount each step";
    const wrong = multiplies ? "It changes by the same amount each step" : "It multiplies by the same number each step";
    return {
      prompt: `A value goes ${list.join(", ")}. What kind of change is this?`,
      answer: choice(rng, { text: right, ask: "What would the next number be?" }, [
        { text: wrong, ask: multiplies ? "How big is the first gap, and how big is the last one?" : "Divide each number by the one before. Do you always get the same answer?" },
        { text: "There is no pattern", ask: "Compare each number with the one before it. What do you notice?" },
      ]),
      hints: {
        nudge: "Are the gaps between the numbers equal?",
        pointer: "First check the gaps. If they differ, check whether each number is double or half the one before.",
        similar: "5, 15, 45 has gaps of 10 and 30, so the gaps differ. But each number is 3 times the last, so it multiplies.",
        walkthrough: multiplies ? `Each number is ${up ? "double" : "half"} the one before. So it multiplies by the same number, which is exponential change.` : `Every gap is ${by}. So it changes by the same amount, which makes a straight line.`,
      },
    };
  },
};

// B7. Shorthand

const listOf = (rng: Rng, length: number, max: number) => Array.from({ length }, () => int(rng, 1, max));

const b7Sum: Generator = {
  id: "b7-sum", skill: "B7",
  make: (rng) => {
    const x = listOf(rng, 5, 9);
    const from = int(rng, 1, 3);
    const to = int(rng, from + 1, Math.min(5, from + 2));
    const chosen = x.slice(from - 1, to);
    const value = chosen.reduce((a, b) => a + b, 0);
    const all = x.reduce((a, b) => a + b, 0);
    return numberTask(`The list x is ${x.join(", ")}. What is Σ xᵢ, from i = ${from} to ${to}?`, value, "",
      "Which places in the list does the line name? Add what sits in them.",
      [
        { value: all, ask: "That adds the whole list. Where should you start and stop?" },
        { value: from + to, ask: "Those are the places. What values sit in them?" },
      ],
      {
        nudge: "Do the numbers after i say what to add, or where to look?",
        pointer: `Count along the list to place ${from}. Add everything from there to place ${to}.`,
        similar: "For the list 10, 20, 30, 40 and i from 3 to 4, add the third and fourth: 30 + 40 = 70.",
        walkthrough: `Places ${from} to ${to} hold ${chosen.join(", ")}. ${chosen.join(" + ")} = ${value}.`,
      });
  },
};

const b7Place: Generator = {
  id: "b7-place", skill: "B7",
  make: (rng) => {
    const x = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 15]).slice(0, 5);
    const i = int(rng, 1, 5);
    const value = x[i - 1]!;
    return numberTask(`Spike counts x are ${x.join(", ")}. What is x${"₀₁₂₃₄₅"[i]}?`, value, "spikes",
      "The small number says which place to look in. What sits there?",
      [
        { value: i, ask: "That is the place. What number sits in it?" },
        { value: i * x[0]!, ask: "The small number is a label. Does it multiply anything?" },
      ],
      {
        nudge: "What job does the small number do?",
        pointer: "Number the list from the left, starting at 1.",
        similar: "For the list 20, 30, 40, x₂ is the second value, which is 30.",
        walkthrough: `Count along to place ${i}. The value there is ${value}.`,
      });
  },
};

const b7Mean: Generator = {
  id: "b7-mean", skill: "B7",
  make: (rng) => {
    const mean = int(rng, 4, 12);
    const a = int(rng, 1, 3);
    const b = int(rng, 1, 3);
    const x = shuffle(rng, [mean - a, mean + a, mean - b, mean + b]);
    const sum = 4 * mean;
    return numberTask(`Spike counts are ${x.join(", ")}. What is the average, (Σ xᵢ) ÷ N?`, mean, "spikes",
      "Add all the counts. Then share the total equally. What is each share?",
      [
        { value: sum, ask: "That is the total. What does ÷ N ask you to do next?" },
        { value: x[0]!, ask: "That is only the first count. What do all of them add up to?" },
      ],
      {
        nudge: "How many counts are there?",
        pointer: "Σ says add them all. N is how many there are.",
        similar: "For 1, 2 and 6, the total is 9. There are 3 counts, so the average is 9 ÷ 3, which is 3.",
        walkthrough: `${x.join(" + ")} = ${sum}. There are 4 counts, and ${sum} ÷ 4 = ${mean}.`,
      });
  },
};

const readings: { line: string; right: string; wrong: [string, string][] }[] = [
  { line: "ΔV = 15", right: "The voltage changed by 15", wrong: [["The voltage is 15", "What does the triangle Δ add to the V?"], ["D times V is 15", "Is Δ a number, or a nickname for an idea?"]] },
  { line: "Δt = 2 ms", right: "2 milliseconds passed", wrong: [["The time is 2 o'clock", "Does Δ mean a moment, or a change?"], ["It happened twice", "What unit is written after the 2?"]] },
  { line: "τ = 20 ms", right: "The time that sets the fading speed is 20 milliseconds", wrong: [["The threshold is 20 milliseconds", "Which Greek letter marks a threshold?"], ["The change in time is 20 milliseconds", "Which Greek letter means a change?"]] },
  { line: "θ = -50", right: "The threshold is -50", wrong: [["The average is -50", "Which Greek letter often means an average?"], ["The change is -50", "Which Greek letter means a change?"]] },
  { line: "μ = 8", right: "The average is 8", wrong: [["The total is 8", "Which Greek letter says \"add these up\"?"], ["The threshold is 8", "Which Greek letter marks a threshold?"]] },
  { line: "V > θ", right: "The voltage is above the threshold", wrong: [["The voltage is below the threshold", "Which side does the wide end of > face?"], ["The voltage equals the average", "Which letter would mean an average?"]] },
  { line: "x₄ = 9", right: "The fourth value is 9", wrong: [["Four times x is 9", "Is the 4 beside the x, or small and low?"], ["The ninth value is 4", "Which number is the label, and which is the value?"]] },
  { line: "Σ xᵢ = 30", right: "The values add up to 30", wrong: [["The average is 30", "Does this line share anything out?"], ["There are 30 values", "Does Σ count the values, or add them?"]] },
];
const b7Read: Generator = {
  id: "b7-read", skill: "B7",
  make: (rng) => {
    const { line, right, wrong } = pick(rng, readings);
    return {
      prompt: `How would you read this out loud? ${line}`,
      answer: choice(rng, { text: right, ask: "Which symbol told you that?" }, wrong.map(([text, ask]) => ({ text, ask }))),
      hints: {
        nudge: "What is the nickname for each symbol?",
        pointer: "Δ is a change, τ a fading time, θ a threshold, μ an average, and Σ says add.",
        similar: "Δx = 3 reads as \"x changed by 3\".",
        walkthrough: `Say each symbol's idea in order. That gives: ${right.charAt(0).toLowerCase()}${right.slice(1)}.`,
      },
    };
  },
};

/** Every kind of task in Track B, in lesson order. */
export const practice: Generator[] = [
  b1Higher, b1Move, b1Percent, b1Same,
  b2Milliseconds, b2Hertz, b2Wait, b2Power,
  b3Forwards, b3Backwards, b3Rearrange,
  b4Read, b4Axis, b4Slope,
  b5Run, b5Shape, b5Rule,
  b6Fade, b6Count, b6Kind,
  b7Sum, b7Place, b7Mean, b7Read,
];
