import type { Generator } from "../../../src/engine/practice";
import { int, pick } from "../../../src/engine/random";
import { hints } from "../../build";
import { make, num, which, write, type Slip } from "../exercises";

const list = (x: number[]) => x.join(", ");
const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const minus = (n: number) => String(n).replace("-", "−");

export const practice: Generator[] = [
  // E1. How steep is it here?
  make("E1", "slope", (rng) => {
    const [per, time] = [int(rng, 2, 9) * (rng() < 0.4 ? -1 : 1), int(rng, 2, 5)];
    const from = -int(rng, 55, 75);
    return num(`A voltage goes from ${from} to ${from + per * time} millivolts in ${time} milliseconds. What is the slope?`, per, "mV per ms", "How much did it change, and how long did that take?",
      [[per * time, "That is the whole change. How much is it per millisecond?"], [-per, "Is the voltage rising or falling?"], [from + per * time, "That is where it ends. How fast did it get there?"]],
      hints("Which two differences do you need?", "Take the end minus the start. Then divide by the time.", "From 10 to 16 in 3 seconds: 6 ÷ 3 = 2 per second.", `The change is ${minus(per * time)}. ${minus(per * time)} ÷ ${time} = ${minus(per)}.`));
  }),
  make("E1", "sign", (rng) => {
    const [story, answer] = pick(rng, [
      ["The voltage is at the very top of a smooth bump.", 0], ["The firing rate sinks from 40 towards 10.", -1], ["The mouse runs away from its nest. Look at its distance.", 1],
      ["The voltage has settled and stays the same.", 0], ["The voltage climbs from its lowest point.", 1], ["A drug leaves the blood. Look at the amount.", -1],
    ] as const);
    const names = ["Below 0", "Exactly 0", "Above 0"];
    return which(rng, `${story} What is the slope at that moment?`, [names[answer + 1]!, "What would the curve look like a moment later?"],
      [["Below 0", "Is the value going down?"], ["Exactly 0", "Is it standing still at that moment?"], ["Above 0", "Is the value going up?"]],
      hints("Is it going up, going down, or standing still?", "Up means above 0, down means below 0, and flat means 0.", "A bath that is draining has a slope below 0.", `The answer is: ${names[answer + 1]!.toLowerCase()}.`));
  }),
  make("E1", "peak", (rng) => {
    const values = pick(rng, [[2, 5, 11, 14, 15, 12], [1, 2, 9, 13, 14, 9], [3, 11, 16, 18, 19, 15], [4, 6, 9, 17, 20, 16]]);
    const steps = values.slice(1).map((v, i) => v - values[i]!);
    const best = steps.indexOf(Math.max(...steps));
    return num(`A rate is measured once a second: ${list(values)}. What is the largest slope between two neighbours?`, steps[best]!, "per second", "By how much does each value differ from the one before?",
      [[Math.max(...values), "Is that the highest value, or the largest change?"], [values.at(-1)! - values[0]!, "Is that the change over the whole time?"]],
      hints("Which jump is the largest?", "Subtract each value from the next.", "For 1, 4, 5: the changes are 3 and 1. The largest is 3.", `The changes are ${steps.map(minus).join(", ")}. The largest is ${steps[best]}.`));
  }),
  make("E1", "write", (rng) => {
    const v = Array.from({ length: 6 }, () => -int(rng, 40, 75));
    const dt = pick(rng, [0.1, 0.5, 2]);
    return write(`v holds voltages, one every ${dt} milliseconds. Store the slope between each value and the next in slopes. Store the largest one in fastest.`, {
      packages: ["numpy"], starter: `import numpy as np\nv = np.array([${list(v)}])\n`,
      solution: `import numpy as np\nv = np.array([${list(v)}])\nslopes = np.diff(v) / ${dt}\nfastest = slopes.max()\n`,
      tests: [{ name: "slopes is right", code: `import numpy as np\nassert np.allclose(slopes, np.diff(v) / ${dt})`, ask: "Did you divide the changes by the time step?" }, { name: "fastest is the largest slope", code: `import numpy as np\nassert abs(fastest - (np.diff(v) / ${dt}).max()) < 1e-9`, ask: "Which NumPy tool gives the largest value?" }],
    }, hints("Which tool gives the change between neighbours?", "np.diff(v), divided by the time step. Then .max().", "np.diff(x) / 3 for steps of 3.", `slopes = np.diff(v) / ${dt}, then fastest = slopes.max()`));
  }, true),

  // E2. Rules that save time
  make("E2", "power", (rng) => {
    const n = int(rng, 2, 4);
    const x = int(rng, 2, n === 4 ? 3 : 5);
    return num(`What is the slope of x to the power ${n} at x = ${x}?`, n * x ** (n - 1), "", "Which number comes to the front, and what is left of the power?",
      [[x ** n, "Is that the height, or the slope?"], [n * x ** n, "Did you take one off the power?"], [x ** (n - 1), "What about the number that comes to the front?"], [n * x, n === 2 ? "Nearly. What is x to the power 1?" : "What happens to the rest of the power?"]],
      hints("What does the power rule do with the power?", "Bring it to the front. Then make the power one smaller.", "x to the power 5 at 2: 5 × 2 to the power 4 = 5 × 16 = 80.", `${n} × ${x} to the power ${n - 1} = ${n} × ${x ** (n - 1)} = ${n * x ** (n - 1)}.`));
  }),
  make("E2", "line", (rng) => {
    const [m, c, x] = [int(rng, 2, 12), int(rng, 1, 30), int(rng, 2, 40)];
    return num(`y = ${m} × x + ${c}. What is the slope at x = ${x}?`, m, "", "How much does y grow when x grows by 1?",
      [[m * x + c, "Is that the height, or the slope?"], [m + c, "Does the added number change the tilt of the line?"], [m * x, "Is a straight line steeper in some places than in others?"]],
      hints("Does a straight line change its tilt?", "The number in front of x is the slope everywhere.", "y = 3 × x + 100 has a slope of 3.", `The slope is ${m}, at x = ${x} and anywhere else.`));
  }),
  make("E2", "rule", (rng) => {
    const [q, right, ask] = pick(rng, [
      ["You need the slope of t × exp(−t). Which rule helps?", "The product rule", "Which two changing things are multiplied?"],
      ["You need the slope of (x + 1) to the power 5, a sum inside a power. Which rule helps?", "The chain rule", "What is the inner part, and what is the outer part?"],
      ["You need the slope of x to the power 7. Which rule is enough?", "The power rule", "What comes to the front?"],
    ] as const);
    return which(rng, q, [right, ask], [["The product rule", "Are two changing things multiplied here?"], ["The chain rule", "Is one thing tucked inside another here?"], ["The power rule", "Is there more here than one power of the variable?"]],
      hints("Is there one power, two things multiplied, or one thing inside another?", "Multiplied: product rule. Inside: chain rule. One power: power rule.", "sin(x squared) has x squared inside, so it needs the chain rule.", `It is ${right.toLowerCase()}.`));
  }),
  make("E2", "chain", (rng) => {
    const [a, b] = [int(rng, 2, 9), int(rng, 2, 9)];
    return num(`A voltage rises ${a} millivolts for each unit of input. The firing rate rises ${b} spikes a second for each millivolt. How much does the rate rise for each unit of input?`, a * b, "spikes a second", "One unit gives how many millivolts, and what does each of those give?",
      [[a + b, "Does each millivolt count once, or does each bring its own spikes?"], [b, "Is that for one millivolt, or for one unit of input?"], [a, "Is that millivolts, or spikes?"]],
      hints("How are the two steps linked?", "This is the chain rule: multiply the two slopes.", "3 metres of rope per knot, and 2 coins per metre: 6 coins per knot.", `${a} millivolts per unit, times ${b} per millivolt: ${a * b}.`));
  }),
  make("E2", "write", (rng) => {
    const [n, c] = [int(rng, 2, 6), int(rng, 2, 9)];
    return write(`Write a function slope(x) that returns the slope of ${c} * x ** ${n}. Use the power rule.`, {
      solution: `def slope(x):\n    return ${c * n} * x ** ${n - 1}\n`,
      tests: [{ name: "It is right at x = 1", code: `assert abs(slope(1) - ${c * n}) < 1e-6`, ask: "Is the front number multiplied by the power?" }, { name: "It is right at x = 3", code: `assert abs(slope(3) - ${c * n * 3 ** (n - 1)}) < 1e-6`, ask: "Is the power one smaller now?" }],
    }, hints("What happens to a number that is already in front?", "Multiply it by the power, and take one off the power.", "For 5 * x ** 3: return 15 * x ** 2.", `def slope(x): and then return ${c * n} * x ** ${n - 1}`));
  }, true),

  // E3. Letting the computer do it
  make("E3", "measure", (rng) => {
    const x = int(rng, 2, 9);
    const h = pick(rng, [1, 2]);
    return num(`Measure the slope of x squared at ${x} with a step of ${h}. Use (height at ${x + h} minus height at ${x}) ÷ ${h}. What do you get?`, 2 * x + h, "", "What are the two heights?",
      [[2 * x, "That is the true slope. What does this rough measurement give?"], [(x + h) ** 2 - x ** 2, "Did you divide by the step?"]],
      hints("What is each height?", "Square both places, subtract, and divide by the step.", "At 1 with a step of 1: (4 − 1) ÷ 1 = 3. The true slope is 2.", `(${(x + h) ** 2} − ${x ** 2}) ÷ ${h} = ${2 * x + h}. The true slope is ${2 * x}, so the step is too long for a good answer.`));
  }),
  make("E3", "step", (rng) => {
    const large = rng() < 0.5;
    const step = large ? pick(rng, [1, 2, 5]) : pick(rng, ["0.000000000000001", "0.0000000000000001"]);
    return which(rng, `You measure the slope of a smooth curve with a step of ${step}, and the answer is poor. Why?`,
      [large ? "The step is so long that the curve bends within it" : "The step is so tiny that rounding swamps the difference", "What step would you try next?"],
      [["The step is so long that the curve bends within it", "Is this step long or tiny?"], ["The step is so tiny that rounding swamps the difference", "Is this step long or tiny?"], ["Smooth curves have no slope", "What did you read off in lesson E1?"]],
      hints("Is this step very long, or very short?", "Long steps cut across the curve. Tiny ones drown in rounding.", "0.00001 is usually a sensible choice.", large ? "It is long. The curve changes its tilt on the way." : "It is tiny. The two heights agree in nearly all of the digits that the computer keeps."));
  }),
  make("E3", "count", (rng) => {
    const n = int(rng, 20, 900);
    return num(`You take the slope between each of ${n} samples and the next one. How many slopes do you get?`, n - 1, "slopes", "How many gaps lie between two samples, or three?",
      [[n, "How many gaps are there between two fence posts?"], [n + 1, "Can there be more gaps than samples?"]],
      hints("How many gaps do three samples have?", "One fewer than the number of samples.", "10 samples give 9 slopes.", `${n} − 1 = ${n - 1}.`));
  }),
  make("E3", "write", (rng) => {
    const [name, f, x] = [...pick(rng, [["np.sin(x)", "np.sin"], ["np.exp(x)", "np.exp"], ["np.cos(x)", "np.cos"]] as const), int(rng, 1, 4)];
    return write(`Measure the slope of ${name} at x = ${x} with a step of 0.0001. Store it in slope.`, {
      packages: ["numpy"], starter: `import numpy as np\nx = ${x}\nh = 0.0001\n`,
      solution: `import numpy as np\nx = ${x}\nh = 0.0001\nslope = (${f}(x + h) - ${f}(x)) / h\n`,
      tests: [{ name: "slope is close to the true slope", code: `import numpy as np\nassert abs(slope - (${f}(${x} + 1e-6) - ${f}(${x} - 1e-6)) / 2e-6) < 0.01`, ask: "Is it the height ahead, minus the height here, over h?" }],
    }, hints("Which two heights do you need?", "One at x + h, and one at x. Put brackets round their difference.", "For x squared: ((x + h) ** 2 - x ** 2) / h.", `slope = (${f}(x + h) - ${f}(x)) / h`));
  }, true),

  // E4. Adding up slices
  make("E4", "slices", (rng) => {
    const rates = Array.from({ length: 4 }, () => int(rng, 2, 15));
    const width = int(rng, 2, 5);
    return num(`A neuron's rate is ${list(rates)} spikes a second, in four slices of ${width} seconds each. How many spikes is that in all?`, sum(rates) * width, "spikes", "How many spikes are there in one slice?",
      [[sum(rates), "Did each rate last for one second only?"], [Math.max(...rates) * width * 4, "Did it fire at its highest rate all the time?"]],
      hints("What is the area of one slice?", "Rate times width, for each slice. Then add.", "Rates 5 and 10 for 2 seconds each: 10 + 20 = 30.", `${rates.map((r) => `${r} × ${width}`).join(" + ")} = ${sum(rates) * width}.`));
  }),
  make("E4", "which", (rng) => {
    const [q, right, ask] = pick(rng, [
      ["You have a mouse's speed at each moment, and want the distance it ran.", "The integral of the speed", "How would you do it with slices?"],
      ["You have a mouse's distance at each moment, and want its speed.", "The derivative of the distance", "What would a flat stretch mean?"],
      ["You have the current into a cell at each moment, and want all the charge that came in.", "The integral of the current", "What is the width of a slice here?"],
      ["You have the voltage at each moment, and want to know how fast it changes.", "The derivative of the voltage", "Where would that be 0?"],
    ] as const);
    const thing = right.split(" of the ")[1]!;
    return which(rng, `${q} What do you need?`, [right, ask], [[`The integral of the ${thing}`, "Do you want a total from a rate, or a rate from a total?"], [`The derivative of the ${thing}`, "Do you want a rate from a total, or a total from a rate?"], [`The highest value of the ${thing}`, "Does one moment tell you about all the others?"]],
      hints("Do you go from a rate to a total, or back?", "From a rate to a total: integral. From a total to a rate: derivative.", "Water flow to litres in the bath: integral.", `You need: ${right.toLowerCase()}.`));
  }),
  make("E4", "grow", (rng) => {
    const total = int(rng, 20, 90);
    const rate = int(rng, 2, 12);
    const more = int(rng, 2, 5);
    return num(`So far, a neuron has fired ${total} spikes. Its rate has now dropped to a steady ${rate} a second. What is the total ${more} seconds later?`, total + rate * more, "spikes", "Does the total stop when the rate drops?",
      [[total, "Is the rate zero?"], [total - rate * more, "Can spikes be taken back?"], [rate * more, "What about the spikes before that?"]],
      hints("How many new spikes come in?", "Rate times time gives the new ones. Add them to the old total.", "30 so far, at 2 a second for 5 seconds: 40.", `${total} + ${rate} × ${more} = ${total + rate * more}.`));
  }),
  make("E4", "write", (rng) => {
    const dt = pick(rng, [0.1, 0.25, 0.5]);
    const x = Array.from({ length: 6 }, () => int(rng, 1, 20));
    return write(`current holds the current into a cell, one value every ${dt} milliseconds. Store the running total of charge in charge, and its last value in total.`, {
      packages: ["numpy"], starter: `import numpy as np\ncurrent = np.array([${list(x)}])\ndt = ${dt}\n`,
      solution: `import numpy as np\ncurrent = np.array([${list(x)}])\ndt = ${dt}\ncharge = np.cumsum(current * dt)\ntotal = charge[-1]\n`,
      tests: [{ name: "charge is the running total", code: "import numpy as np\nassert np.allclose(charge, np.cumsum(current * dt))", ask: "Did you multiply by the width of a slice?" }, { name: "total is the last value", code: `assert abs(total - ${sum(x) * dt}) < 1e-6`, ask: "Which index gives the last value of an array?" }],
    }, hints("Which tool keeps a running total?", "np.cumsum of each value times dt. The last one has index -1.", "np.cumsum(speed * 2)[-1]", "charge = np.cumsum(current * dt), then total = charge[-1]"));
  }, true),

  // E5. Two knobs
  make("E5", "hold", (rng) => {
    const [a, b] = pick(rng, [["light", "water"], ["go messages", "stop messages"], ["temperature", "food"], ["contrast", "size"]] as const);
    const flip = rng() < 0.5;
    const [want, other] = flip ? [b, a] : [a, b];
    return which(rng, `A result depends on ${a} and on ${b}. You want to know the effect of ${want}. What do you do?`,
      [`Change ${want} a little, and hold ${other} still`, "How would you measure the other effect?"],
      [[`Change both ${a} and ${b} together`, "If the result changes, which one did it?"], [`Change ${other} a little, and hold ${want} still`, "Whose effect would that show?"], ["Hold both still, and wait", "Would you then learn anything about either one?"]],
      hints("Which one should move?", "Move the one you are asking about, and nothing else.", "To test a new soil, keep the light and water the same.", `Change ${want}. Hold ${other} still.`));
  }),
  make("E5", "value", (rng) => {
    const [a, b, x, y] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 1, 9), int(rng, 1, 9)];
    const about = rng() < 0.5 ? "x" : "y";
    return num(`r = ${a} × x − ${b} × y. Right now, x = ${x} and y = ${y}. What is the partial derivative of r for ${about}?`, about === "x" ? a : -b, "", `If ${about} goes up by 1 and the other stays still, what does r do?`,
      [[a * x - b * y, "That is r itself. How much does it change?"], [about === "x" ? -b : a, "Is that the effect of the other one?"], ...(about === "y" ? [[b, "Does r go up or down when y grows?"] as Slip] : [])],
      hints(`What changes when only ${about} moves?`, `Look at the number in front of ${about}, with its sign.`, "For r = 7 × x − 2 × y, it is 7 for x and −2 for y.", `One more ${about} changes r by ${minus(about === "x" ? a : -b)}.`));
  }),
  make("E5", "gain", (rng) => {
    const rates = pick(rng, [[1, 3, 12, 34, 45, 48], [0, 2, 9, 25, 52, 57], [2, 8, 30, 41, 44, 45], [1, 2, 6, 17, 30, 55]]);
    const steps = rates.slice(1).map((v, i) => v - rates[i]!);
    const i = steps.indexOf(Math.max(...steps));
    return which(rng, `For inputs 0 to 5, a neuron fires ${list(rates)} spikes a second. Where is its gain highest?`, [`Between inputs ${i} and ${i + 1}`, "Why would a neuron work best around there?"],
      steps.map((_, k): [string, string] => [`Between inputs ${k} and ${k + 1}`, k === steps.length - 1 ? "Is that where it fires most, or where it changes most?" : "How much does the rate change there?"]).filter((_, k) => k !== i).slice(-3),
      hints("What is gain a word for?", "Gain is the slope: find the largest change between neighbours.", "For 1, 2, 9, 10: the gain is highest between the second and the third.", `The changes are ${list(steps)}. The largest is ${steps[i]}, between inputs ${i} and ${i + 1}.`));
  }),
  make("E5", "write", (rng) => {
    const [a, b, x, y] = [int(rng, 2, 6), int(rng, 2, 6), int(rng, 1, 5), int(rng, 1, 5)];
    return write(`rate(go, stop) is ready. At go = ${x} and stop = ${y}, measure the slope for go with stop held still, and store it in d_go. Measure the slope for stop with go held still, and store it in d_stop.`, {
      starter: `def rate(go, stop):\n    return ${a} * go ** 2 - ${b} * go * stop\n\nh = 0.0001\n`,
      solution: `def rate(go, stop):\n    return ${a} * go ** 2 - ${b} * go * stop\n\nh = 0.0001\nd_go = (rate(${x} + h, ${y}) - rate(${x}, ${y})) / h\nd_stop = (rate(${x}, ${y} + h) - rate(${x}, ${y})) / h\n`,
      tests: [{ name: "d_go is right", code: `assert abs(d_go - ${2 * a * x - b * y}) < 0.01`, ask: "Does only go move, by h?" }, { name: "d_stop is right", code: `assert abs(d_stop + ${b * x}) < 0.01`, ask: "Does only stop move, by h?" }],
    }, hints("Which number gets the + h in each line?", "For d_go, the first one. For d_stop, the second one.", "At 7 and 8: (rate(7 + h, 8) - rate(7, 8)) / h.", `d_go = (rate(${x} + h, ${y}) - rate(${x}, ${y})) / h. For d_stop, put + h after ${y} instead.`));
  }, true),

  // E6. Rules of change
  make("E6", "now", (rng) => {
    const a = pick(rng, [10, 20, 50]);
    const p = int(rng, 2, 9) * 10;
    const shrink = rng() < 0.5;
    const change = (p * a) / 100;
    return num(`The rule is dp/dt = ${shrink ? "−" : ""}${a / 100} × p. Right now, p is ${p}. How fast is p changing?`, shrink ? -change : change, "per unit of time", "What does the rule tell you to multiply?",
      [[p, "That is the amount. How fast does it change?"], [shrink ? change : -change, "Is it growing or shrinking?"], [p + (shrink ? -change : change), "That is about where it will be. How fast is it moving?"]],
      hints("Which number goes in for p?", "Multiply the fraction by the present amount.", "With 0.3 × p and p = 10, it changes by 3.", `${shrink ? "−" : ""}${a / 100} × ${p} = ${minus(shrink ? -change : change)}.`));
  }),
  make("E6", "shape", (rng) => {
    const [rule, right] = pick(rng, [["0.2 × p", "It grows faster and faster"], ["−0.2 × p", "It falls quickly, then ever more slowly, towards 0"], ["5", "It grows by the same amount in each unit of time"]] as const);
    return which(rng, `dp/dt = ${rule}, and p starts at 10. What does p do?`, [right, "How would another start change that?"],
      [["It grows faster and faster", "Does the change get larger as p gets larger?"], ["It falls quickly, then ever more slowly, towards 0", "Is something being taken away?"], ["It grows by the same amount in each unit of time", "Does the change depend on p?"]],
      hints("Does the change depend on p, and is it above or below 0?", "A change that depends on p speeds up or slows down as p moves.", "Losing half of what you have, again and again: fast at first, then slowly.", `${right}.`));
  }),
  make("E6", "fixed", (rng) => {
    const goal = int(rng, 5, 60);
    const k = pick(rng, [2, 5, 10]);
    return num(`The rule is dx/dt = (${goal} − x) ÷ ${k}. At which x does nothing change?`, goal, "", "When is the bracket zero?",
      [[0, `Put 0 in for x. Is the change zero?`], [k, "That sets how fast it goes. Where does it stop?"], [goal / k, "What is the change at that value?"]],
      hints("What must dx/dt be, if nothing changes?", "Find the x that makes the bracket 0.", "For (8 − x) ÷ 4, it is 8.", `${goal} − ${goal} = 0, so at x = ${goal} the change is 0. That is the fixed point.`));
  }),
  make("E6", "write", (rng) => {
    const [p0, a] = [int(rng, 2, 50), pick(rng, [-0.5, -0.2, 0.1, 0.3])];
    return write(`p starts at ${p0} and obeys dp/dt = ${a} * p. Its exact path is p0 * exp(a * t). Store the path for the times t in p.`, {
      packages: ["numpy"], starter: "import numpy as np\nt = np.arange(0, 10, 0.1)\n",
      solution: `import numpy as np\nt = np.arange(0, 10, 0.1)\np = ${p0} * np.exp(${a} * t)\n`,
      tests: [{ name: "It starts in the right place", code: `assert abs(p[0] - ${p0}) < 1e-9`, ask: "What is exp(0), and what do you multiply it by?" }, { name: "It obeys the rule", code: `import numpy as np\nassert np.allclose(p, ${p0} * np.exp(${a} * t))`, ask: "Is the number from the rule inside exp, with its sign?" }],
    }, hints("Where does each number go?", "The start goes in front. The number from the rule goes inside np.exp.", "Start 7, rule 0.4: 7 * np.exp(0.4 * t).", `p = ${p0} * np.exp(${a} * t)`));
  }, true),

  // E7. The leaking cell
  make("E7", "settle", (rng) => {
    const [rest, up] = [-int(rng, 60, 75), int(rng, 5, 25)];
    return num(`A leaky cell rests at ${rest} millivolts. A steady push adds ${up} millivolts. Its time constant is ${int(rng, 2, 9) * 5} milliseconds. Where does the voltage settle?`, rest + up, "millivolts", "Which of these numbers decides where it ends?",
      [[rest, "What does the push do?"], [rest - up, "Does this push lift the voltage, or lower it?"], [Math.round(rest + 0.63 * up), "Is that after one time constant, or in the end?"]],
      hints("Which number is only about speed?", "It settles at rest plus push. The time constant doesn't matter for that.", "Rest −65 and a push of 10: −55.", `${minus(rest)} + ${up} = ${minus(rest + up)}.`));
  }),
  make("E7", "slope", (rng) => {
    const tau = pick(rng, [2, 5, 10]);
    const gap = tau * int(rng, 2, 6);
    const goal = -50;
    return num(`A voltage is at ${goal - gap} and heading for ${goal} millivolts. The time constant is ${tau} milliseconds. How fast is it changing right now?`, gap / tau, "mV per ms", "How big is the gap, and what do you divide it by?",
      [[gap, "That is the gap. How much of it is covered per millisecond, at this speed?"], [tau, "Is that a time, or a speed?"]],
      hints("What sets the speed?", "The gap to where it is heading, divided by the time constant.", "A gap of 30 with 10 milliseconds: 3 per millisecond.", `${gap} ÷ ${tau} = ${gap / tau}.`));
  }),
  make("E7", "memory", (rng) => {
    const [short, long] = [int(rng, 2, 6), int(rng, 20, 60)];
    const [job, slow] = pick(rng, [["add up inputs that arrive far apart", true], ["follow an input that flickers quickly", false], ["still feel an input from 15 milliseconds ago", true], ["forget an input at once and be ready for the next", false]] as const);
    return which(rng, `One cell has a time constant of ${short} milliseconds, and another of ${long}. Which is better if it must ${job}?`,
      [`The one with ${slow ? long : short} milliseconds`, "What is the price of that?"],
      [[`The one with ${slow ? short : long} milliseconds`, slow ? "How much of an earlier input is left in the quick cell?" : "Can the slow cell keep up?"], ["Both, since a time constant changes nothing but the goal", "What sets the goal, and what sets the speed?"]],
      hints("Does this job need a long memory, or a quick answer?", "Long time constant: slow, with a long memory. Short: quick and forgetful.", "A heavy ship keeps going. A canoe turns at once.", `The job needs ${slow ? "memory" : "speed"}, so ${slow ? long : short} milliseconds.`));
  }),
  make("E7", "write", (rng) => {
    const [tau, up] = [int(rng, 3, 30), int(rng, 5, 25)];
    return write(`A leaky cell starts at -70. A push of ${up} begins at time 0, and tau is ${tau}. Store its voltage at the times t in v. It covers 1 - np.exp(-t / tau) of the way.`, {
      packages: ["numpy"], starter: `import numpy as np\nt = np.arange(0, 100, 1)\ntau = ${tau}\n`,
      solution: `import numpy as np\nt = np.arange(0, 100, 1)\ntau = ${tau}\nv = -70 + ${up} * (1 - np.exp(-t / tau))\n`,
      tests: [{ name: "It starts at rest", code: "assert abs(v[0] + 70) < 1e-9", ask: "How much of the way is done at time 0?" }, { name: "The whole path is right", code: `import numpy as np\nassert np.allclose(v, -70 + ${up} * (1 - np.exp(-t / ${tau})))`, ask: "Is the push multiplied by the part of the way that is done?" }],
    }, hints("Where does it start, and how far does it go?", "-70, plus the push times the part of the way.", "From -65 with a push of 8: -65 + 8 * (1 - np.exp(-t / tau)).", `v = -70 + ${up} * (1 - np.exp(-t / tau))`));
  }, true),

  // E8. One small step
  make("E8", "step", (rng) => {
    const tau = 10;
    const dt = pick(rng, [1, 2, 5]);
    const gap = pick(rng, [10, 20, 30, 40]);
    return num(`A voltage is at ${-70 + gap} and leaks back to −70. Its slope is minus the gap, divided by ${tau}. Take one Euler step of ${dt} milliseconds. Where is it now?`, -70 + gap - (dt * gap) / tau, "millivolts", "What is the slope now, and how far does one step go?",
      [[-70 + gap - gap / tau, "That is for a step of 1 millisecond. How long is yours?"], [-70 + gap + (dt * gap) / tau, "Does it move towards −70, or away from it?"], [-70, "Does it get all the way in one step?"]],
      hints("How big is the gap?", "Slope = −gap ÷ 10. New value = old value + step × slope.", "At −60 the gap is 10, so the slope is −1. A step of 2 leads to −62.", `The gap is ${gap}, so the slope is ${minus(-gap / tau)}. ${minus(-70 + gap)} + ${dt} × (${minus(-gap / tau)}) = ${minus(-70 + gap - (dt * gap) / tau)}.`));
  }),
  make("E8", "steps", (rng) => {
    const dt = pick(rng, [0.1, 0.5, 2, 5]);
    const total = pick(rng, [10, 20, 50]);
    return num(`A simulation covers ${total} milliseconds in steps of ${dt}. How many steps does it take?`, Math.round(total / dt), "steps", "How many steps fit into the whole time?",
      [[total, "Is each step 1 millisecond long?"], [Math.round(total * dt), "Do shorter steps make more of them, or fewer?"]],
      hints("Do you multiply or divide?", "Divide the whole time by one step.", "30 milliseconds in steps of 0.5: 60 steps.", `${total} ÷ ${dt} = ${Math.round(total / dt)}.`));
  }),
  make("E8", "wild", (rng) => {
    const tau = pick(rng, [5, 10, 20]);
    const [ratio, right] = pick(rng, [[0.1, "It follows the true path closely"], [1.5, "It overshoots rest, and the swings fade"], [2.6, "The swings grow without end"]] as const);
    return which(rng, `A leak has a time constant of ${tau} milliseconds. You simulate it with steps of ${tau * ratio}. What happens?`, [right, "Which step would you choose instead?"],
      [["It follows the true path closely", "How does the step compare with the time constant?"], ["It overshoots rest, and the swings fade", "Is the step between one and two time constants?"], ["The swings grow without end", "Is the step longer than two time constants?"]],
      hints("How many time constants long is one step?", "Far below one: safe. Between one and two: it overshoots. Above two: it explodes.", "With a time constant of 100, a step of 250 explodes.", `${tau * ratio} is ${ratio} time constants. ${right}.`));
  }),
  make("E8", "write", (rng) => {
    const [goal, tau, steps] = [-int(rng, 45, 60), pick(rng, [5, 10, 20]), int(rng, 5, 40)];
    let v = -70;
    for (let i = 0; i < steps; i++) v += (goal - v) / tau;
    return write(`A voltage v starts at -70 and heads for ${goal}: its slope is (${goal} - v) / ${tau}. Take ${steps} Euler steps of 1 millisecond.`, {
      starter: "v = -70\ndt = 1\n", solution: `v = -70\ndt = 1\nfor step in range(${steps}):\n    dv = (${goal} - v) / ${tau}\n    v = v + dt * dv\n`,
      tests: [{ name: `v is right after ${steps} steps`, code: `assert abs(v - ${v}) < 1e-6`, ask: "Is the slope worked out afresh inside the loop?" }],
    }, hints("Which two lines repeat?", "The slope, then the step.", "For a leak to 0: dv = -v / 5, then v = v + dt * dv.", `for step in range(${steps}): with dv = (${goal} - v) / ${tau} and v = v + dt * dv inside.`));
  }, true),

  // E9. Two things changing together
  make("E9", "sign", (rng) => {
    const up = rng() < 0.5;
    const [link, leak] = [int(rng, 2, 5), int(rng, 1, 2)];
    const [E, I] = [int(rng, 2, 9), int(rng, 1, 9)];
    const value = up ? -leak * I + link * E : -leak * E - link * I;
    return num(`dE/dt = −${leak} × E − ${link} × I, and dI/dt = −${leak} × I + ${link} × E. Now E = ${E} and I = ${I}. How fast does ${up ? "I" : "E"} change?`, value, "per unit of time", "Which of the two rules do you need?",
      [[up ? -leak * E - link * I : -leak * I + link * E, "Is that the rule for the other one?"], [-value, "Did you keep the signs?"]],
      hints(`Which rule starts with d${up ? "I" : "E"}?`, "Put both numbers in. Mind the signs.", "With leak 1, link 2, E = 3 and I = 1: dE/dt = −3 − 2 = −5.", up ? `−${leak} × ${I} + ${link} × ${E} = ${minus(value)}.` : `−${leak} × ${E} − ${link} × ${I} = ${minus(value)}.`));
  }),
  make("E9", "path", (rng) => {
    const [shape, right] = pick(rng, [["a closed loop, round and round", "A rhythm that goes on"], ["a spiral that shrinks to a point", "A rhythm that fades away"], ["a straight line into a point", "Both settle without a rhythm"], ["a spiral that grows", "A rhythm that gets stronger"]] as const);
    return which(rng, `On a phase plane, the path of two groups of neurons is ${shape}. What do you see if you plot them against time?`, [right, "What would the opposite look like?"],
      [["A rhythm that goes on", "Do the same states come back again and again?"], ["A rhythm that fades away", "Does each lap get smaller?"], ["Both settle without a rhythm", "Does the path go round at all?"], ["A rhythm that gets stronger", "Does each lap get larger?"]].filter(([t]) => t !== right).slice(0, 3) as [string, string][],
      hints("Do the states come back, and are the laps equal?", "Round means a rhythm. Shrinking means it fades.", "A pendulum slowing down spirals into the middle.", `${right}.`));
  }),
  make("E9", "order", (rng) => {
    const [q, right, ask] = pick(rng, [
      ["In a loop, you update E first and then use the new E to change I. What is wrong with that?", "I sees a value from the wrong moment", "How can you write the loop so that this can't happen?"],
      ["Where does a phase plane show how much time has passed?", "It doesn't, only the order of the states", "Which other plot would show it?"],
      ["What happens where both groups stop changing?", "The path stays at that point", "What is the name for such a point?"],
    ] as const);
    return which(rng, q, [right, ask], [["I sees a value from the wrong moment", "What are you being asked about here?"], ["It doesn't, only the order of the states", "What are you being asked about here?"], ["The path stays at that point", "What are you being asked about here?"], ["Nothing, E is E", "Is E the same before and after its update?"]].slice(0, 4) as [string, string][],
      hints("Picture one step of the simulation. What does each rule look at?", "Both rules need the values from the same moment. The map shows states, not times.", "To swap two cups, you need a third one. Order matters.", `${right}.`));
  }),
  make("E9", "write", (rng) => {
    const [leak, link] = [pick(rng, [0.1, 0.2, 0.5]), pick(rng, [1, 2])];
    const steps = int(rng, 3, 30) * 10;
    let [E, I] = [int(rng, 2, 9), int(rng, 0, 5)];
    const start = [E, I];
    for (let i = 0; i < steps; i++) [E, I] = [E + 0.01 * (-leak * E - link * I), I + 0.01 * (-leak * I + link * E)];
    return write(`Take ${steps} Euler steps of 0.01 for two linked rules. dE is -${leak} * E - ${link} * I, and dI is -${leak} * I + ${link} * E. Find both changes before you update.`, {
      starter: `E, I = ${start[0]}, ${start[1]}\ndt = 0.01\n`, solution: `E, I = ${start[0]}, ${start[1]}\ndt = 0.01\nfor step in range(${steps}):\n    dE = -${leak} * E - ${link} * I\n    dI = -${leak} * I + ${link} * E\n    E = E + dt * dE\n    I = I + dt * dI\n`,
      tests: [{ name: "E and I are right", code: `assert abs(E - (${E})) < 1e-6 and abs(I - (${I})) < 1e-6`, ask: "Do both change lines come before both update lines?" }],
    }, hints("What are the four lines inside the loop?", "dE, dI, then E, then I.", "The last lesson page of E9 has the same loop with other numbers.", `for step in range(${steps}): then dE = …, dI = …, E = E + dt * dE, I = I + dt * dI, all indented.`));
  }, true),
];
