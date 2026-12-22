import type { Generator } from "../../../src/engine/practice";
import { int, pick } from "../../../src/engine/random";
import { hints } from "../../build";
import { make, num, which, write } from "../exercises";

type V = [number, number];
const show = (v: readonly number[]) => `(${v.join(", ").replaceAll("-", "−")})`;
const minus = (n: number) => String(n).replace("-", "−");
const some = (rng: Parameters<Generator["make"]>[0], far: number) => { const n = int(rng, 1, far); return rng() < 0.4 ? -n : n; };
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
const rows = (m: V[]) => `rows ${show(m[0]!)} and ${show(m[1]!)}`;
const python = (m: V[]) => `np.array([[${m[0]!.join(", ")}], [${m[1]!.join(", ")}]])`;
/** Whole-numbered sides and lengths. */
const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]] as const;

export const practice: Generator[] = [
  // F1. A list is an arrow
  make("F1", "length", (rng) => {
    const [a, b, c] = pick(rng, triples);
    const v = [rng() < 0.4 ? -a : a, rng() < 0.4 ? -b : b];
    return num(`What is the length of the vector ${show(v)}?`, c, "", "What do you do with each number before you add?",
      [[a + b, "Did you square them first?"], [c * c, "That is the sum of the squares. What undoes the squaring?"], [b - a, "Can one side shorten the arrow?"]],
      hints("Which three steps give a length?", "Square both, add, and take the root.", "(3, 4): 9 + 16 = 25, and the root is 5.", `${a * a} + ${b * b} = ${c * c}. The root is ${c}.`));
  }),
  make("F1", "same", (rng) => {
    const v = [int(rng, 1, 5), int(rng, 1, 5) * -1];
    const k = int(rng, 2, 5);
    return which(rng, `Which vector has the same direction as ${show(v)}, and is ${k} times as long?`, [show(v.map((n) => n * k)), "What would half as long look like?"],
      [[show(v.map((n) => n + k)), "Does adding the same number to both keep the direction?"], [show([v[0]! * k, v[1]!]), "What about the second number?"], [show(v.map((n) => -n * k)), "Does it still point the same way?"]],
      hints("What must happen to both numbers?", `Multiply each of them by ${k}.`, "(1, 2) made three times as long is (3, 6).", `${k} × ${show(v)} = ${show(v.map((n) => n * k))}.`));
  }),
  make("F1", "unit", (rng) => {
    const [a, b, c] = pick(rng, triples);
    return which(rng, `The vector (${a}, ${b}) has length ${c}. What is the unit vector in its direction?`, [`(${a}/${c}, ${b}/${c})`, "How would you check that its length is 1?"],
      [["(1, 1)", "Is its length 1? And does it point the same way?"], [`(${a}/${a + b}, ${b}/${a + b})`, "Did you divide by the length, or by the sum?"], [`(${c}/${a}, ${c}/${b})`, "Which number do you divide by which?"]],
      hints("What must the new length be?", "Divide each number by the length.", "(6, 8) has length 10, so its unit vector is (6/10, 8/10).", `Divide both by ${c}: (${a}/${c}, ${b}/${c}).`));
  }),
  make("F1", "write", (rng) => {
    const v = [some(rng, 9), some(rng, 9), some(rng, 9)];
    const long = int(rng, 2, 9);
    return write(`v is ready. Store its length in length. Then store in w a vector with the same direction and length ${long}.`, {
      packages: ["numpy"], starter: `import numpy as np\nv = np.array([${v.join(", ")}])\n`,
      solution: `import numpy as np\nv = np.array([${v.join(", ")}])\nlength = np.linalg.norm(v)\nw = ${long} * v / length\n`,
      tests: [{ name: "length is right", code: "import numpy as np\nassert abs(length - np.sqrt((v ** 2).sum())) < 1e-9", ask: "Which NumPy tool gives the length of a vector?" }, { name: `w has length ${long} and the same direction`, code: `import numpy as np\nassert np.allclose(w, ${long} * v / np.linalg.norm(v))`, ask: "Did you make it length 1 first?" }],
    }, hints("How do you make a vector length 1?", `Divide by the length, then multiply by ${long}.`, "For length 3: 3 * v / np.linalg.norm(v).", `length = np.linalg.norm(v), then w = ${long} * v / length`));
  }, true),

  // F2. Mixing arrows
  make("F2", "mix", (rng) => {
    const [x, y] = [[some(rng, 4), some(rng, 4)], [some(rng, 4), some(rng, 4)]] as [V, V];
    const [a, b] = [int(rng, 2, 4), some(rng, 3)];
    const at = int(rng, 0, 1) as 0 | 1;
    const value = a * x[at] + b * y[at];
    return num(`x = ${show(x)} and y = ${show(y)}. What is the ${at ? "second" : "first"} number of ${a} × x ${b < 0 ? "−" : "+"} ${Math.abs(b)} × y?`, value, "", "Which number of x and which of y do you need?",
      [[a * x[1 - at]! + b * y[1 - at]!, "Is that the other number of the result?"], [x[at] + y[at], "What about the amounts?"], [a * x[at] - b * y[at], "Did you keep the sign?"]],
      hints("Do the two places of a vector ever mix?", "Work with one place at a time.", "2 × (1, 5) + 3 × (4, 0): the first number is 2 + 12 = 14.", `${a} × ${minus(x[at])} ${b < 0 ? "−" : "+"} ${Math.abs(b)} × ${minus(y[at])} = ${minus(value)}.`));
  }),
  make("F2", "line", (rng) => {
    const v = [some(rng, 4), some(rng, 4)] as V;
    const k = pick(rng, [-3, -2, 2, 3]);
    const together = rng() < 0.5;
    const w = together ? [v[0] * k, v[1] * k] : [v[0] * k, v[1] * k + pick(rng, [-1, 1, 2])];
    return which(rng, `Which places can you reach by mixing ${show(v)} and ${show(w)}?`, [together ? "Only places on one line" : "Every place on the map", "How would a third vector change that?"],
      [["Only places on one line", "Is one of them a stretched copy of the other?"], ["Every place on the map", "Do they really go different ways?"], ["Only the two places themselves", "Can you take other amounts of them?"]],
      hints("Is the second one a stretched copy of the first?", "Divide the first numbers, then the second numbers. Do you get the same?", "(1, 2) and (3, 6): both ratios are 3, so they share a line.", together ? `The second is ${minus(k)} times the first. They share a line.` : "The two ratios differ, so each goes its own way. Together they reach everything."));
  }),
  make("F2", "how-many", (rng) => {
    const n = int(rng, 2, 9);
    const extra = int(rng, 1, 6);
    return num(`You describe the activity of ${n} neurons. You have ${n + extra} vectors that together reach every state. How many of them would be enough, if you choose well?`, n, "vectors", "How many directions does the space have?",
      [[n + extra, "Can some of them be made from the others?"], [extra, "Would so few reach everything?"], [1, "Can one vector ever leave its line?"]],
      hints("How many numbers describe one state?", "One independent vector for each dimension is enough.", "On a flat map, two are enough.", `${n} neurons mean ${n} dimensions, so ${n} independent vectors are enough.`));
  }),
  make("F2", "write", (rng) => {
    const [x, y] = [[some(rng, 5), some(rng, 5), some(rng, 5)], [some(rng, 5), some(rng, 5), some(rng, 5)]];
    const [a, b] = [int(rng, 2, 6), some(rng, 6)];
    return write(`Store ${a} of x plus ${b} of y in z. Keep the minus sign, if there is one.`, {
      packages: ["numpy"], starter: `import numpy as np\nx = np.array([${x.join(", ")}])\ny = np.array([${y.join(", ")}])\n`,
      solution: `import numpy as np\nx = np.array([${x.join(", ")}])\ny = np.array([${y.join(", ")}])\nz = ${a} * x + ${b} * y\n`,
      tests: [{ name: "z is the right mix", code: `import numpy as np\nassert np.allclose(z, ${a} * x + ${b} * y)`, ask: "Did you multiply each vector by its own amount?" }],
    }, hints("Can NumPy multiply a whole vector at once?", "An amount times a vector, plus an amount times a vector.", "Half of p and 3 of q: 0.5 * p + 3 * q.", `z = ${a} * x + ${b} * y`));
  }, true),

  // F3. Choosing your directions
  make("F3", "back", (rng) => {
    const [a, b] = [some(rng, 5), some(rng, 5)];
    const at = int(rng, 0, 1);
    const place = [a - b, a + b];
    return num(`Your two directions are (1, 1) and (−1, 1). A state is ${show([a, b])} in them. What is its ${at ? "second" : "first"} number in the usual directions?`, place[at]!, "", "What do you get if you add up the steps?",
      [[place[1 - at]!, "Is that the other number?"], [[a, b][at]!, "That is the number in the slanted directions. What do the steps add up to?"]],
      hints("What does each step add?", "Take that many of each direction, and add up.", "(1, 2) in them: 1 × (1, 1) + 2 × (−1, 1) = (−1, 3).", `${minus(a)} × (1, 1) + ${minus(b)} × (−1, 1) = ${show(place)}. So it is ${minus(place[at]!)}.`));
  }),
  make("F3", "basis", (rng) => {
    const good = pick(rng, [[[1, 0], [1, 1]], [[2, 1], [1, 2]], [[0, 3], [1, 0]], [[1, -1], [1, 1]]]);
    const [p, q] = [int(rng, 1, 4), int(rng, 1, 4)];
    const name = (m: number[][]) => m.map((v) => show(v)).join(" and ");
    return which(rng, "Which of these is a basis for the states of two neurons?", [name(good), "Which state is easy to describe with it?"],
      [[name([[p, q], [2 * p, 2 * q]]), "Do these two ever leave one line?"], [show([p, q]), "Can one direction reach everything?"], [`${name([[1, 0], [0, 1]])} and ${show([p, q])}`, "Is there one to spare?"]],
      hints("What must a basis be able to do, and what may it not contain?", "Two dimensions need exactly two directions that don't share a line.", "(1, 0) and (5, 0) fail, since they share a line.", `${name(good)}: two directions, each going its own way.`));
  }),
  make("F3", "eyes", (rng) => {
    const [left, right] = [int(rng, 2, 9) * 2, int(rng, 1, 9) * 2];
    const [sum, against] = [(left + right) / 2, (left - right) / 2];
    const askLeft = rng() < 0.5;
    return num(`Two signals are stored as "half the sum" = ${sum} and "half the difference, left minus right" = ${minus(against)}. What was the ${askLeft ? "left" : "right"} signal?`, askLeft ? left : right, "", "What happens when you add the two stored numbers? And when you subtract them?",
      [[askLeft ? right : left, "Is that the other one?"], [sum, "That is half the sum. How do you get one signal out of it?"]],
      hints("How do left and right hide in the two numbers?", "Left is the sum of the two stored numbers. Right is the first minus the second.", "7 and 3 give left 10 and right 4.", askLeft ? `${sum} + (${minus(against)}) = ${left}.` : `${sum} − (${minus(against)}) = ${right}.`));
  }),
  make("F3", "write", (rng) => {
    const [u, v] = pick(rng, [[[1, 1], [-1, 1]], [[2, 1], [1, 3]], [[1, 2], [3, 1]]] as const);
    const [a, b] = [some(rng, 6), some(rng, 6)];
    return write(`A state is ${a} along u and ${b} along v. Store the usual description of that state in state.`, {
      packages: ["numpy"], starter: `import numpy as np\nu = np.array([${u.join(", ")}])\nv = np.array([${v.join(", ")}])\n`,
      solution: `import numpy as np\nu = np.array([${u.join(", ")}])\nv = np.array([${v.join(", ")}])\nstate = ${a} * u + ${b} * v\n`,
      tests: [{ name: "state is right", code: `import numpy as np\nassert np.allclose(state, [${a * u[0] + b * v[0]}, ${a * u[1] + b * v[1]}])`, ask: "Did you take the right amount of each direction?" }],
    }, hints("How do you turn steps into a place?", "Steps times direction, added up.", "4 along p and 1 along q: 4 * p + 1 * q.", `state = ${a} * u + ${b} * v`));
  }, true),

  // F4. The weighted vote
  make("F4", "dot", (rng) => {
    const n = int(rng, 2, 3);
    const [w, x] = [Array.from({ length: n }, () => some(rng, 5)), Array.from({ length: n }, () => some(rng, 6))];
    const r = dot(w, x);
    const total = x.reduce((a, b) => a + b, 0);
    return num(`Weights ${show(w)}, inputs ${show(x)}. What is the dot product?`, r, "", "What do you multiply with what?",
      [[total, "What about the weights?"], [-r, "Did you mind the signs?"], [w[0]! * x[0]!, "Is that only the first pair?"]],
      hints("Which numbers belong together?", "Multiply place by place, then add up.", "(2, 3) and (4, −1): 8 − 3 = 5.", `${w.map((v, i) => `${minus(v)} × ${minus(x[i]!)}`).join(" + ")} = ${minus(r)}.`));
  }),
  make("F4", "best", (rng) => {
    const [a, b] = [int(rng, 2, 5), int(rng, 1, 4) * -1];
    return which(rng, `A neuron has the weights ${show([a, b])}. All these inputs have the same strength. Which direction excites it most?`, [`Along ${show([a, b])}`, "Which one would excite it least?"],
      [[`Along ${show([-b, a])}`, "What is the dot product of these two?"], [`Along ${show([-a, -b])}`, "Is the response above 0 or below 0?"], [`Along ${show([b, a])}`, "Are the large input and the large weight in the same place?"]],
      hints("What did the two arrows look like when the response was highest?", "The best input points along the weights.", "For weights (0, 3), the best input goes straight up.", `The input should point the same way as the weights: along ${show([a, b])}.`));
  }),
  make("F4", "silent", (rng) => {
    const [a, b] = [int(rng, 1, 5), int(rng, 1, 5)];
    const k = int(rng, 1, 4);
    return num(`Weights ${show([a, b])}. The first input is ${b * k}. What must the second input be, so that the neuron doesn't respond at all?`, -a * k, "", "How much does the first input bring in, and what cancels it?",
      [[a * k, "Would the two add up, or cancel?"], [0, "What about the first input's share?"], [-b * k, "Do the two weights count the same?"]],
      hints("What must the two products add up to?", "The second product must be the opposite of the first.", "Weights (2, 1) and first input 3: 6 comes in, so the second input is −6.", `${a} × ${b * k} = ${a * b * k}. And ${b} × ${minus(-a * k)} = ${minus(-a * b * k)}. So it is ${minus(-a * k)}.`));
  }),
  make("F4", "write", (rng) => {
    const [w, x] = [Array.from({ length: 5 }, () => some(rng, 5)), Array.from({ length: 5 }, () => int(rng, 0, 9))];
    const limit = int(rng, 2, 20);
    return write(`Store the response of a neuron with weights w to the input x in r. Then store whether it is above ${limit} in fires, as True or False.`, {
      packages: ["numpy"], starter: `import numpy as np\nw = np.array([${w.join(", ")}])\nx = np.array([${x.join(", ")}])\n`,
      solution: `import numpy as np\nw = np.array([${w.join(", ")}])\nx = np.array([${x.join(", ")}])\nr = np.dot(w, x)\nfires = r > ${limit}\n`,
      tests: [{ name: "r is the dot product", code: "import numpy as np\nassert r == (w * x).sum()", ask: "Which tool multiplies place by place and adds up?" }, { name: "fires is right", code: `assert bool(fires) == ${dot(w, x) > limit ? "True" : "False"}`, ask: `Do you test r against ${limit}?` }],
    }, hints("Which two lines do you need?", "np.dot, then a comparison.", "warm = np.dot(a, b) > 3 does both at once.", `r = np.dot(w, x), then fires = r > ${limit}`));
  }, true),

  // F5. Tables that move space
  make("F5", "apply", (rng) => {
    const m: V[] = [[some(rng, 4), some(rng, 4)], [some(rng, 4), some(rng, 4)]];
    const x = [int(rng, 1, 5), some(rng, 4)];
    const at = int(rng, 0, 1);
    const [r, other] = [dot(m[at]!, x), dot(m[1 - at]!, x)];
    return num(`A matrix has the ${rows(m)}. The input is ${show(x)}. What is the ${at ? "second" : "first"} output?`, r, "", "Which row makes that output?",
      [[other, "Which row did you use?"], [m[0]![at]! * x[0]! + m[1]![at]! * x[1]!, "Outputs come from rows. Did you go down a column?"]],
      hints("Which row do you need?", "Take that row's dot product with the input.", "Row (3, 1) with input (2, 4): 6 + 4 = 10.", `Row ${show(m[at]!)}: ${minus(m[at]![0])} × ${x[0]} + ${minus(m[at]![1])} × ${minus(x[1]!)} = ${minus(r)}.`));
  }),
  make("F5", "picture", (rng) => {
    const k = int(rng, 2, 5);
    const [m, right] = pick(rng, [
      [[[k, 0], [0, k]], `It gets ${k} times as big in both directions`], [[[k, 0], [0, 1]], `It is stretched sideways, ${k} times`], [[[1, 0], [0, k]], `It is stretched upwards, ${k} times`],
      [[[-1, 0], [0, 1]], "It is mirrored left to right"], [[[0, -1], [1, 0]], "It is turned a quarter to the left"],
    ] as [V[], string][]);
    return which(rng, `What does the matrix with ${rows(m)} do to a picture?`, [right, "Where do (1, 0) and (0, 1) land?"],
      [["It is mirrored left to right", "Does (1, 0) land on (−1, 0)?"], ["It is turned a quarter to the left", "Does (1, 0) land on (0, 1)?"], [`It is stretched sideways, ${k} times`, "Which of the two arrows gets longer?"], [`It is stretched upwards, ${k} times`, "Which of the two arrows gets longer?"]].filter(([t]) => t !== right).slice(0, 3) as [string, string][],
      hints("Where does the left column send (1, 0)?", "Left column: where (1, 0) goes. Right column: where (0, 1) goes.", "Rows (1, 0) and (0, −1) leave right alone and send up to down: upside down.", `${right}.`));
  }),
  make("F5", "shape", (rng) => {
    const [senders, listeners] = [int(rng, 2, 40), int(rng, 41, 90)];
    const askRows = rng() < 0.5;
    return num(`${senders} neurons send signals to ${listeners} neurons. How many ${askRows ? "rows" : "columns"} does the matrix of weights have?`, askRows ? listeners : senders, askRows ? "rows" : "columns", "What does one row stand for?",
      [[askRows ? senders : listeners, "Is there a row for each sender, or for each listener?"], [senders * listeners, "That is how many weights there are in all. How are they arranged?"]],
      hints("What does one row make?", "One row for each listener, and one column for each sender.", "3 senders and 2 listeners: 2 rows of 3.", `${listeners} rows and ${senders} columns.`));
  }),
  make("F5", "write", (rng) => {
    const m: V[] = [[some(rng, 5), some(rng, 5)], [some(rng, 5), some(rng, 5)]];
    const x = [int(rng, 1, 6), int(rng, 1, 6)];
    return write(`Build the matrix W with the ${rows(m)}. Then send x through it, and store the result in y.`, {
      packages: ["numpy"], starter: `import numpy as np\nx = np.array([${x.join(", ")}])\n`,
      solution: `import numpy as np\nx = np.array([${x.join(", ")}])\nW = ${python(m)}\ny = W @ x\n`,
      tests: [{ name: "W is right", code: `assert W.tolist() == [[${m[0]!.join(", ")}], [${m[1]!.join(", ")}]]`, ask: "Does each row have its own square brackets?" }, { name: "y is the output", code: `import numpy as np\nassert np.allclose(y, [${dot(m[0]!, x)}, ${dot(m[1]!, x)}])`, ask: "Which sign sends a vector through a matrix?" }],
    }, hints("How do you write a table in NumPy?", "A list of rows inside np.array. Then W @ x.", "np.array([[1, 2], [3, 4]]) has the rows (1, 2) and (3, 4).", `W = ${python(m)}, then y = W @ x`));
  }, true),

  // F6. One move after another
  make("F6", "product", (rng) => {
    const [A, B] = [0, 1].map(() => [[some(rng, 3), some(rng, 3)], [some(rng, 3), some(rng, 3)]] as V[]) as [V[], V[]];
    const value = A[0]![0] * B[0]![0] + A[0]![1] * B[1]![0];
    return num(`A has the ${rows(A)}. B has the ${rows(B)}. What is the top left number of A × B?`, value, "", "Which row and which column do you need?",
      [[A[0]![0] * B[0]![0], "Is that only the first half of the dot product?"], [B[0]![0] * A[0]![0] + B[0]![1] * A[1]![0], "Is that B × A?"]],
      hints("Which row of A, and which column of B?", "First row of A, first column of B. Take their dot product.", "Row (1, 2) and column (3, 1): 3 + 2 = 5.", `${show(A[0]!)} with ${show([B[0]![0], B[1]![0]])}: ${minus(A[0]![0] * B[0]![0])} + ${minus(A[0]![1] * B[1]![0])} = ${minus(value)}.`));
  }),
  make("F6", "shape", (rng) => {
    const [a, b, c] = [int(rng, 2, 9), int(rng, 10, 19), int(rng, 20, 29)];
    const askRows = rng() < 0.5;
    return num(`A has ${a} rows of ${b} numbers. B has ${b} rows of ${c}. How many ${askRows ? "rows" : "columns"} does A × B have?`, askRows ? a : c, askRows ? "rows" : "columns", "How many numbers go in, and how many come out?",
      [[b, "Is that the number in the middle, which disappears?"], [askRows ? c : a, "Are rows outputs, or inputs?"]],
      hints("What goes in at the right, and what comes out at the left?", "Rows come from A, and columns from B.", "2 rows of 3, times 3 rows of 7: 2 rows of 7.", `${a} rows of ${c}.`));
  }),
  make("F6", "first", (rng) => {
    const [p, q] = pick(rng, [["turn", "mirror"], ["mirror", "turn"], ["stretch", "turn"], ["turn", "stretch"]] as const);
    return which(rng, `T stands for "${p}" and S for "${q}". What does S × T do to a picture?`, [`First ${p}, then ${q}`, "How would you write the other order?"],
      [[`First ${q}, then ${p}`, "Which table stands next to the picture?"], ["Both at once, so the order doesn't matter", "Did mirror and turn give the same result in both orders?"]],
      hints("Which table meets the vector first?", "S × T × v: the one next to v acts first.", "In A × B × v, B goes first.", `T is next to the picture: first ${p}, then ${q}.`));
  }),
  make("F6", "write", (rng) => {
    const [A, B] = [0, 1].map(() => [[some(rng, 4), some(rng, 4)], [some(rng, 4), some(rng, 4)]] as V[]) as [V[], V[]];
    return write("Signals go through first, and then through second. Store the single matrix that does both in both.", {
      packages: ["numpy"], starter: `import numpy as np\nfirst = ${python(A)}\nsecond = ${python(B)}\n`,
      solution: `import numpy as np\nfirst = ${python(A)}\nsecond = ${python(B)}\nboth = second @ first\n`,
      tests: [{ name: "both does first, then second", code: "import numpy as np\nx = np.array([2, -3])\nassert np.allclose(both @ x, second @ (first @ x)) and np.allclose(both, second @ first)", ask: "Which one has to stand on the right?" }],
    }, hints("Which one meets the signal first?", "The one that acts first stands on the right.", "For p, then q: q @ p.", "both = second @ first"));
  }, true),

  // F7. Can you undo it?
  make("F7", "det", (rng) => {
    const m: V[] = [[some(rng, 6), some(rng, 5)], [some(rng, 5), some(rng, 6)]];
    const [[a, b], [c, d]] = m as [V, V];
    return num(`A matrix has the ${rows(m)}. What is its determinant?`, a * d - b * c, "", "Which two pairs do you multiply?",
      [[a * d + b * c, "Do you add the second product, or take it away?"], [a * d, "What about the other two numbers?"], [a * c - b * d, "Do you multiply crosswise?"]],
      hints("Which numbers stand crosswise?", "Top left × bottom right, minus top right × bottom left.", "Rows (3, 1) and (2, 4): 12 − 2 = 10.", `${minus(a)} × ${minus(d)} = ${minus(a * d)}, and ${minus(b)} × ${minus(c)} = ${minus(b * c)}. So ${minus(a * d)} − (${minus(b * c)}) = ${minus(a * d - b * c)}.`));
  }),
  make("F7", "undo", (rng) => {
    const row = [int(rng, 1, 5), int(rng, 1, 5)] as V;
    const k = int(rng, 2, 4);
    const flat = rng() < 0.5;
    const m: V[] = [row, [row[0] * k, row[1] * k + (flat ? 0 : int(rng, 1, 3))]];
    return which(rng, `Two neurons have the weights ${show(m[0]!)} and ${show(m[1]!)} for two inputs. Can you work out the inputs from their responses?`,
      [flat ? "No, because the determinant is 0" : "Yes, because the determinant isn't 0", "What would change your answer?"],
      [["No, because the determinant is 0", "What do you get for top left × bottom right, minus the other pair?"], ["Yes, because the determinant isn't 0", "What do you get for top left × bottom right, minus the other pair?"], ["Yes, because there are two neurons and two inputs", "What if both of them listen in the same proportions?"]],
      hints("What does the determinant come to?", "0 means no. Anything else means yes.", "(1, 2) and (2, 4): 4 − 4 = 0, so no.", `${m[0]![0]} × ${m[1]![1]} − ${m[0]![1]} × ${m[1]![0]} = ${m[0]![0] * m[1]![1] - m[0]![1] * m[1]![0]}. So: ${flat ? "no" : "yes"}.`));
  }),
  make("F7", "solve", (rng) => {
    const [x, y] = [int(rng, 1, 9), int(rng, 1, 9)];
    const k = int(rng, 2, 4);
    return num(`Two responses: A + B = ${x + y}, and ${k} × A + B = ${k * x + y}. What is A?`, x, "", "What is left when you take the first line away from the second?",
      [[y, "Is that B?"], [(k - 1) * x, `That is ${k - 1} times A. How much is one?`], [x + y, "Is that A and B together?"]],
      hints("How can you get rid of B?", "Subtract the first line from the second.", "A + B = 5 and 3 × A + B = 9: 2 × A = 4, so A = 2.", `${k - 1 === 1 ? "A" : `${k - 1} × A`} = ${k * x + y} − ${x + y} = ${(k - 1) * x}. So A = ${x}.`));
  }),
  make("F7", "write", (rng) => {
    const x = [int(rng, 1, 9), some(rng, 9)];
    const m: V[] = pick(rng, [[[2, 1], [1, 3]], [[1, 4], [2, 1]], [[3, -1], [1, 2]], [[5, 2], [2, 1]]]);
    return write("W and the responses y are known. Store the determinant of W in d, and the inputs in x.", {
      packages: ["numpy"], starter: `import numpy as np\nW = ${python(m)}\ny = np.array([${dot(m[0]!, x)}, ${dot(m[1]!, x)}])\n`,
      solution: `import numpy as np\nW = ${python(m)}\ny = np.array([${dot(m[0]!, x)}, ${dot(m[1]!, x)}])\nd = np.linalg.det(W)\nx = np.linalg.solve(W, y)\n`,
      tests: [{ name: "d is the determinant", code: "import numpy as np\nassert abs(d - np.linalg.det(W)) < 1e-9", ask: "Which tool in np.linalg has a three-letter name for it?" }, { name: "x are the inputs", code: `import numpy as np\nassert np.allclose(x, [${x.join(", ")}])`, ask: "Does np.linalg.solve get the table first, and then the responses?" }],
    }, hints("Which two tools live in np.linalg?", "det for the determinant, and solve for the inputs.", "np.linalg.solve(A, b) finds what went into A to give b.", "d = np.linalg.det(W), then x = np.linalg.solve(W, y)"));
  }, true),

  // F8. What gets lost
  make("F8", "rank", (rng) => {
    const [p, q] = [int(rng, 1, 4), int(rng, 1, 4)];
    const k = int(rng, 2, 4);
    const two = rng() < 0.5;
    const list = [[p, q], [p * k, q * k], two ? [p, q + 1] : [p * (k + 1), q * (k + 1)]];
    return num(`Three neurons have the weights ${list.map(show).join(", ")}. What is the rank of that matrix?`, two ? 2 : 1, "", "Which of them say something new?",
      [[3, "Is any of them a stretched copy of another?"], [two ? 1 : 2, "Compare the proportions once more. How many different ones are there?"]],
      hints("How many different directions do you see?", "Divide the first number by the second in each row.", "(1, 2), (2, 4), (1, 0): two directions, so rank 2.", two ? "The second copies the first, and the third is new. The rank is 2." : "All three share one direction. The rank is 1."));
  }),
  make("F8", "null", (rng) => {
    const [a, b] = [int(rng, 1, 5), int(rng, 1, 5)];
    const k = int(rng, 2, 3);
    return which(rng, `Two neurons have the weights ${show([a, b])} and ${show([a * k, b * k])}. Which change of the inputs goes unnoticed?`, [show([b, -a]), "Would twice that change be noticed?"],
      [[show([a, b]), "What is the dot product with the first neuron's weights?"], [show([b, a]), "Do the two shares cancel, or add up?"], [show([1, 0]), "Does the first neuron ignore the first input?"]],
      hints("What must the dot product with both rows be?", "Look for the change whose two shares cancel.", "For weights (3, 1): (1, −3) gives 3 − 3 = 0.", `${a} × ${b} + ${b} × (${minus(-a)}) = 0. The second neuron copies the first, so it misses it too: ${show([b, -a])}.`));
  }),
  make("F8", "most", (rng) => {
    const [n, m] = [int(rng, 3, 9), int(rng, 20, 90)];
    const flip = rng() < 0.5;
    return num(`${flip ? n : m} neurons listen to ${flip ? m : n} inputs. What is the highest rank their weights can have?`, n, "", "Can there be more independent rows than there are inputs?",
      [[m, "Are there that many inputs, and that many neurons?"], [n * m, "Is that the number of weights?"]],
      hints("What limits how many different things can be said?", "It is the smaller one of the two numbers.", "100 neurons listening to 2 inputs: at most 2.", `The smaller of ${n} and ${m} is ${n}.`));
  }),
  make("F8", "write", (rng) => {
    const [a, b] = [int(rng, 1, 5), int(rng, 1, 5)];
    const m: V[] = [[a, b], [a * 2, b * 2 + int(rng, 0, 1)]];
    return write(`Store the rank of W in rank. Then store the responses to the change (${b}, ${-a}) in y.`, {
      packages: ["numpy"], starter: `import numpy as np\nW = ${python(m)}\n`,
      solution: `import numpy as np\nW = ${python(m)}\nrank = np.linalg.matrix_rank(W)\ny = W @ np.array([${b}, ${-a}])\n`,
      tests: [{ name: "rank is right", code: "import numpy as np\nassert rank == np.linalg.matrix_rank(W)", ask: "Which np.linalg tool counts the independent rows?" }, { name: "y holds the responses", code: `import numpy as np\nassert np.allclose(y, W @ np.array([${b}, ${-a}]))`, ask: "Did you send the change through W with @?" }],
    }, hints("What are the two tools?", "np.linalg.matrix_rank and @.", "W @ np.array([1, 2]) gives the responses to (1, 2).", `rank = np.linalg.matrix_rank(W), then y = W @ np.array([${b}, ${-a}])`));
  }, true),

  // F9. Directions that keep their heading
  make("F9", "value", (rng) => {
    const [a, b] = [int(rng, 1, 7), some(rng, 5)];
    const flip = rng() < 0.5;
    const v = flip ? [1, -1] : [1, 1];
    const value = flip ? a - b : a + b;
    return num(`A matrix has the ${rows([[a, b], [b, a]])}. ${show(v)} is an eigenvector. What is its eigenvalue?`, value, "", "Where does the matrix send it?",
      [[flip ? a + b : a - b, "Is that for the other eigenvector?"], [a, "What about the other number in the row?"]],
      hints("What is the first output?", "Send the vector through, and see how many times longer it got.", "Rows (2, 1), (1, 2) with (1, 1): (3, 3), so 3.", `The first output is ${minus(a)} × 1 + ${minus(b)} × ${minus(v[1]!)} = ${minus(value)}. So it is stretched by ${minus(value)}.`));
  }),
  make("F9", "is-it", (rng) => {
    const [p, q] = [int(rng, 2, 5), int(rng, 6, 9)];
    const right = rng() < 0.5;
    return which(rng, `A matrix has the ${rows([[p, 0], [0, q]])}. What does it do to ${right ? "(1, 0)" : "(1, 1)"}?`,
      [right ? `It keeps its line, ${p} times as long` : "It leaves its line", "Which other arrow should you try?"],
      [[`It keeps its line, ${p} times as long`, "Are both numbers of the arrow stretched by the same amount?"], [`It keeps its line, ${q} times as long`, "Which number of the arrow does that row touch?"], ["It leaves its line", "Where does the arrow land? Is it a stretched copy?"]],
      hints("Where does the arrow land?", `The first number becomes ${p} times as large, and the second ${q} times.`, "Rows (2, 0), (0, 3): (0, 1) becomes (0, 3), still on its line.", right ? `(1, 0) becomes (${p}, 0). It is on the same line, ${p} times as long.` : `(1, 1) becomes (${p}, ${q}). That is another direction.`));
  }),
  make("F9", "meaning", (rng) => {
    const [value, right] = pick(rng, [[1, "It comes out unchanged"], [-1, "It points backwards, and is as long as before"], [0.5, "It points the same way, half as long"], [3, "It points the same way, three times as long"], [0, "It is squashed to nothing"]] as const);
    return which(rng, `An eigenvector has the eigenvalue ${minus(value)}. What does the matrix do to it?`, [right, "What does it do to twice that vector?"],
      [["It comes out unchanged", "Which number leaves everything as it is?"], ["It points backwards, and is as long as before", "Is the eigenvalue below 0?"], ["It points the same way, half as long", "Is the eigenvalue one half?"], ["It is turned by a quarter", "Does an eigenvector leave its line?"]].filter(([t]) => t !== right).slice(0, 3) as [string, string][],
      hints("What happens to an arrow that is multiplied by this number?", "The eigenvalue multiplies the arrow.", "Eigenvalue 2: twice as long.", `${right}.`));
  }),
  make("F9", "write", (rng) => {
    const [a, b] = [int(rng, 1, 7), int(rng, 1, 5)];
    return write("Store the eigenvalues of W in values. Then store the largest one in top.", {
      packages: ["numpy"], starter: `import numpy as np\nW = ${python([[a, b], [b, a]])}\n`,
      solution: `import numpy as np\nW = ${python([[a, b], [b, a]])}\nvalues, vectors = np.linalg.eig(W)\ntop = values.max()\n`,
      tests: [{ name: "values holds both", code: `import numpy as np\nassert np.allclose(sorted(values), [${a - b}, ${a + b}])`, ask: "np.linalg.eig gives two results. Did you give both a name?" }, { name: "top is the largest", code: `assert abs(top - ${a + b}) < 1e-9`, ask: "Which tool picks the largest number in an array?" }],
    }, hints("How many results does np.linalg.eig give?", "Two: the values and the vectors.", "values, vectors = np.linalg.eig(M).", "values, vectors = np.linalg.eig(W), then top = values.max()"));
  }, true),

  // F10. Two neurons talking
  make("F10", "fate", (rng) => {
    const [value, right] = pick(rng, [["0.7 and 0.2", 0], ["1.2 and 0.5", 1], ["0.95 and −0.4", 0], ["−1.3 and 0.6", 1], ["1.01 and 0.99", 1], ["1 and 0.3", 2]] as const);
    const names = ["It dies away", "It grows without end", "It settles at a steady level"];
    return which(rng, `Two linked neurons have the eigenvalues ${value}. What happens to their activity in the long run?`, [names[right]!, "Which of the two eigenvalues decided that?"],
      [["It dies away", "Is any of them larger than 1 in size?"], ["It grows without end", "Is any of them larger than 1 in size?"], ["It settles at a steady level", "Is the largest one exactly 1?"]],
      hints("Which one is the largest in size?", "Above 1 grows, below 1 dies away, exactly 1 stays. A minus sign doesn't change the size.", "0.9 and 0.5: both below 1, so it dies away.", `Look at the largest in size. ${names[right]}.`));
  }),
  make("F10", "steps", (rng) => {
    const k = pick(rng, [2, 3]);
    const n = int(rng, 2, k === 2 ? 6 : 4);
    const start = int(rng, 1, 5);
    return num(`Activity ${start} starts along an eigenvector with the eigenvalue ${k}. How large is it after ${n} steps?`, start * k ** n, "", "What does each step do to it?",
      [[start * k * n, "Does each step add, or multiply?"], [k ** n, "How large was it at the start?"], [start * k, "How many steps is that?"]],
      hints("What happens in one step?", `Multiply by ${k}, once for each step.`, "Start 1, eigenvalue 2, three steps: 2, 4, 8.", `${start} × ${k} to the power ${n} = ${start} × ${k ** n} = ${start * k ** n}.`));
  }),
  make("F10", "next", (rng) => {
    const m: V[] = [[int(rng, 0, 3), some(rng, 3)], [some(rng, 3), int(rng, 0, 3)]];
    const a = [int(rng, 1, 6), int(rng, 1, 6)];
    const r = dot(m[0]!, a);
    return num(`Two linked neurons have the weights with ${rows(m)}. Their activity now is ${show(a)}. What is the first neuron's activity one step later?`, r, "", "Which row belongs to the first neuron?",
      [[dot(m[1]!, a), "Is that the second neuron?"], [a[0]!, "Does it stay as it was?"]],
      hints("What does the first neuron listen to?", "Its row is the first one. Take the dot product with the activity.", "Row (1, 2) and activity (3, 1): 5.", `${minus(m[0]![0])} × ${a[0]} + ${minus(m[0]![1])} × ${a[1]} = ${minus(r)}.`));
  }),
  make("F10", "write", (rng) => {
    const [self, link] = [int(rng, 2, 9) / 10, int(rng, 1, 5) / 10];
    const steps = int(rng, 5, 20);
    return write(`Send the activity a through W ${steps} times in a loop. Leave the result in a. Store the size of the largest eigenvalue of W in top.`, {
      packages: ["numpy"], starter: `import numpy as np\nW = np.array([[${self}, ${-link}], [${link}, ${self}]])\na = np.array([1.0, 2.0])\n`,
      solution: `import numpy as np\nW = np.array([[${self}, ${-link}], [${link}, ${self}]])\na = np.array([1.0, 2.0])\nfor step in range(${steps}):\n    a = W @ a\ntop = np.abs(np.linalg.eigvals(W)).max()\n`,
      tests: [{ name: "a is right", code: `import numpy as np\nassert np.allclose(a, np.linalg.matrix_power(W, ${steps}) @ np.array([1.0, 2.0]))`, ask: "Does the loop update a at each step?" }, { name: "top is the largest size", code: "import numpy as np\nassert abs(top - np.abs(np.linalg.eigvals(W)).max()) < 1e-9", ask: "Did you take np.abs before .max()?" }],
    }, hints("What repeats, and what comes once?", "a = W @ a repeats. The eigenvalues come after the loop.", "np.abs(np.linalg.eigvals(M)).max() is the largest size for M.", `for step in range(${steps}): a = W @ a. Then top = np.abs(np.linalg.eigvals(W)).max()`));
  }, true),
];
