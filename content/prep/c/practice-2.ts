import { type Generator } from "../../../src/engine/practice";
import { int, pick, shuffle } from "../../../src/engine/random";
import { hints } from "../../build";
import { num, which, write } from "../exercises";

// C8. The neuron moves

const c8Step: Generator = {
  id: "c8-step", skill: "C8",
  make: (rng) => {
    const goal = -int(rng, 3, 5) * 10;
    const gap = int(rng, 1, 3) * 10;
    const v = goal - gap;
    const move = gap / 10;
    return num(`The voltage is ${v} and it is heading for ${goal}. One step closes a tenth of the gap. What is it after one step?`, v + move, "millivolts", "How big is the gap, and what is a tenth of it?",
      [[goal, "Does one step close the whole gap?"], [v - move, "Is that nearer to the goal, or further away?"], [move, "That is the size of the move. Where does it start from?"]],
      hints("How far is it to the goal?", "Take a tenth of the gap, and move that far towards the goal.", "From -80, heading for -40, the gap is 40. A tenth is 4, so it lands on -76.", `The gap is ${gap}. A tenth is ${move}. ${v} + ${move} = ${v + move}.`));
  },
};
const c8Goal: Generator = {
  id: "c8-goal", skill: "C8",
  make: (rng) => {
    const rest = -int(rng, 60, 75);
    const push = int(rng, 3, 25);
    return num(`Rest is ${rest} and the push is a steady ${push}. Where does the voltage level off?`, rest + push, "millivolts", "Which voltage leaves no gap to close?",
      [[rest, "What would the push do then?"], [rest - push, "Does the push lift the voltage, or lower it?"], [push, "Is that the lift, or the place it lifts to?"]],
      hints("Where is the voltage heading?", "It heads for rest plus push, and stops moving when it gets there.", "With a rest of -80 and a push of 15, it levels off at -65.", `${rest} + ${push} = ${rest + push}. There the gap is 0, so it stops moving.`));
  },
};
const c8Fires: Generator = {
  id: "c8-fires", skill: "C8",
  make: (rng) => {
    const line = -int(rng, 48, 55);
    const rest = line - int(rng, 14, 22);
    const over = pick(rng, [-6, -4, -2, 3, 5, 8]);
    const push = line - rest + over;
    const fires = over > 0;
    return which(rng, `Rest is ${rest}, the threshold is ${line}, and the push is a steady ${push}. Will this leaky neuron ever fire?`,
      [fires ? "Yes. It is heading above the threshold" : "No. It levels off below the threshold", `Which push would bring it to exactly ${line}?`],
      [["Yes. It is heading above the threshold", "Add the push to rest. Is that above the threshold?"], ["No. It levels off below the threshold", "Add the push to rest. Is that below the threshold?"], ["Yes, if you wait long enough", "Does it keep climbing for ever, or level off?"]],
      hints("Where is the voltage heading?", "Compare rest plus push with the threshold.", "Rest -70, push 10, threshold -55: it heads for -60, so it never fires.", `It heads for ${rest} + ${push} = ${rest + push}. The threshold is ${line}, so ${fires ? "it gets there and fires" : "it never gets there"}.`));
  },
};
const c8Write: Generator = {
  id: "c8-write", skill: "C8", write: true,
  make: (rng) => {
    const rest = -int(rng, 12, 15) * 5;
    const push = int(rng, 2, 6) * 5;
    const steps = int(rng, 3, 8);
    const share = pick(rng, [0.1, 0.2, 0.5]);
    const goal = rest + push;
    const end = Array.from({ length: steps }).reduce<number>((v) => v + share * (goal - v), rest);
    return write(`Start voltage at ${rest}. In a loop of ${steps} steps, move it ${share} of the way to ${goal} each time. Leave the result in voltage.`, {
      solution: `voltage = ${rest}\nfor step in range(${steps}):\n    voltage = voltage + ${share} * (${goal} - voltage)\n`,
      tests: [
        { name: `After ${steps} steps, the voltage is right`, code: `assert abs(voltage - ${end}) < 1e-6`, ask: "What is the gap on each step? Is the goal minus voltage inside the brackets?" },
        { name: "It uses a loop", code: 'assert "for " in source', ask: `How do you repeat a line ${steps} times?` },
      ],
    }, hints("What changes on every step, and what stays the same?", "One line sets the start. Then a for line. Then one indented line that moves the voltage.", "To move 0.3 of the way to 100: x = x + 0.3 * (100 - x).", `voltage = ${rest}, then for step in range(${steps}):, then voltage = voltage + ${share} * (${goal} - voltage), indented.`));
  },
};

// C9. Arrays

