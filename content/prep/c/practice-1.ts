import { type Generator } from "../../../src/engine/practice";
import { int, pick, shuffle } from "../../../src/engine/random";
import { hints } from "../../build";
import { num, which, write } from "../exercises";

const words = ["mouse", "spike", "neuron", "wheel", "light", "signal", "rest", "brain"];

// C1. Talking to a literal helper

const c1Error: Generator = {
  id: "c1-error", skill: "C1",
  make: (rng) => {
    const w = pick(rng, words);
    const [code, right, why] = pick(rng, [
      [`print("${w})`, "A quote is missing", `The text opens with a quote after the bracket and never closes. It should read print("${w}").`],
      [`print("${w}"`, "A bracket is missing", `The opening bracket has no partner. It should read print("${w}").`],
      [`Print("${w}")`, "A capital letter is wrong", `Python knows print, with a small p. It has never met Print.`],
      [`prnt("${w}")`, "The command is misspelled", `Python knows print. The letter i is missing.`],
    ] as const);
    const all = ["A quote is missing", "A bracket is missing", "A capital letter is wrong", "The command is misspelled"];
    return which(rng, "Python stops at this line. What is wrong with it?", [right, "How would you write the line correctly?"],
      all.map((t) => [t, "Read the line out loud, mark by mark. Is that really the part that fails?"]),
      hints("Which mark or letter would a very strict reader complain about?", "Check four things: the spelling, the capitals, the quotes and the brackets.", "pint(\"tea\") fails because the command is misspelled. The quotes and brackets are fine.", why), { code });
  },
};
const c1Output: Generator = {
  id: "c1-output", skill: "C1",
  make: (rng) => {
    const [a, b] = [int(rng, 2, 9), int(rng, 2, 9)];
    const w = pick(rng, words);
    return which(rng, "What does this program print?", [`${w} and then ${a + b}`, "Why did the first line print nothing?"],
      [[`show ${w}, ${w} and then ${a + b}`, "What does Python do with everything after a #?"], [`${w} and then ${a} + ${b}`, "Are there quotes around the sum?"], [`Only ${a + b}`, "Does the program stop after one print?"]],
      hints("Which lines does Python act on?", "It skips the comment. Quotes mean: show these words. No quotes means: work it out.", "# hi, then print(\"tea\"), then print(1 + 1) shows tea and then 2.", `The comment is skipped. Then it shows ${w}. Then it works out ${a} + ${b}, which is ${a + b}.`),
      { code: `# show ${w}\nprint("${w}")\nprint(${a} + ${b})` });
  },
};
const c1Message: Generator = {
  id: "c1-message", skill: "C1",
  make: (rng) => {
    const line = int(rng, 2, 9);
    const name = pick(rng, ["volage", "spkies", "treshold", "neuorn", "rat"]);
    const good = { volage: "voltage", spkies: "spikes", treshold: "threshold", neuorn: "neuron", rat: "rate" }[name]!;
    return which(rng, `Python says: line ${line}, NameError: name '${name}' is not defined. What do you do first?`,
      [`Go to line ${line} and look at the word ${name}`, `Could it be meant to say ${good}?`],
      [["Restart the computer", "Would the line read differently after a restart?"], ["Delete the whole program", "How many lines does the message complain about?"], ["Run it again and hope", "If nothing changes, will the same words suddenly make sense?"]],
      hints("What two facts does the message give you?", "It names a line and a word.", "\"line 4, name 'prise' is not defined\": go to line 4 and look for prise. It should say price.", `The message points at line ${line} and the name ${name}. It is probably a misspelling of ${good}.`));
  },
};
const c1Write: Generator = {
  id: "c1-write", skill: "C1", write: true,
  make: (rng) => {
    const [a, b] = shuffle(rng, words).slice(0, 2) as [string, string];
    return write(`Write a program with two lines. The first prints the word ${a}. The second prints the word ${b}.`, {
      solution: `print("${a}")\nprint("${b}")\n`,
      tests: [{ name: "Both words appear, each on its own line", code: `assert printed.split() == ["${a}", "${b}"]`, ask: "Are both words in quotes, and is each print on its own line?" }],
    }, hints("Which command shows words on the screen?", "Use print twice. Put each word in quotes, inside brackets.", "print(\"tea\") shows the word tea.", `The first line is print("${a}"). The second is print("${b}").`));
  },
};