const c9Slice: Generator = {
  id: "c9-slice", skill: "C9",
  make: (rng) => {
    const list = Array.from({ length: 7 }, () => int(rng, 1, 9));
    const from = int(rng, 0, 3);
    const to = from + int(rng, 2, 3);
    const s = (a: number, b: number) => `[${list.slice(a, b).join(", ")}]`;
    return which(rng, `counts is [${list.join(", ")}]. What is counts[${from}:${to}]?`, [s(from, to), "How many items is that? How can you tell from the two numbers?"],
      [[s(from, to + 1), "Does a slice include its second number?"], [s(from + 1, to + 1), "Which number does the first item have?"], [s(from + 1, to), "Does the slice skip its first number?"]],
      hints("Which item does it start at, and which one does it stop before?", `Count from 0. Take items ${from} up to, but not including, ${to}.`, "In [5, 6, 7, 8], the slice [1:3] is [6, 7].", `Items ${Array.from({ length: to - from }, (_, i) => from + i).join(", ")} are ${s(from, to)}.`));
  },
};
const c9Whole: Generator = {
  id: "c9-whole", skill: "C9",
  make: (rng) => {
    const list = Array.from({ length: 3 }, () => int(rng, 1, 9));
    const k = int(rng, 2, 9);
    const plus = rng() < 0.5;
    const show = (x: number[]) => `[${x.join(", ")}]`;
    return which(rng, `x = np.array([${list.join(", ")}]). What is x ${plus ? "+" : "*"} ${k}?`, [show(list.map((v) => (plus ? v + k : v * k))), "What would the opposite sum do?"],
      [[show([...list, k]), "Does the sum add an item, or change each item?"], [show([plus ? list[0]! + k : list[0]! * k, list[1]!, list[2]!]), "Does only the first item change?"], [String(list.reduce((a, b) => a + b, 0) + k), "Does the array stay a row, or turn into one number?"]],
      hints("Does the sum act on the row, or on each number?", "Do the same sum to all three.", "np.array([1, 2]) * 3 is [3, 6].", `Each number ${plus ? `gets ${k} added` : `is multiplied by ${k}`}: ${show(list.map((v) => (plus ? v + k : v * k)))}.`));
  },
};
const c9Mean: Generator = {
  id: "c9-mean", skill: "C9",
  make: (rng) => {
    const m = int(rng, 4, 12);
    const d = int(rng, 1, 3);
    const mid = shuffle(rng, [m - d, m, m + d]);
    const ends = [int(rng, 13, 20), int(rng, 13, 20)];
    const list = [ends[0]!, ...mid, ends[1]!];
    return num(`x = np.array([${list.join(", ")}]). What is x[1:4].mean()?`, m, "", "First cut out the slice. Then average what is left.",
      [[mid.reduce((a, b) => a + b, 0), "Did you share the total out?"], [list.reduce((a, b) => a + b, 0) / 5, "Which items are in the slice?"], [mid[1]!, "Is that the average, or the middle item?"]].filter(([v]) => Number.isInteger(v)) as [number, string][],
      hints("Which three items are in the slice?", "The slice [1:4] holds items 1, 2 and 3. Add them, then divide by 3.", "For [9, 2, 4, 9], the slice [1:3] is [2, 4], and its average is 3.", `The slice is ${mid.join(", ")}. The total is ${3 * m}, and ${3 * m} ÷ 3 = ${m}.`));
  },
};
const c9Enumerate: Generator = {
  id: "c9-enumerate", skill: "C9",
  make: (rng) => {
    const list = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const at = int(rng, 1, 3);
    return which(rng, `The loop reaches the ${["", "second", "third", "fourth"][at]} item. What does it print?`, [`${at} ${list[at]}`, "What will the next turn print, if there is one?"],
      [[`${at + 1} ${list[at]}`, "Where does enumerate start counting?"], [`${list[at]} ${at}`, "Which comes first: the place, or the value?"], [`${at} ${at}`, "What is stored at that place?"]],
      hints("Which two things does enumerate give on each turn?", "First the index, counted from 0. Then the item.", "For [\"a\", \"b\"], the second turn gives 1 b.", `The index is ${at} and the item is ${list[at]}. So it prints ${at} ${list[at]}.`),
      { code: `for place, count in enumerate([${list.join(", ")}]):\n    print(place, count)` });
  },
};
const c9Write: Generator = {
  id: "c9-write", skill: "C9", write: true,
  make: (rng) => {
    const list = Array.from({ length: 6 }, () => int(rng, 1, 12));
    const from = int(rng, 1, 2);
    const to = from + 3;
    const mean = list.slice(from, to).reduce((a, b) => a + b, 0) / 3;
    return write(`Take items ${from}, ${from + 1} and ${from + 2} of counts with a slice, and store them as part. Then store their average as typical.`, {
      packages: ["numpy"],
      starter: `import numpy as np\ncounts = np.array([${list.join(", ")}])\n`,
      solution: `import numpy as np\ncounts = np.array([${list.join(", ")}])\npart = counts[${from}:${to}]\ntypical = part.mean()\n`,
      tests: [
        { name: "The slice is right", code: `assert list(part) == [${list.slice(from, to).join(", ")}]`, ask: "Does your slice stop one place after the last item you want?" },
        { name: "The average is right", code: `assert abs(typical - ${mean}) < 1e-9`, ask: "Which command, after a dot, gives an average?" },
      ],
    }, hints("Where must the slice stop, to keep the last item?", "The second number is one more than the last index you want.", "To take items 4 and 5: x[4:6]. Its average is x[4:6].mean().", `part = counts[${from}:${to}] and then typical = part.mean().`));
  },
};

// C10. Tables

const grid = (rng: () => number, rows: number, columns: number) => Array.from({ length: rows }, () => Array.from({ length: columns }, () => int(rng, 1, 9)));
const showGrid = (g: number[][]) => `table = np.array([${g.map((r) => `[${r.join(", ")}]`).join(",\n                  ")}])`;

const c10One: Generator = {
  id: "c10-one", skill: "C10",
  make: (rng) => {
    const g = grid(rng, 3, 3);
    const [r, c] = pick(rng, [[0, 1], [1, 0], [1, 2], [2, 1], [0, 2], [2, 0]] as const);
    return num(`What is table[${r}, ${c}]?`, g[r]![c]!, "", "Go to the row first, counting from 0. Then go across.",
      [[g[c]![r]!, "Which comes first, the row or the column?"], [g[Math.max(0, r - 1)]![Math.max(0, c - 1)]!, "Which number does the first row have?"]],
      hints("What does the first number in the brackets choose?", "Rows come first, then columns, and both count from 0.", "In [[1, 2], [3, 4]], table[1, 0] is 3.", `Row ${r} is ${g[r]!.join(", ")}. Its item ${c} is ${g[r]![c]}.`), { code: showGrid(g) });
  },
};
const c10Shape: Generator = {
  id: "c10-shape", skill: "C10",
  make: (rng) => {
    const [r, c] = shuffle(rng, [3, 4, 5, 8, 10, 12, 20, 50]) as [number, number];
    const axis = int(rng, 0, 1);
    return num(`A table has the shape (${r}, ${c}), with neurons as rows and tries as columns. How many numbers does table.mean(axis=${axis}) give?`, axis ? r : c, "numbers", axis ? "It blends along each row. How many rows are there?" : "It blends down each column. How many columns are there?",
      [[axis ? c : r, `Which way does axis=${axis} blend?`], [1, "Is it one average for the whole table, or one for each row or column?"], [r * c, "Does averaging keep every number?"]],
      hints(`Does axis=${axis} give one average per row, or one per column?`, "axis=1 gives one per row. axis=0 gives one per column.", "For a (2, 7) table, mean(axis=1) gives 2 numbers and mean(axis=0) gives 7.", axis ? `axis=1 gives one average for each row, and there are ${r} rows.` : `axis=0 gives one average for each column, and there are ${c} columns.`));
  },
};
const c10Choose: Generator = {
  id: "c10-choose", skill: "C10",
  make: (rng) => {
    const [rows, columns] = pick(rng, [["neuron", "try"], ["mouse", "day"], ["pupil", "test"], ["town", "month"]] as const);
    const byRow = rng() < 0.5;
    const n = int(rng, 1, 4);
    return which(rng, `Each row is one ${rows} and each column is one ${columns}. You want the average for ${byRow ? rows : columns} number ${n}. What do you write?`,
      [byRow ? `table[${n}, :].mean()` : `table[:, ${n}].mean()`, "What does the colon alone mean?"],
      [[byRow ? `table[:, ${n}].mean()` : `table[${n}, :].mean()`, `That is one ${byRow ? columns : rows}. Which one did you want?`], ["table.mean()", "Would that blend the whole table?"], [`table[${n}, ${n}]`, "Is that an average, or a single number?"]],
      hints(`Is one ${byRow ? rows : columns} a row or a column?`, "The row number goes before the comma, and the column number after it. A colon means all of them.", "For seat 3 in every row, write seats[:, 3].", `One ${byRow ? `${rows} is a row, so it is table[${n}, :]` : `${columns} is a column, so it is table[:, ${n}]`}. Then take the mean.`));
  },
};
const c10Write: Generator = {
  id: "c10-write", skill: "C10", write: true,
  make: (rng) => {
    const g = grid(rng, 3, 4);
    const row = int(rng, 0, 2);
    const means = g[0]!.map((_, c) => (g[0]![c]! + g[1]![c]! + g[2]![c]!) / 3);
    return write(`Neurons are rows and tries are columns. Store all the counts of neuron ${row} as one_neuron. Then store the average of every column as per_try.`, {
      packages: ["numpy"], starter: `import numpy as np\n${showGrid(g)}\n`,
      solution: `import numpy as np\n${showGrid(g)}\none_neuron = table[${row}, :]\nper_try = table.mean(axis=0)\n`,
      tests: [
        { name: "one_neuron is the right row", code: `assert list(one_neuron) == [${g[row]!.join(", ")}]`, ask: "Which side of the comma chooses the row?" },
        { name: "per_try has one average per column", code: `import numpy as np\nassert np.allclose(per_try, [${means.join(", ")}])`, ask: "Did you get four numbers, one for each try?" },
      ],
    }, hints("Which line picks a row, and which one blends the rows together?", "Use a colon to say all columns. Use axis=0 to get one number per column.", "seats[2, :] is all of row 2. seats.mean(axis=0) is one average per column.", `one_neuron = table[${row}, :] and per_try = table.mean(axis=0).`));
  },
};