// C2. Names and arithmetic

const c2Trace: Generator = {
  id: "c2-trace", skill: "C2",
  make: (rng) => {
    const [a, b, c] = [int(rng, 2, 12), int(rng, 2, 9), int(rng, 2, 9)];
    return num("What does this program print?", a + b, "", "Follow one name at a time. What does kept hold, and when did it get it?",
      [[a + b + c, "Does kept hear about the last change to rate?"], [a, "Which line runs before kept is stored?"], [c, "Is the last line storing or adding?"]],
      hints("What is stored in rate at the moment kept is made?", "Write down both names after every line.", "x = 1, y = x, x = 9. Now y is still 1.", `rate becomes ${a} + ${b} = ${a + b}. Then kept copies ${a + b}. Later changes to rate don't reach it.`),
      { code: `rate = ${a}\nrate = rate + ${b}\nkept = rate\nrate = rate + ${c}\nprint(kept)` });
  },
};
const c2Self: Generator = {
  id: "c2-self", skill: "C2",
  make: (rng) => {
    const [a, b, k] = [int(rng, 2, 9), int(rng, 2, 9), int(rng, 2, 5)];
    const value = (a + b) * k;
    return num("What does n hold at the end?", value, "", "Use the newest value of n on each line. What is it after line 2?",
      [[a + b * k, "Which happens first here, the adding or the multiplying?"], [a * k, "Did you skip a line?"], [a + b, "Did you stop one line early?"]],
      hints("What is n after the second line?", "Each line starts from the value the line before it left.", "n = 1, then n = n + 2 is 3, then n = n * 3 is 9.", `${a} + ${b} = ${a + b}. Then ${a + b} × ${k} = ${value}.`),
      { code: `n = ${a}\nn = n + ${b}\nn = n * ${k}` });
  },
};
const c2Format: Generator = {
  id: "c2-format", skill: "C2",
  make: (rng) => {
    const whole = int(rng, 10, 69);
    const value = `${whole}.${int(rng, 1, 9)}${pick(rng, [1, 2, 3, 4, 6, 7, 8, 9])}`;
    const one = Number(value).toFixed(1);
    return which(rng, "What does this program print?", [`${one} Hz`, "What would :.0f show?"],
      [[`${value} Hz`, "What does the 1 in :.1f ask for?"], ["{rate:.1f} Hz", "What does the f before the quote do to the curly brackets?"], [`${whole} Hz`, "How many places after the point does :.1f keep?"]],
      hints("What does the part after the colon ask for?", ":.1f means one place after the point.", "f\"{2.38:.1f} m\" shows 2.4 m.", `${value} with one place after the point is ${one}. Then comes the unit.`),
      { code: `rate = ${value}\nprint(f"{rate:.1f} Hz")` });
  },
};
const c2Write: Generator = {
  id: "c2-write", skill: "C2", write: true,
  make: (rng) => {
    const [a, b, right, unit, sign, want] = pick(rng, [
      (() => { const s = int(rng, 2, 6); const r = int(rng, 4, 20); return ["spikes", "seconds", "rate", `${s * r} spikes in ${s} seconds`, "/", [s * r, s, r]]; })(),
      (() => { const r = -stepped5(rng); const p = int(rng, 4, 18); return ["rest", "push", "voltage", `a rest of ${r} and a push of ${p}`, "+", [r, p, r + p]]; })(),
    ] as [string, string, string, string, string, [number, number, number]][]);
    return write(`You have ${unit}. Store the numbers as ${a} and ${b}. Then store ${a} ${sign === "/" ? "divided by" : "plus"} ${b} as ${right}.`, {
      solution: `${a} = ${want[0]}\n${b} = ${want[1]}\n${right} = ${a} ${sign} ${b}\n`,
      tests: [
        { name: "The two numbers are stored", code: `assert ${a} == ${want[0]} and ${b} == ${want[1]}`, ask: `Are the names spelled ${a} and ${b}?` },
        { name: `${right} is right`, code: `assert ${right} == ${want[2]}`, ask: "Which sum do the words describe?" },
      ],
    }, hints("How many names do you need?", "Write three lines. Each has a name, then =, then a value or a sum.", "cost = 6, people = 2, share = cost / people.", `${a} = ${want[0]}, ${b} = ${want[1]}, and then ${right} = ${a} ${sign} ${b}.`));
  },
};
const stepped5 = (rng: () => number) => int(rng, 12, 15) * 5;

// C3. Lists

const listOf = (rng: () => number, n: number) => shuffle(rng, Array.from({ length: 30 }, (_, i) => i + 10)).slice(0, n);

const c3Index: Generator = {
  id: "c3-index", skill: "C3",
  make: (rng) => {
    const list = listOf(rng, 5);
    const i = int(rng, 0, 4);
    return num(`times = [${list.join(", ")}]. What is times[${i}]?`, list[i]!, "", "Point at the first item and say zero. Then count on.",
      [[i ? list[i - 1]! : list[1]!, "Did you start counting at 0?"], [i, "Is that the place, or the value stored there?"]],
      hints("What number does the first item have?", "Count along the list: 0, 1, 2, and so on.", "In [7, 3, 9], item 2 is 9.", `Counting from 0, item ${i} is ${list[i]}.`));
  },
};
const c3Last: Generator = {
  id: "c3-last", skill: "C3",
  make: (rng) => {
    const list = listOf(rng, int(rng, 4, 6));
    const extra = int(rng, 41, 60);
    const back = int(rng, 1, 2);
    const full = [...list, extra];
    return num("What does this program print?", full.at(-back)!, "", "What does the list look like after append? Now count back from its end.",
      [[list.at(-back)!, "Has the append line run by then?"], [full[back]!, "What does the minus sign change?"], [full.length, "Is that the length, or an item?"]],
      hints("Where does append put the new item?", "-1 is the last item, and -2 is the one before it.", "a = [4, 8], then a.append(9). Now a[-1] is 9 and a[-2] is 8.", `After append, the list ends with ${full.at(-2)}, ${extra}. So item -${back} is ${full.at(-back)}.`),
      { code: `times = [${list.join(", ")}]\ntimes.append(${extra})\nprint(times[-${back}])` });
  },
};
const c3Length: Generator = {
  id: "c3-length", skill: "C3",
  make: (rng) => {
    const n = int(rng, 6, 60);
    return num(`A list holds ${n} spike times. Which index, counted from the start, is the last one?`, n - 1, "", "The first item has index 0. What does that do to the last?",
      [[n, "If the first is 0, is there an item with this index?"], [n + 1, "Which way does starting at 0 shift the numbers?"], [-1, "That works too, but it counts from the end. What is it from the start?"]],
      hints("Which index would the last of three items have?", "The last index is one less than how many there are.", "A list of 4 items has the indexes 0, 1, 2 and 3.", `The indexes run from 0 to ${n} - 1, so the last is ${n - 1}.`));
  },
};
const c3Write: Generator = {
  id: "c3-write", skill: "C3", write: true,
  make: (rng) => {
    const list = listOf(rng, 4).sort((a, b) => a - b);
    return write(`Make a list called times that holds ${list.join(", ")}. Then store the wait between its first two items as gap, using indexes.`, {
      solution: `times = [${list.join(", ")}]\ngap = times[1] - times[0]\n`,
      tests: [
        { name: "The list is right", code: `assert times == [${list.join(", ")}]`, ask: "Are there square brackets around the numbers and commas between them?" },
        { name: "The gap is right", code: `assert gap == ${list[1]! - list[0]!}`, ask: "Which two indexes hold the first two items?" },
        { name: "It uses indexes", code: 'assert source.count("times[") >= 2', ask: "Can you take both numbers out of the list?" },
      ],
    }, hints("What are the indexes of the first two items?", "Take item 0 away from item 1.", "prices = [3, 8], then rise = prices[1] - prices[0].", `times = [${list.join(", ")}] and then gap = times[1] - times[0]. That is ${list[1]} - ${list[0]}.`));
  },
};