// C11. Chance and spikes

const c11Seed: Generator = {
  id: "c11-seed", skill: "C11",
  make: (rng) => {
    const [a, b] = shuffle(rng, [1, 2, 3, 5, 8, 13, 21, 42, 99, 2020]) as [number, number];
    const same = rng() < 0.5;
    return which(rng, `You draw five random numbers with seed ${a}. A friend draws five with seed ${same ? a : b}, using the same program. What do you expect?`,
      [same ? "Exactly the same five numbers" : "Five different numbers", same ? "What would you change to get new ones?" : "How could your friend get your numbers?"],
      [["Exactly the same five numbers", "Do you both start from the same place?"], ["Five different numbers", "What decides where the numbers start?"], ["Nobody can say, because they are random", "What does the seed decide?"]],
      hints("Do the two programs start from the same place?", "The same seed gives the same numbers. A new seed gives new ones.", "Two people who open the same book at page 12 read the same words.", same ? "Both use the same seed, so both get exactly the same numbers." : "The seeds differ, so the numbers start from different places."));
  },
};
const c11Mask: Generator = {
  id: "c11-mask", skill: "C11",
  make: (rng) => {
    const line = -int(rng, 48, 54);
    const v = shuffle(rng, [line, line + 2, line + 5, line - 1, line - 6, line - 9, line - 12]).slice(0, 5);
    const n = v.filter((x) => x >= line).length;
    return num(`v = np.array([${v.join(", ")}]). What does (v >= ${line}).sum() give?`, n, "", "Turn each voltage into True or False. Then count the Trues.",
      [[v.filter((x) => x > line).length, "Does >= let the edge itself in?"], [5 - n, "Are you counting the Trues, or the Falses?"], [v.filter((x) => x >= line).reduce((a, b) => a + b, 0), "Is the sum adding voltages, or Trues?"]],
      hints("Which voltages pass the test?", "Each True counts as 1, and each False as 0.", "For [3, 8, 9], (x >= 8).sum() is 2.", `The voltages that pass are ${v.filter((x) => x >= line).join(", ") || "none"}. That makes ${n}.`));
  },
};
const c11Pick: Generator = {
  id: "c11-pick", skill: "C11",
  make: (rng) => {
    const step = pick(rng, [1, 2, 5, 10]);
    const times = Array.from({ length: 5 }, (_, i) => i * step);
    const mask = shuffle(rng, pick(rng, [[true, true, false, false, false], [true, true, true, false, false]]));
    const show = (x: (number | string)[]) => `[${x.join(", ")}]`;
    const kept = times.filter((_, i) => mask[i]);
    return which(rng, "What does times[mask] give?", [show(kept), "What would you get if every value in the mask were True?"],
      [[show(times.filter((_, i) => !mask[i])), "Does True mean keep, or throw away?"], [show(mask.flatMap((m, i) => (m ? [i] : []))), "Are those the places, or the times stored there?"], [show(times.map((t, i) => (mask[i] ? t : 0))), "Do the others turn into 0, or drop out?"]],
      hints("Which places in the mask are True?", "Lay the mask over the times. Keep the ones under a True.", "[4, 5, 6] with [True, False, True] gives [4, 6].", `The Trues sit over ${kept.join(", ")}. So you get ${show(kept)}.`),
      { code: `times = np.array(${show(times)})\nmask = np.array(${show(mask.map((m) => (m ? "True" : "False")))})` });
  },
};
const c11Raster: Generator = {
  id: "c11-raster", skill: "C11",
  make: (rng) => {
    const tries = Array.from({ length: 3 }, () => Array.from({ length: int(rng, 1, 4) }, () => int(rng, 1, 90)).sort((a, b) => a - b));
    const row = int(rng, 0, 2);
    const total = tries.flat().length;
    const whole = rng() < 0.4;
    return num(whole ? "You draw these tries as a raster. How many marks are there in all?" : `You draw these tries as a raster. How many marks are in the row for tries[${row}]?`, whole ? total : tries[row]!.length, "marks", "Each spike is one mark. Which spikes are you counting?",
      [[whole ? 3 : total, whole ? "Is that the number of rows, or of marks?" : "Is that every row, or only one?"], [tries[(row + 1) % 3]!.length, "Which list has that index, if you count from 0?"]],
      hints("What does one mark stand for?", "There is one row per try and one mark per spike.", "[[5, 9], [7]] has two rows. The first has 2 marks and the second has 1.", whole ? `The rows have ${tries.map((t) => t.length).join(", ")} marks. That is ${total} in all.` : `tries[${row}] is [${tries[row]!.join(", ")}], so its row has ${tries[row]!.length}.`),
      { code: `tries = [${tries.map((t) => `[${t.join(", ")}]`).join(", ")}]` });
  },
};
const c11Write: Generator = {
  id: "c11-write", skill: "C11", write: true,
  make: (rng) => {
    const line = -int(rng, 48, 54);
    const v = Array.from({ length: 6 }, () => line + pick(rng, [-9, -4, -1, 0, 3, 6]));
    const seed = int(rng, 1, 99);
    if (rng() < 0.5)
      return write(`Make a source of random numbers with the seed ${seed}. Draw 4 numbers from it with rng.normal(0, 1, size=4), and store them as shakes.`, {
        packages: ["numpy"], starter: "import numpy as np\n", solution: `import numpy as np\nrng = np.random.default_rng(${seed})\nshakes = rng.normal(0, 1, size=4)\n`,
        tests: [{ name: "The four numbers match that seed", code: `import numpy as np\nassert np.allclose(shakes, np.random.default_rng(${seed}).normal(0, 1, size=4))`, ask: "Is the seed in the brackets of np.random.default_rng? Did you draw only once?" }],
      }, hints("Which two steps are there?", "First make rng with np.random.default_rng( ). Then draw from it.", "rng = np.random.default_rng(1), then steps = rng.normal(0, 1, size=10).", `rng = np.random.default_rng(${seed}) and then shakes = rng.normal(0, 1, size=4).`));
    return write(`Make a mask that is True where voltages is ${line} or higher. Then use it to store the matching times as spike_times.`, {
      packages: ["numpy"],
      starter: `import numpy as np\ntimes = np.array([0, 10, 20, 30, 40, 50])\nvoltages = np.array([${v.join(", ")}])\n`,
      solution: `import numpy as np\ntimes = np.array([0, 10, 20, 30, 40, 50])\nvoltages = np.array([${v.join(", ")}])\nmask = voltages >= ${line}\nspike_times = times[mask]\n`,
      tests: [
        { name: "The mask is right", code: `assert list(mask) == [${v.map((x) => (x >= line ? "True" : "False")).join(", ")}]`, ask: `Does ${line} itself pass your test?` },
        { name: "The spike times are right", code: `assert list(spike_times) == [${v.flatMap((x, i) => (x >= line ? [i * 10] : [])).join(", ")}]`, ask: "Which array should the mask be laid over?" },
      ],
    }, hints("What question do you ask of every voltage?", "One line makes the mask, with a comparison. The next puts the mask in square brackets after times.", "tall = heights >= 180, then tall_names = names[tall].", `mask = voltages >= ${line} and then spike_times = times[mask].`));
  },
};

// C12. Dictionaries

const c12Look: Generator = {
  id: "c12-look", skill: "C12",
  make: (rng) => {
    const rest = -int(rng, 60, 75);
    const line = -int(rng, 45, 55);
    const now = rest + int(rng, 1, 9);
    return num("What does this print?", line - now, "", "Which value does each drawer hold when the last line runs?",
      [[line - rest, "Has the rest drawer been changed by then?"], [now, "The last line opens two drawers. What does it do with them?"], [now - line, "Which one is taken away from which?"]],
      hints("What is in the rest drawer at the end?", "Storing under a label that exists replaces the old value.", "d = {\"a\": 1}, then d[\"a\"] = 5. Now d[\"a\"] is 5.", `rest is now ${now}. ${line} minus ${now} is ${line - now}.`),
      { code: `cell = {"rest": ${rest}, "threshold": ${line}}\ncell["rest"] = ${now}\nprint(cell["threshold"] - cell["rest"])` });
  },
};
const c12Rate: Generator = {
  id: "c12-rate", skill: "C12",
  make: (rng) => {
    const [rest, most] = pick(rng, [[2, 500], [4, 250], [5, 200], [8, 125], [10, 100], [20, 50]] as const);
    return num(`A neuron must rest for ${rest} milliseconds after every spike. At most, how many times could it fire in one second?`, most, "times", "How many rests of that length fit into 1000 milliseconds?",
      [[rest * 100, "Does a longer rest allow more spikes, or fewer?"], [1000, "Is there a rest between those?"], [rest, "That is the length of one rest. How many of them fill a second?"]],
      hints("How long is one second in milliseconds?", "Divide 1000 by the length of one rest.", "With a rest of 25 milliseconds, 1000 ÷ 25 gives at most 40.", `1000 ÷ ${rest} = ${most}. So it can fire at most ${most} times.`));
  },
};
const c12Error: Generator = {
  id: "c12-error", skill: "C12",
  make: (rng) => {
    const [key, wrong] = pick(rng, [["threshold", "treshold"], ["rest", "Rest"], ["push", "pushes"]] as const);
    const v = int(rng, 3, 60);
    const ok = rng() < 0.4;
    return which(rng, "What happens when this runs?", [ok ? `It prints ${v}` : `An error: there is no label "${wrong}"`, ok ? "What would happen with a label that isn't there?" : "How would you fix it?"],
      [[`It prints ${v}`, "Compare the two labels letter by letter. Are they the same?"], [`An error: there is no label "${ok ? key : wrong}"`, "Is that label in the curly brackets?"], ["It prints 0", "Does Python invent a value when it can't find a label?"]],
      hints("Is the label spelled the same in both places?", "Python looks for exactly these letters. Capitals count too.", "d = {\"tea\": 2}, then d[\"Tea\"] gives an error, because T is not t.", ok ? `The labels match, so it finds ${v}.` : `The drawer is called "${key}", and the code asks for "${wrong}". Python stops with a KeyError.`),
      { code: `cell = {"${key}": ${v}}\nprint(cell["${ok ? key : wrong}"])` });
  },
};
const c12Write: Generator = {
  id: "c12-write", skill: "C12", write: true,
  make: (rng) => {
    const rest = -int(rng, 60, 75);
    const line = -int(rng, 45, 55);
    const r = int(rng, 2, 9);
    return write(`Make a dictionary called cell with "rest" as ${rest} and "threshold" as ${line}. Then, on a new line, add a drawer "refractory" that holds ${r}. Last, store threshold minus rest as climb.`, {
      solution: `cell = {"rest": ${rest}, "threshold": ${line}}\ncell["refractory"] = ${r}\nclimb = cell["threshold"] - cell["rest"]\n`,
      tests: [
        { name: "All three drawers are right", code: `assert cell == {"rest": ${rest}, "threshold": ${line}, "refractory": ${r}}`, ask: "Is every label in quotes, and spelled as asked?" },
        { name: `The climb is ${line - rest}`, code: `assert climb == ${line - rest}`, ask: "Which drawer is taken away from which?" },
      ],
    }, hints("How do you add a drawer to a dictionary that exists?", "Curly brackets make it. Square brackets with a label add to it, or look inside.", "shop = {\"tea\": 2}, then shop[\"cake\"] = 3, then both = shop[\"tea\"] + shop[\"cake\"].", `Three lines: cell = {"rest": ${rest}, "threshold": ${line}}, then cell["refractory"] = ${r}, then climb = cell["threshold"] - cell["rest"].`));
  },
};