// C4. Loops

const c4Trace: Generator = {
  id: "c4-trace", skill: "C4",
  make: (rng) => {
    const list = Array.from({ length: 3 }, () => int(rng, 1, 9));
    const start = int(rng, 0, 1) * 10;
    const sum = list.reduce((a, b) => a + b, start);
    return num("What does this loop print at the end?", sum, "", "Write down total after each turn. What does each turn add?",
      [[list[2]!, "Does the line replace total, or add to it?"], [sum - start, "What did total hold before the loop?"], [start + list[0]!, "How many turns are there?"]],
      hints("What is total before the first turn?", "Do each turn by hand. Add n to the total you have.", "Starting at 0 with [2, 5], total is 2, then 7.", `total starts at ${start}. Adding ${list.join(", then ")} gives ${sum}.`),
      { code: `total = ${start}\nfor n in [${list.join(", ")}]:\n    total = total + n\nprint(total)` });
  },
};
const c4Range: Generator = {
  id: "c4-range", skill: "C4",
  make: (rng) => {
    const n = int(rng, 3, 9);
    return num(`What is the last number printed by: for i in range(${n}): print(i)?`, n - 1, "", "Where does range start, and how many numbers does it give?",
      [[n, "Does range include the number in its brackets?"], [n + 1, "Does range go past its number, or stop before it?"], [0, "Is that the first number, or the last?"]],
      hints("How many numbers does range give, and which is the first?", "range starts at 0 and stops before its number.", "range(3) gives 0, 1, 2.", `range(${n}) gives 0 up to ${n - 1}. That is ${n} numbers.`));
  },
};
const c4Indent: Generator = {
  id: "c4-indent", skill: "C4",
  make: (rng) => {
    const n = int(rng, 3, 7);
    const inside = rng() < 0.5;
    const [a, b] = shuffle(rng, words).slice(0, 2);
    return num(`How many times does this print "${b}"?`, inside ? n : 1, "times", "Look at the spaces before the last line. Is it part of the loop?",
      [[inside ? 1 : n, "Does that line start with four spaces?"], [2 * n, "Are you counting both words?"]],
      hints("Which lines repeat?", "Only the lines with spaces in front belong to the loop.", "A line with no spaces runs once, after the loop is over.", inside ? `The line has four spaces, so it runs on each of the ${n} turns.` : "The line has no spaces, so it waits until the loop is over. It runs 1 time."),
      { code: `for i in range(${n}):\n    print("${a}")\n${inside ? "    " : ""}print("${b}")` });
  },
};
const c4Write: Generator = {
  id: "c4-write", skill: "C4", write: true,
  make: (rng) => {
    const list = Array.from({ length: 4 }, () => int(rng, 1, 9));
    const k = int(rng, 2, 5);
    return write(`numbers is given. Make a new list called results that holds each number times ${k}. Use a loop and append.`, {
      starter: `numbers = [${list.join(", ")}]\n`,
      solution: `numbers = [${list.join(", ")}]\nresults = []\nfor number in numbers:\n    results.append(number * ${k})\n`,
      tests: [
        { name: "Every number was multiplied", code: `assert results == [${list.map((v) => v * k).join(", ")}]`, ask: "Did you start with an empty list, and add one result on each turn?" },
        { name: "It uses a loop", code: 'assert "for " in source', ask: "Which word starts a loop?" },
      ],
    }, hints("What must exist before you can append to it?", "Three lines: an empty list, the for line, and an indented append.", "For names: lengths = [], then for name in names:, then lengths.append(len(name)).", `results = [] first. Then for number in numbers: and, indented, results.append(number * ${k}).`));
  },
};

// C5. Decisions