// C13. Finding bugs

const c13Line: Generator = {
  id: "c13-line", skill: "C13",
  make: (rng) => {
    const a = int(rng, 3, 9);
    const s = int(rng, 2, 6);
    const [task, code, bug, why] = pick(rng, [
      [`${a * s} spikes in ${s} seconds should print ${a}.`, `spikes = ${a * s}\nseconds = ${s}\nrate = spikes * seconds\nprint(rate)`, 3, "It multiplies, but a rate shares spikes between seconds. It needs a / sign."],
      [`It should add up the list and print ${a + s + 1}.`, `total = 0\nfor n in [${a}, ${s}, 1]:\n    total = n\nprint(total)`, 3, "It replaces total on each turn, and never adds. It should be total = total + n."],
      [`It should print the first item, ${a}.`, `counts = [${a}, ${s}, 1]\nplace = 1\nfirst = counts[place]\nprint(first)`, 2, "The first item has the index 0, so place should be 0."],
      [`A push of ${a} should lift the voltage from -70 to ${-70 + a}.`, `voltage = -70\npush = ${a}\nvoltage = voltage - push\nprint(voltage)`, 3, "It takes the push away. It should add it."],
    ] as [string, string, number, string][]);
    return num(`${task} It prints something else. Which line has the bug?`, bug, "", "Work out what each line should store. Which is the first that differs?",
      code.split("\n").flatMap((_, i) => (i + 1 === bug ? [] : [[i + 1, i + 1 > bug ? "Was the value already wrong before this line?" : "Is this line doing what it should?"] as [number, string]])),
      hints("What should be stored after line 1? And after line 2?", "Go down line by line. Stop at the first value that surprises you.", "If line 2 stores 5 where you expect 8, the bug is on line 2, even if line 4 looks odd.", `Line ${bug} is the first to go wrong. ${why}`), { code });
  },
};
const c13Test: Generator = {
  id: "c13-test", skill: "C13",
  make: (rng) => {
    const k = int(rng, 2, 9);
    const n = int(rng, 2, 9);
    return which(rng, `times_${k}(n) should multiply a number by ${k}. Which line is a good test of it?`, [`assert times_${k}(${n}) == ${n * k}`, "Which unusual number would you test next?"],
      [[`print(times_${k}(${n}))`, "Does this line know what the right answer is?"], [`assert times_${k}(${n}) == ${n + k}`, "Work it out by hand. Is that the right answer?"], [`times_${k}(${n}) = ${n * k}`, "Does a single = ask a question, or store something?"]],
      hints("Which line compares the answer with one you know is right?", "A test starts with assert, and uses == to compare.", "For half(n): assert half(10) == 5.", `${n} × ${k} is ${n * k}, so assert times_${k}(${n}) == ${n * k} checks it.`));
  },
};
const c13Docs: Generator = {
  id: "c13-docs", skill: "C13",
  make: (rng) => {
    const [name, does, use, out, bad] = pick(rng, [
      ["max", "Return the largest item.", "max([3, 9, 4])", "9", "3"],
      ["sorted", "Return a new list with all items in ascending order.", "sorted([5, 1, 3])", "[1, 3, 5]", "[5, 3, 1]"],
      ["abs", "Return the absolute value of the argument. That is its distance from zero.", "abs(-12)", "12", "-12"],
      ["len", "Return the number of items in a container.", "len([8, 8, 8])", "3", "24"],
      ["round", "Round a number to a given precision in decimal digits.", "round(2.718, 2)", "2.72", "2.7"],
      ["min", "Return the smallest item.", "min([6, 2, 7])", "2", "7"],
    ] as [string, string, string, string, string][]);
    return which(rng, `The leaflet from help(${name}) says: "${does}" What does ${use} give?`, [out, "What else could you hand to this tool?"],
      [[bad, "Read the leaflet's sentence again. Which word in it decides?"], ["An error", "Did you give it the kind of thing the leaflet asks for?"], ["None", "Does the leaflet say that it returns something?"]],
      hints("What does the leaflet say comes back?", "Look for the word after Return, or for what the tool does.", "\"Return the sum\" means sum([1, 2]) gives 3.", `The leaflet says: ${does} So ${use} gives ${out}.`));
  },
};
const c13Write: Generator = {
  id: "c13-write", skill: "C13", write: true,
  make: (rng) => {
    const [what, broken, fixed, tests] = pick(rng, [
      ["the average of a list", "def average(items):\n    return sum(items) / 2\n", "def average(items):\n    return sum(items) / len(items)\n", [["average([2, 4, 9])", "5"], ["average([7])", "7"]]],
      ["the last item of a list", "def last(items):\n    return items[len(items) - 2]\n", "def last(items):\n    return items[-1]\n", [["last([2, 4, 9])", "9"], ["last([7])", "7"]]],
      ["how many items are at or above a line", "def count_above(items, line):\n    total = 0\n    for item in items:\n        if item > line:\n            total = total + 1\n    return total\n", "def count_above(items, line):\n    total = 0\n    for item in items:\n        if item >= line:\n            total = total + 1\n    return total\n", [["count_above([1, 5, 9], 5)", "2"], ["count_above([5, 5], 5)", "2"]]],
      ["the total of a list", "def total_of(items):\n    total = 1\n    for item in items:\n        total = total + item\n    return total\n", "def total_of(items):\n    total = 0\n    for item in items:\n        total = total + item\n    return total\n", [["total_of([2, 4, 9])", "15"], ["total_of([])", "0"]]],
    ] as [string, string, string, [string, string][]][]);
    return write(`This function should return ${what}. It has one bug. Find it and fix it.`, {
      starter: broken, solution: fixed,
      tests: tests.map(([call, want]) => ({ name: `${call} is ${want}`, code: `assert ${call} == ${want}`, ask: "Follow this case by hand, line by line. Where does it go wrong?" })),
    }, hints("What does the function do with a very short list?", "Take the first test. Write down each stored value, until one surprises you.", "A function that should double says return n + 2. It works for 2, but not for 5.", `Only one line needs to change. The working version is below.`));
  },
};