const c5Branch: Generator = {
  id: "c5-branch", skill: "C5",
  make: (rng) => {
    const high = -int(rng, 45, 52);
    const low = high - int(rng, 6, 12);
    const v = pick(rng, [high + int(rng, 0, 4), high - int(rng, 1, 5), low, low - int(rng, 1, 9)]);
    const right = v >= high ? "spike" : v > low ? "close" : "quiet";
    return which(rng, `voltage is ${v}. What does this print?`, [right, "Which test decided it?"],
      [["spike", `Is ${v} at or above ${high}?`], ["close", v >= high ? "The first test was true. Does Python look at the second?" : `Is ${v} more than ${low}?`], ["quiet", "Did both tests fail?"], ["spike and close", "After one test passes, does Python try the others?"]],
      hints("What is the answer to the first test?", "Check the tests in order. Stop at the first that is true.", "With x = 5, \"if x > 9, elif x > 3, else\" takes the middle branch.", `Is ${v} >= ${high}? ${v >= high ? "Yes, so it prints spike and stops." : `No. Is ${v} > ${low}? ${v > low ? "Yes, so it prints close." : "No. So else prints quiet."}`}`),
      { code: `if voltage >= ${high}:\n    print("spike")\nelif voltage > ${low}:\n    print("close")\nelse:\n    print("quiet")` });
  },
};
const c5Count: Generator = {
  id: "c5-count", skill: "C5",
  make: (rng) => {
    const line = int(rng, 4, 7);
    const list = shuffle(rng, [line, line, line + 1, line + 2, line - 1, line - 2, line - 3]).slice(0, 5);
    const strict = rng() < 0.5;
    const n = list.filter((v) => (strict ? v > line : v >= line)).length;
    return num("What does this print?", n, "", `Go through the numbers one by one. Which pass the test ${strict ? ">" : ">="} ${line}?`,
      [[list.filter((v) => (strict ? v >= line : v > line)).length, `Does ${strict ? ">" : ">="} let ${line} itself in?`], [5 - n, "Are you counting the ones that pass, or the ones that fail?"], [5, "Does the adding happen on every turn?"]],
      hints(`Does ${line} itself pass this test?`, strict ? "The sign > keeps the number itself out." : "The sign >= lets the number itself in.", "In [1, 3, 5], two numbers are >= 3, but only one is > 3.", `The numbers that pass are ${list.filter((v) => (strict ? v > line : v >= line)).join(", ") || "none"}. So it prints ${n}.`),
      { code: `n = 0\nfor count in [${list.join(", ")}]:\n    if count ${strict ? ">" : ">="} ${line}:\n        n = n + 1\nprint(n)` });
  },
};
const c5Bool: Generator = {
  id: "c5-bool", skill: "C5",
  make: (rng) => {
    const [a, b] = [int(rng, 2, 9), int(rng, 2, 9)];
    const [sign, f] = pick(rng, [["==", a === b], [">=", a >= b], ["<", a < b], ["!=", a !== b]] as [string, boolean][]);
    return which(rng, `What does Python answer to ${a} ${sign} ${b}?`, [f ? "True" : "False", "How would you read that sign out loud?"],
      [["True", "Put the two numbers side by side. Does the sign fit them?"], ["False", "Put the two numbers side by side. Does the sign fit them?"], [String(a), "Does a comparison give back a number, or an answer to a question?"]],
      hints("What does the sign ask?", "== asks if they are the same. != asks if they differ. < means less than, and >= means more or equal.", "4 != 7 is True, because they differ.", `${a} ${sign} ${b} is ${f ? "True" : "False"}.`));
  },
};
const c5Write: Generator = {
  id: "c5-write", skill: "C5", write: true,
  make: (rng) => {
    const line = int(rng, 10, 30);
    const v = line + pick(rng, [-3, -1, 0, 2]);
    const [hi, lo] = pick(rng, [["busy", "calm"], ["fast", "slow"], ["high", "low"]]) as [string, string];
    return write(`rate is given. Store "${hi}" under label if rate is ${line} or more. Otherwise, store "${lo}".`, {
      starter: `rate = ${v}\n`, solution: `rate = ${v}\nif rate >= ${line}:\n    label = "${hi}"\nelse:\n    label = "${lo}"\n`,
      tests: [
        { name: `At ${v}, the label is right`, code: `assert label == "${v >= line ? hi : lo}"`, ask: "Is the word in quotes, and stored under label?" },
        { name: "Other rates work too", code: `for r, want in [(${line}, "${hi}"), (${line - 1}, "${lo}"), (${line + 5}, "${hi}")]:\n    s = {}\n    exec(source.replace("rate = ${v}", f"rate = {r}", 1), s)\n    assert s["label"] == want`, ask: `What does it store when the rate is exactly ${line}?` },
      ],
    }, hints("What question decides between the two words?", "An if line with a colon, an indented line, else: and one more indented line.", "if age >= 18: with ticket = \"adult\" below it. Then else: with ticket = \"child\".", `if rate >= ${line}: then label = "${hi}", indented. Then else: and label = "${lo}", indented.`));
  },
};

// C6. Functions

const c6Call: Generator = {
  id: "c6-call", skill: "C6",
  make: (rng) => {
    const [k, a, b] = [int(rng, 2, 5), int(rng, 2, 9), int(rng, 2, 9)];
    return num("What does this print?", k * a + b, "", "Which number goes in as n, and which as extra?",
      [[k * b + a, "In which order do the inputs arrive?"], [k * (a + b), "What does the function do first?"], [a + b, "Did you use the number inside the function?"]],
      hints("What are n and extra when the function runs?", "The first input goes to the first name, and the second to the second.", "def f(a, b): return a - b. Then f(9, 4) is 5.", `n is ${a} and extra is ${b}. ${k} × ${a} + ${b} = ${k * a + b}.`),
      { code: `def scale(n, extra):\n    return ${k} * n + extra\n\nprint(scale(${a}, ${b}))` });
  },
};
const c6Nested: Generator = {
  id: "c6-nested", skill: "C6",
  make: (rng) => {
    const [k, a] = [int(rng, 2, 9), int(rng, 1, 20)];
    return num("What does this print?", a + 2 * k, "", "Start with the inner brackets. What comes out, and where does it go?",
      [[a + k, "That is what the inner one gives. What does the outer one do with it?"], [a, "Does the function change its input?"], [2 * (a + k), "Does the outer one double, or add?"]],
      hints("Which of the two runs first?", "Work out the inner one. Send its answer into the outer one.", "If up(n) adds 1, then up(up(5)) is up(6), which is 7.", `The inner one gives ${a} + ${k} = ${a + k}. The outer one gives ${a + k} + ${k} = ${a + 2 * k}.`),
      { code: `def push(v):\n    return v + ${k}\n\nprint(push(push(${a})))` });
  },
};
const c6Return: Generator = {
  id: "c6-return", skill: "C6",
  make: (rng) => {
    const [a, b] = [int(rng, 2, 9), int(rng, 2, 9)];
    const kind = pick(rng, ["no call", "no return", "fine"] as const);
    const code = `def add(a, b):\n    ${kind === "no return" ? "total = a + b" : "return a + b"}\n\n${kind === "no call" ? "" : `print(add(${a}, ${b}))`}`.trimEnd();
    const right = kind === "no call" ? "Nothing" : kind === "no return" ? "None" : String(a + b);
    return which(rng, "What does this program print?", [right, kind === "fine" ? "What would happen without the word return?" : "What would you add, to get the sum?"],
      [["Nothing", "Is there a line outside the function that prints?"], ["None", "None means nothing was handed back. Does this function hand something back?"], [String(a + b), kind === "no call" ? "Does any line use the function?" : "Does the sum ever leave the function?"]],
      hints("Is the function used? And does it hand back an answer?", "Look for two things: a line that uses add, and the word return.", "def f(): x = 1. Then print(f()) shows None, because nothing is handed back.",
        kind === "no call" ? "The function is defined, but no line uses it. So nothing is printed." : kind === "no return" ? "The sum is stored inside, but never returned. Python shows None, which means no value." : `The function returns ${a} + ${b}, so it prints ${a + b}.`), { code });
  },
};
const c6Write: Generator = {
  id: "c6-write", skill: "C6", write: true,
  make: (rng) => {
    const [name, inputs, words2, body, tests] = pick(rng, [
      ["climb", "rest, threshold", "takes rest and threshold, and returns threshold minus rest", "threshold - rest", [["-70, -50", 20], ["-65, -52", 13]]],
      ["to_ms", "seconds", "takes seconds and returns the same time in milliseconds", "seconds * 1000", [["2", 2000], ["0.5", 500]]],
      ["wait", "first, second", "takes two spike times, first and second, and returns the wait between them", "second - first", [["20, 25", 5], ["3, 40", 37]]],
      ["middle", "low, high", "takes low and high, and returns the number halfway between them", "(low + high) / 2", [["2, 8", 5], ["-70, -50", -60]]],
      ["rate", "count, seconds", "takes count and seconds, and returns count divided by seconds", "count / seconds", [["30, 2", 15], ["9, 3", 3]]],
    ] as [string, string, string, string, [string, number][]][]);
    return write(`Write a function called ${name}. It ${words2}.`, {
      solution: `def ${name}(${inputs}):\n    return ${body}\n`,
      tests: tests.map(([args, want]) => ({ name: `${name}(${args}) gives ${want}`, code: `assert abs(${name}(${args}) - ${want}) < 1e-9`, ask: "Work this one out by hand. What does your function do differently?" })),
    }, hints("What goes in, and what should come back?", "Two lines: def with the name, the inputs and a colon. Then an indented return.", "def area(width, height): and below it return width * height.", `def ${name}(${inputs}): and, indented below it, return ${body}.`));
  },
};