// C14. Borrowed tools and blueprints

const blueprint = (start: number, extra = "") => `class Neuron:\n    def __init__(self, threshold):\n        self.voltage = ${start}\n        self.threshold = threshold\n\n    def push(self, amount):\n        self.voltage = self.voltage + amount\n${extra}`;

const c14Own: Generator = {
  id: "c14-own", skill: "C14",
  make: (rng) => {
    const start = -int(rng, 60, 75);
    const [p, q, r] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 9)];
    const askB = rng() < 0.5;
    const a = start + p + r;
    const b = start + q;
    return num(`What does this print?`, askB ? b : a, "", `Follow only ${askB ? "b" : "a"}. Which pushes did it get?`,
      [[askB ? a : b, "Which neuron is named in the last line?"], [start + p + q + r, "Does a push to one reach the other?"], [start, "Has this one been pushed?"]],
      hints("Which neuron does each push go to?", "Look at the name before the dot. Keep two separate sums.", "x.push(3), y.push(4): x moved by 3 and y by 4.", `Both start at ${start}. a gets ${p} and ${r}, so it is at ${a}. b gets ${q}, so it is at ${b}.`),
      { code: `${blueprint(start)}\na = Neuron(-50)\nb = Neuron(-50)\na.push(${p})\nb.push(${q})\na.push(${r})\nprint(${askB ? "b" : "a"}.voltage)` });
  },
};
const c14Words: Generator = {
  id: "c14-words", skill: "C14",
  make: (rng) => {
    const [thing, act, name] = pick(rng, [["Neuron", "push", "cell"], ["Mouse", "run", "pip"], ["Recording", "play", "tape"], ["Wheel", "turn", "left"]] as const);
    const terms = [
      [thing, "class", "It is the blueprint."], [name, "object", "It is one thing made from the blueprint."], [act, "method", "It is something each one can do."],
    ] as const;
    const [part, right] = pick(rng, terms);
    return which(rng, `In this code, what is ${part}?`, [`A ${right}`.replace("A o", "An o"), "What are the other two called?"],
      terms.filter(([, t]) => t !== right).map(([p, t]) => [`A ${t}`.replace("A o", "An o"), `That would be ${p}. What is different about ${part}?`]),
      hints("Is it the plan, the thing, or what the thing does?", "Capital letter: the blueprint. Left of the =: one thing made from it. After a dot, with brackets: a method.", "rex = Dog(), then rex.bark(). Dog is the class, rex the object and bark the method.", `${terms.map(([p, t]) => `${p} is the ${t}`).join(". ")}.`),
      { code: `${name} = ${thing}()\n${name}.${act}()` });
  },
};
const c14Peaks: Generator = {
  id: "c14-peaks", skill: "C14",
  make: (rng) => {
    const tops = Array.from({ length: 4 }, () => int(rng, 3, 9));
    const signal = tops.flatMap((t) => [int(rng, 0, 2), t]).concat(0);
    const line = int(rng, 4, 8);
    const n = tops.filter((t) => t >= line).length;
    return num(`signal is [${signal.join(", ")}]. How many peaks does find_peaks(signal, height=${line}) find?`, n, "peaks", "A peak is higher than both its neighbours. How many are also tall enough?",
      [[4, "Are all of them tall enough?"], [tops.filter((t) => t > line).length, `The leaflet says height is the lowest that counts. So does a peak of exactly ${line} count?`], [signal.filter((v) => v < line).length, "Are you counting the tall ones, or the short ones?"]],
      hints("Which numbers are higher than both of their neighbours?", `First find the peaks. Then keep those that are ${line} or more.`, "In [0, 4, 1, 9, 0] with height=5, only the 9 counts.", `The peaks are ${tops.join(", ")}. Of these, ${n} are at least ${line}.`));
  },
};
const c14Write: Generator = {
  id: "c14-write", skill: "C14", write: true,
  make: (rng) => {
    const start = -int(rng, 65, 72);
    const [name, says, body, tests] = pick(rng, [
      ["reset", `sets this neuron's voltage back to ${start}`, `self.voltage = ${start}`, `n = Neuron(-50)\nn.push(9)\nn.reset()\nassert n.voltage == ${start}`],
      ["gap", "returns this neuron's threshold minus its voltage", "return self.threshold - self.voltage", `n = Neuron(-50)\nn.push(4)\nassert n.gap() == ${-50 - start - 4}`],
      ["has_fired", "returns True if this neuron's voltage is at or above its threshold", "return self.voltage >= self.threshold", `n = Neuron(-50)\nassert n.has_fired() == False\nn.push(${-50 - start})\nassert n.has_fired() == True`],
    ] as [string, string, string, string][]);
    return write(`Extend this blueprint. Add a method called ${name} that takes only self. It ${says}.`, {
      starter: blueprint(start, "\n"), solution: blueprint(start, `\n    def ${name}(self):\n        ${body}\n`),
      tests: [
        { name: "The method works", code: tests, ask: "Does your method use self to reach this neuron's own values?" },
        { name: "The rest still works", code: `a, b = Neuron(-50), Neuron(-40)\na.push(5)\nassert a.voltage == ${start + 5} and b.voltage == ${start}`, ask: "Is the push method still as it was?" },
      ],
    }, hints("Which of this neuron's own values does the method need?", "Copy the shape of push. Four spaces before def, and eight before the next line.", "In a class Tap: def empty(self): and below it self.water = 0.", `def ${name}(self): with four spaces before it. Below it, eight spaces and ${body}.`));
  },
};

export const practice: Generator[] = [
  c8Step, c8Goal, c8Fires, c8Write,
  c9Slice, c9Whole, c9Mean, c9Enumerate, c9Write,
  c10One, c10Shape, c10Choose, c10Write,
  c11Seed, c11Mask, c11Pick, c11Raster, c11Write,
  c12Look, c12Rate, c12Error, c12Write,
  c13Line, c13Test, c13Docs, c13Write,
  c14Own, c14Words, c14Peaks, c14Write,
];