// C7. Drawing

const c7Which: Generator = {
  id: "c7-which", skill: "C7",
  make: (rng) => {
    const [what, right, why] = pick(rng, [
      ["how a voltage changes over 100 milliseconds", "A line", "One value follows another in time, so join them with a line."],
      ["how 500 waits between spikes are spread out", "A histogram", "You want to see how many waits are short and how many are long. Bars that count do that."],
      ["how a neuron's rate rises as the push grows", "A line", "One number depends on another, so a line shows the climb."],
      ["how many neurons fire slowly, and how many fire fast", "A histogram", "You are counting how many fall in each stretch, so use a histogram."],
      ["how a mouse's weight changes from week to week", "A line", "The weeks come in order, so a line shows the change."],
      ["whether most reaction times are short or long", "A histogram", "You want to see where the values pile up. A histogram counts them."],
    ] as [string, string, string][]);
    return which(rng, `You want to show ${what}. What do you draw?`, [right, "What would you write on each axis?"],
      [["A line", "Do these values follow one another in order?"], ["A histogram", "Are you counting how many values fall in each stretch?"], ["Neither. Print the numbers", "Could a friend see the pattern in a long list?"]],
      hints("Is it about a change, or about how many?", "A line shows change. A histogram counts how many values fall where.", "Temperature through the day is a line. The ages of everyone in a town make a histogram.", why));
  },
};
const c7Bins: Generator = {
  id: "c7-bins", skill: "C7",
  make: (rng) => {
    const list = Array.from({ length: 9 }, () => int(rng, 0, 39)).map((v) => (v % 10 === 0 ? v + 1 : v));
    const bin = int(rng, 0, 3);
    const n = list.filter((v) => Math.floor(v / 10) === bin).length;
    return num(`The waits are ${list.join(", ")}. A histogram has bins 0 to 10, 10 to 20, 20 to 30 and 30 to 40. How tall is the bar from ${bin * 10} to ${bin * 10 + 10}?`, n, "", "A bar's height is a count. How many waits fall in that stretch?",
      [[list.filter((v) => Math.floor(v / 10) === bin).reduce((a, b) => a + b, 0), "Does a bar add the waits, or count them?"], [9, "Do all the waits fall in this bin?"], [n + 1, "Count once more. Is one of them outside the stretch?"]],
      hints("What does the height of a bar count?", `Look for waits between ${bin * 10} and ${bin * 10 + 10}.`, "For 3, 5, 12 and 18, the bar from 10 to 20 has a height of 2.", `The waits in that stretch are: ${list.filter((v) => Math.floor(v / 10) === bin).join(", ") || "none"}. So the height is ${n}.`));
  },
};
const c7Order: Generator = {
  id: "c7-order", skill: "C7",
  make: (rng) => {
    const [flat, up, a, b] = pick(rng, [["time", "voltage", "times", "voltages"], ["push", "firing rate", "pushes", "rates"], ["week", "weight", "weeks", "weights"], ["age", "height", "ages", "heights"]]) as [string, string, string, string];
    const label = rng() < 0.5;
    return label
      ? which(rng, `Your graph has ${flat} along the bottom. Which line names that axis?`, [`plt.xlabel("${flat}")`, "And which one names the other axis?"],
          [[`plt.ylabel("${flat}")`, "Which axis is called y: the flat one, or the upright one?"], [`plt.title("${flat}")`, "Does a title sit beside an axis?"], [`print("${flat}")`, "Would that put the word on the graph?"]],
          hints("Is the bottom axis called x or y?", "x runs along the bottom, and y goes up the side.", "For days along the bottom: plt.xlabel(\"Day\").", `The bottom axis is x. So it is plt.xlabel("${flat}").`))
      : which(rng, `You want ${flat} along the bottom and ${up} up the side. Which line draws it?`, [`plt.plot(${a}, ${b})`, "What would you see if the two were swapped?"],
          [[`plt.plot(${b}, ${a})`, "Which of the two goes along the bottom?"], [`plt.hist(${a}, ${b})`, "Does a histogram join points with a line?"], [`plt.plot(${b})`, "Where would Python find the positions along the bottom?"]],
          hints("Which list does plt.plot want first?", "The flat positions come first, then the heights.", "For sales by day: plt.plot(days, sales).", `${flat} is flat, so ${a} comes first: plt.plot(${a}, ${b}).`));
  },
};
const c7Write: Generator = {
  id: "c7-write", skill: "C7", write: true,
  make: (rng) => {
    const rest = -int(rng, 65, 75);
    const heights = [rest, rest + int(rng, 5, 8), rest + int(rng, 9, 12), rest + int(rng, 13, 16)];
    return write("Draw voltages against times as a line. Name the x axis \"Time (ms)\" and the y axis \"Voltage (mV)\".", {
      packages: ["matplotlib"],
      starter: `import matplotlib.pyplot as plt\ntimes = [0, 5, 10, 15]\nvoltages = [${heights.join(", ")}]\n`,
      solution: `import matplotlib.pyplot as plt\ntimes = [0, 5, 10, 15]\nvoltages = [${heights.join(", ")}]\nplt.plot(times, voltages)\nplt.xlabel("Time (ms)")\nplt.ylabel("Voltage (mV)")\n`,
      tests: [
        { name: "The line is right", code: "import matplotlib.pyplot as plt\nline = plt.gca().lines[0]\nassert list(line.get_xdata()) == times and list(line.get_ydata()) == voltages", ask: "Which list goes first in plt.plot?" },
        { name: "Both axes have their names", code: 'import matplotlib.pyplot as plt\nassert plt.gca().get_xlabel() == "Time (ms)" and plt.gca().get_ylabel() == "Voltage (mV)"', ask: "Do both names match exactly, with their units?" },
      ],
    }, hints("Which three commands do you need?", "One draws the line, and two name the axes.", "plt.plot(days, sales), plt.xlabel(\"Day\"), plt.ylabel(\"Sales\").", "plt.plot(times, voltages), then plt.xlabel(\"Time (ms)\"), then plt.ylabel(\"Voltage (mV)\")."));
  },
};

export const practice: Generator[] = [
  c1Error, c1Output, c1Message, c1Write,
  c2Trace, c2Self, c2Format, c2Write,
  c3Index, c3Last, c3Length, c3Write,
  c4Trace, c4Range, c4Indent, c4Write,
  c5Branch, c5Count, c5Bool, c5Write,
  c6Call, c6Nested, c6Return, c6Write,
  c7Which, c7Bins, c7Order, c7Write,
];
