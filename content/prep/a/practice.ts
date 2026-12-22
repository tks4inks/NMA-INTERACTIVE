import { choice, distinct, stepped, type Exercise, type Figure, type Generator } from "../../../src/engine/practice";
import { int, pick, shuffle, type Rng } from "../../../src/engine/random";
import type { Hints } from "../../../src/engine/schema";
import { rateAt } from "../../../src/labs/tilted-stripes/sim";
import { seenAt } from "../../../src/labs/faint-pictures/sim";

type Item = { prompt: string; right: [text: string, ask: string]; wrong: [text: string, ask: string][]; why: string };

/** One task from a list of situations. Hints are shared, and the walkthrough belongs to the item. */
function fromBank(rng: Rng, items: Item[], hints: Omit<Hints, "walkthrough">): Exercise {
  const item = pick(rng, items);
  const option = ([text, ask]: [string, string]) => ({ text, ask });
  return {
    prompt: item.prompt,
    answer: choice(rng, option(item.right), item.wrong.map(option)),
    hints: { ...hints, walkthrough: item.why },
  };
}

// A1. Levels

const levels = ["Molecule", "Cell", "Circuit", "Brain", "Behaviour"] as const;
type Level = (typeof levels)[number];
const shows: Record<Level, string> = {
  Molecule: "tiny parts inside a cell",
  Cell: "one neuron",
  Circuit: "a group of connected neurons",
  Brain: "whole brain areas",
  Behaviour: "what the animal does",
};
const levelQuestions: [string, Level][] = [
  ["Which part of the cell wall does this medicine stick to?", "Molecule"],
  ["What shape is the gate that lets salt into a neuron?", "Molecule"],
  ["How many spikes does this one neuron fire in a second?", "Cell"],
  ["How long are the branches of this neuron?", "Cell"],
  ["How do these fifty connected neurons take turns firing?", "Circuit"],
  ["What happens to a group's rhythm if two of its neurons are disconnected?", "Circuit"],
  ["Which area works harder when someone hears music?", "Brain"],
  ["Are the front and back of the brain active at the same time?", "Brain"],
  ["How often does the mouse turn the wheel the correct way?", "Behaviour"],
  ["Do people press the button faster after coffee?", "Behaviour"],
];

const a1Match: Generator = {
  id: "a1-match", skill: "A1",
  make: (rng) => {
    const [question, level] = pick(rng, levelQuestions);
    const others = shuffle(rng, levels.filter((l) => l !== level)).slice(0, 3);
    return {
      prompt: `A teammate asks: "${question}" Which level fits?`,
      answer: choice(rng, { text: level, ask: "Which words in the question gave it away?" },
        others.map((l) => ({ text: l, ask: `That level shows ${shows[l]}. Is that what the question is about?` }))),
      hints: {
        nudge: "What is the question about: a tiny part, one neuron, a group, a brain area or an action?",
        pointer: "Find the thing the question names. Ignore everything else for a moment.",
        similar: "\"How heavy is one brick?\" fits the brick. \"Which street is busiest?\" fits the city.",
        walkthrough: `The question is about ${shows[level]}. That is the ${level.toLowerCase()} level.`,
      },
    };
  },
};

const a1Zoom: Generator = {
  id: "a1-zoom", skill: "A1",
  make: (rng) => {
    const out = rng() < 0.5;
    const from = int(rng, out ? 0 : 1, out ? 3 : 4);
    const to = levels[from + (out ? 1 : -1)]!;
    const start = levels[from]!;
    const others = shuffle(rng, levels.filter((l) => l !== to && l !== start)).slice(0, 2);
    return {
      prompt: `You are looking at the ${start.toLowerCase()} level. You zoom ${out ? "out" : "in"} one step. Where are you?`,
      answer: choice(rng, { text: to, ask: `What could you see here that you couldn't see at the ${start.toLowerCase()} level?` },
        others.map((l) => ({ text: l, ask: `Is ${l.toLowerCase()} right next to ${start.toLowerCase()}, or is something in between?` }))),
      hints: {
        nudge: "Does zooming out show you bigger things or smaller things?",
        pointer: "The order from small to big is molecule, cell, circuit, brain, behaviour.",
        similar: "From a street, zooming out one step shows the town. Zooming in one step shows a house.",
        walkthrough: `From small to big: molecule, cell, circuit, brain, behaviour. One step ${out ? "out" : "in"} from ${start.toLowerCase()} is ${to.toLowerCase()}.`,
      },
    };
  },
};

const a1Mismatch: Generator = {
  id: "a1-mismatch", skill: "A1",
  make: (rng) => fromBank(rng, [
    { prompt: "A team wants to know if a mouse can learn a maze. Your assistant measures one neuron in a dish. What is missing?",
      right: ["A mouse, trying a maze", "What would you count, to show that it learned?"],
      wrong: [["A stronger microscope", "Would a closer look at the dish show you a maze?"], ["More neurons in the dish", "Could a thousand cells in a dish walk through a maze?"]],
      why: "Learning a maze is something an animal does. That is behaviour, so you need to watch a mouse." },
    { prompt: "A team wants to know which gate a poison blocks. Your assistant films the animal walking. What is the problem?",
      right: ["The view is too wide to see a gate", "Which level would you move to?"],
      wrong: [["The film is too short", "Would a longer film make a tiny gate visible?"], ["Nothing. The walk will show it", "The walk may change. Would it tell you which gate was blocked?"]],
      why: "A gate in a cell wall is a molecule. Watching the animal walk is too far out to see it." },
    { prompt: "A team wants to know how linked neurons share a rhythm. Your assistant records one of them very carefully. What is missing?",
      right: ["The other neurons in the group", "What could you compare if you had two at once?"],
      wrong: [["A cleaner recording of that neuron", "Can one drummer show you how a band stays together?"], ["A picture of the whole brain", "Could you pick out these few neurons from that far away?"]],
      why: "A shared rhythm belongs to a group. One neuron, however well you hear it, can't show it. You need the circuit." },
    { prompt: "Brain cells use a chemical to talk. A medicine changes it, and mice then sleep more. How many levels does this story touch?",
      right: ["Several. A tiny change can spread upwards", "Which steps lie between the chemical and the sleep?"],
      wrong: [["Only one: the chemical", "Where in the story does the mouse fall asleep?"], ["Only one: the sleep", "What did the medicine change first?"]],
      why: "The chemical is a molecule and sleep is behaviour. Cells, circuits and the brain lie in between. Levels are linked." },
  ], {
    nudge: "What does the team want to know, and could this method ever show it?",
    pointer: "Name the level of the question. Then name the level of the method. Compare the two.",
    similar: "To learn if a town floods, someone studies one raindrop. The question is about a town, so the view is too close.",
  }),
};

// A2. Spikes

const a2Climb: Generator = {
  id: "a2-climb", skill: "A2",
  make: (rng) => {
    const rest = stepped(rng, 65, 80, 1);
    const line = stepped(rng, 45, 58, 1);
    const gap = rest - line;
    return {
      prompt: `A neuron rests at -${rest} millivolts. Its threshold is -${line}. How many millivolts must it climb to fire?`,
      answer: { kind: "number", value: gap, tolerance: 0, unit: "millivolts", ask: "Picture a thermometer below zero. How far apart are the two marks?",
        slips: [
          { value: rest + line, ask: "You added them. Both marks are on the same side of zero, so how far apart are they?" },
          { value: -gap, ask: "The size is right. Is the neuron climbing or falling?" },
          { value: line, ask: "That is how far the threshold is from zero. Where does the neuron start?" },
        ] },
      hints: {
        nudge: "If it is 10 below zero and warms up to 4 below, how much warmer is it?",
        pointer: "Both numbers are below zero. Count the steps from the lower one up to the higher one.",
        similar: "From -90 up to -60 is 30 steps, because 90 - 60 = 30.",
        walkthrough: `It starts ${rest} below zero and must reach ${line} below zero. ${rest} - ${line} = ${gap}, so it climbs ${gap} millivolts.`,
      },
    };
  },
};

function traceFigure(rng: Rng): { figure: Figure; spikes: number; misses: number } {
  const spikes = int(rng, 2, 6);
  const misses = int(rng, 1, 3);
  const events = shuffle(rng, [...Array<boolean>(spikes).fill(true), ...Array<boolean>(misses).fill(false)]);
  const width = 100 / (events.length + 1);
  const points: [number, number][] = [[0, -70]];
  events.forEach((fires, i) => {
    const x = (i + 1) * width;
    if (fires) points.push([x - 5, -70], [x - 1, -50], [x, 30], [x + 1, -75], [x + 4, -70]);
    else points.push([x - 5, -70], [x, -56 - int(rng, 0, 4)], [x + 4, -70]);
  });
  points.push([100, -70]);
  return {
    spikes, misses,
    figure: {
      summary: `A voltage trace over 100 milliseconds. ${events.map((e, i) => `Bump ${i + 1} ${e ? "crosses the dashed line and shoots up to 30" : "stops below the dashed line"}`).join(". ")}.`,
      points,
      x: { label: "Time (milliseconds)", min: 0, max: 100, ticks: [0, 50, 100] },
      y: { label: "Voltage (millivolts)", min: -90, max: 40, ticks: [-70, 0, 30] },
      line: { y: -50, label: "threshold" },
    },
  };
}

const a2Count: Generator = {
  id: "a2-count", skill: "A2",
  make: (rng) => {
    const { figure, spikes, misses } = traceFigure(rng);
    return {
      prompt: "Here is a neuron's voltage. How many spikes did it fire?",
      figure,
      answer: { kind: "number", value: spikes, tolerance: 0, unit: "spikes", ask: "Go from left to right. How many times does the trace shoot past the dashed line?",
        slips: [
          { value: spikes + misses, ask: "That counts every bump. Did all of them reach the dashed line?" },
          ...(misses === spikes ? [] : [{ value: misses, ask: "Those bumps stopped short. Did they become spikes?" }]),
        ] },
      hints: {
        nudge: "What must the voltage reach before the neuron fires?",
        pointer: "Follow the dashed line. Count only the places where the trace shoots through it.",
        similar: "If a trace has five bumps and two stop below the line, it has three spikes.",
        walkthrough: `There are ${spikes + misses} bumps. ${misses} of them stop${misses === 1 ? "s" : ""} below the threshold. The other ${spikes} are spikes.`,
      },
    };
  },
};

const a2Reach: Generator = {
  id: "a2-reach", skill: "A2",
  make: (rng) => {
    const line = stepped(rng, 45, 58, 1);
    const fires = rng() < 0.5;
    const off = int(rng, 1, 6);
    const reached = fires ? line - off : line + off;
    const yes = { text: "One full-size spike", ask: fires ? "How would its height change if the push were stronger?" : "Is the peak above the threshold, or below it?" };
    const no = { text: "No spike, and it drifts back to rest", ask: fires ? "Is the peak above the threshold, or below it?" : "What if two pushes this size arrived together?" };
    return {
      prompt: `A neuron's threshold is -${line} millivolts. A short push would take its voltage to -${reached}. What happens?`,
      answer: choice(rng, fires ? yes : no, [
        fires ? no : yes,
        { text: "A small spike", ask: "In the lab, did you ever see a spike of half the usual height?" },
      ]),
      hints: {
        nudge: "Which of the two numbers is higher up the meter?",
        pointer: "With numbers below zero, the one closer to zero is higher.",
        similar: "A threshold of -50 and a push to -48: that is above the line, so it fires. A push to -53 would fall short.",
        walkthrough: `-${reached} is ${fires ? "above" : "below"} -${line}, so the voltage ${fires ? "reaches the line and the neuron fires one full spike" : "never reaches the line, and it leaks back to rest"}.`,
      },
    };
  },
};

// A3. Messages

const a3Which: Generator = {
  id: "a3-which", skill: "A3",
  make: (rng) => {
    const up = rng() < 0.5;
    const from = int(rng, 66, 74);
    const by = int(rng, 2, 6);
    const to = up ? from - by : from + by;
    const go = { text: "Excitation, a go message", ask: up ? "Did it push hard enough to cause a spike by itself, with a threshold of -50?" : "Did the voltage move closer to zero, or further away?" };
    const stop = { text: "Inhibition, a stop message", ask: up ? "Did the voltage move closer to the threshold, or further away?" : "What will the next go message have to overcome?" };
    return {
      prompt: `A message arrives, and a neuron's voltage moves from -${from} to -${to}. Its threshold is -50. Which kind of message was it?`,
      answer: choice(rng, up ? go : stop, [up ? stop : go, { text: "A spike", ask: "How high does the voltage go during a spike?" }]),
      hints: {
        nudge: "Did the voltage move towards the threshold, or away from it?",
        pointer: "The threshold is -50. Work out how far away the voltage was before and after.",
        similar: "From -80 to -77 is 3 closer to -50, so that message was a push towards firing.",
        walkthrough: `It was ${from - 50} below the threshold, and then ${to - 50} below it. It moved ${up ? "closer, so this was excitation" : "further away, so this was inhibition"}.`,
      },
    };
  },
};

const a3Sum: Generator = {
  id: "a3-sum", skill: "A3",
  make: (rng) => {
    const go = int(rng, 5, 9);
    const stop = int(rng, 1, 4);
    const up = int(rng, 3, 5);
    const down = 2;
    const net = go * up - stop * down;
    return {
      prompt: `At the same moment, a neuron gets ${go} go messages and ${stop} stop message${stop === 1 ? "" : "s"}. Each go adds ${up} millivolts. Each stop takes away ${down}. By how much does its voltage rise?`,
      answer: { kind: "number", value: net, tolerance: 0, unit: "millivolts", ask: "Find the total push up first. Then find the total pull down. What is left?",
        slips: [
          { value: go * up + stop * down, ask: "You added the stop messages. Which way do they move the voltage?" },
          { value: go * up, ask: "That is the push from the go messages. What did the stop messages do?" },
        ] },
      hints: {
        nudge: "What would the voltage do if only the go messages came?",
        pointer: "Work out the push up, then the pull down, then subtract.",
        similar: "10 go messages of 2, and 3 stop messages of 1: up 20, down 3, so it rises 17.",
        walkthrough: `Up: ${go} times ${up} is ${go * up}. Down: ${stop} times ${down} is ${stop * down}. ${go * up} - ${stop * down} = ${net}. Real neurons add messages less neatly than this.`,
      },
    };
  },
};

const a3Story: Generator = {
  id: "a3-story", skill: "A3",
  make: (rng) => fromBank(rng, [
    { prompt: "A spike reaches the end of a neuron, at a synapse that uses a chemical. What happens next?",
      right: ["The chemical is released into the gap", "Where does it go from there?"],
      wrong: [["The spike jumps across the gap", "If the spike itself crossed, what would the chemical be for?"], ["The next neuron fires straight away", "What has to reach the next neuron first?"]],
      why: "The spike makes the neuron release its chemical. The chemical crosses the gap, and then the next neuron's voltage changes." },
    { prompt: "A poison stops the chemical from leaving the first neuron. The first neuron still fires. What does the next one get?",
      right: ["No message from this synapse", "Could it still fire because of other neurons?"],
      wrong: [["The same message as before", "What carried the message across the gap?"], ["A stronger message", "If nothing crosses the gap, what could be stronger?"]],
      why: "The chemical carries the message. If it never leaves, nothing crosses this gap, even though the first neuron still fires." },
    { prompt: "A neuron gets a go message and still doesn't fire. Which explanation fits best?",
      right: ["One push was not enough to reach the threshold", "How could several neurons solve that together?"],
      wrong: [["The message must have been a stop message", "Can a push be real and still be too small?"], ["The neuron is broken", "Did your lab neuron fire at every small push?"]],
      why: "A go message raises the voltage a little. The neuron fires only at the threshold, and that often takes many messages together." },
    { prompt: "Stop messages to a group of neurons are removed. The go messages stay the same. What would you expect?",
      right: ["More spikes", "What could go wrong if this happened across a whole brain?"],
      wrong: [["Fewer spikes", "What were the stop messages holding back?"], ["No change, because the go messages are the same", "In the lab, did the spike count depend on the go slider alone?"]],
      why: "Stop messages were holding the voltage down. Without them, the same go messages reach the threshold more often." },
    { prompt: "Your arm bends. One muscle pulls, and the opposite one relaxes. What do stop messages do here?",
      right: ["They quiet the neurons of the opposite muscle", "What would your arm do if both muscles pulled at once?"],
      wrong: [["Nothing. Movement only needs go messages", "What would the opposite muscle do if nothing told it to relax?"], ["They damage the opposite muscle", "Can you straighten your arm again a moment later?"]],
      why: "To bend smoothly, the opposite muscle must relax. Stop messages quiet the neurons that would make it pull." },
  ], {
    nudge: "What carries the message, and which way does it move the voltage?",
    pointer: "Follow it step by step: a spike, a chemical, the gap, then a change in voltage.",
    similar: "You post a letter, a van carries it, and your friend reads it. If the van never leaves, your friend gets nothing.",
  }),
};

// A4. Behaviour

const a4Percent: Generator = {
  id: "a4-percent", skill: "A4",
  make: (rng) => {
    const tries = pick(rng, [10, 20, 25, 50]);
    let yes = int(rng, 2, tries - 1);
    if (yes * 2 === tries) yes += 1;
    const per = 100 / tries;
    return {
      prompt: `A faint picture is shown ${tries} times. The viewer says yes ${yes} times. What percentage is that?`,
      answer: { kind: "number", value: yes * per, tolerance: 0, unit: "%", ask: `If all ${tries} were yes, that would be 100%. How much is each yes worth?`,
        slips: distinct(yes * per, [
          { value: yes, ask: `That is the count. What would it be if there had been 100 tries instead of ${tries}?` },
          { value: (tries - yes) * per, ask: "That is how often the viewer missed it. How often was it seen?" },
        ]) },
      hints: {
        nudge: `How many groups of ${tries} fit into 100?`,
        pointer: "A percentage means \"out of 100\". Find what one yes is worth, then multiply.",
        similar: "3 out of 5: each one is worth 20, because 100 divided by 5 is 20. So 3 of them make 60%.",
        walkthrough: `100 divided by ${tries} is ${per}, so each yes is worth ${per}%. Then ${yes} times ${per} is ${yes * per}%.`,
      },
    };
  },
};

const a4Read: Generator = {
  id: "a4-read", skill: "A4",
  make: (rng) => {
    const middle = pick(rng, [3, 4, 5, 6, 7]);
    const at = pick(rng, [2, 4, 6, 8]);
    const value = Math.round(seenAt(at, middle) * 100);
    const points = Array.from({ length: 41 }, (_, i): [number, number] => [i / 4, seenAt(i / 4, middle) * 100]);
    return {
      prompt: `About how often is a picture with ${at}% contrast seen? Read it from the curve.`,
      figure: {
        summary: `A curve that climbs from left to right. ${[0, 2, 4, 6, 8, 10].map((x) => `At ${x}% contrast, seen ${Math.round(seenAt(x, middle) * 100)}% of the time`).join(". ")}.`,
        points,
        x: { label: "Contrast (%)", min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
        y: { label: "Seen (% of tries)", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] },
      },
      answer: { kind: "number", value, tolerance: 8, unit: "%", ask: `Start at ${at} along the bottom. Go straight up to the curve, then straight left. Where do you land?`,
        slips: Math.abs(at - value) > 8 ? [{ value: at, ask: "That is the contrast, along the bottom. What does the side of the graph say?" }] : [] },
      hints: {
        nudge: "Which side of the graph tells you how often something was seen?",
        pointer: `Put a finger on ${at} along the bottom. Move up until you touch the curve.`,
        similar: "To read a height chart, find the age along the bottom, go up to the line, then across to the height.",
        walkthrough: `Go up from ${at} to the curve, then left to the side. You land near ${value}%. Any answer within 8 is a good reading.`,
      },
    };
  },
};

const a4Mean: Generator = {
  id: "a4-meaning", skill: "A4",
  make: (rng) => {
    const low = int(rng, 2, 4);
    const high = low + int(rng, 2, 4);
    const [a, b] = shuffle(rng, ["Mouse A", "Mouse B"]) as [string, string];
    const compare: Item = {
      prompt: `${a} notices ${low}% contrast half the time. ${b} needs ${high}% contrast for that. Who sees faint pictures better?`,
      right: [a, "Where would its curve sit: to the left, or to the right?"],
      wrong: [[b, "Which one needs a stronger picture to do equally well?"], ["They are equal, because both are at half", "Both reach half. Did they need the same picture to do it?"]],
      why: `${a} reaches the same score with a fainter picture: ${low}% instead of ${high}%. Needing less means seeing better.`,
    };
    return fromBank(rng, [
      compare, compare, compare, // its numbers change, so it comes up more often
      { prompt: "A viewer says yes to 6% of completely blank screens. What does that suggest?",
        right: ["Some yes answers are guesses or slips", "How would you use that number when you read the rest of the curve?"],
        wrong: [["The viewer can see invisible pictures", "Is there anything on a blank screen to see?"], ["The experiment is useless", "Do a few slips hide a climb from 6% to 98%?"]],
        why: "Nothing was there, so those answers can't come from seeing. People guess, slip or expect a picture. Blank screens let you measure that." },
      { prompt: "You have time for 60 tries. Which plan shows the shape of the curve best?",
        right: ["10 tries at each of 6 strengths", "What would you do next with the strengths in the middle?"],
        wrong: [["60 tries at one strength", "How many dots would your graph have?"], ["1 try at each of 60 strengths", "Can one yes or no tell you how often?"]],
        why: "You need several strengths to see a shape, and several tries at each to know how often. Ten tries at six strengths gives both." },
    ], {
      nudge: "What does the percentage count, and out of how many tries?",
      pointer: "Look at what stays the same and what differs between the choices.",
      similar: "Two people read an eye chart. One can read the smaller line, so that person sees fine detail better.",
    });
  },
};

// A5. Experiments

const steps = [
  "Ask a question", "Write down a prediction", "Design a task", "Train and record",
  "Compare the results with the prediction", "Share it and ask the next question",
];

const a5Next: Generator = {
  id: "a5-next", skill: "A5",
  make: (rng) => {
    const i = int(rng, 0, 4);
    const right = steps[i + 1]!;
    const others = shuffle(rng, steps.filter((_, j) => j !== i && j !== i + 1)).slice(0, 2);
    return {
      prompt: `In a planned experiment, your team has finished this step: "${steps[i]}". Which step comes next?`,
      answer: choice(rng, { text: right, ask: "What would go wrong if the team skipped it?" },
        others.map((s) => ({ text: s, ask: steps.indexOf(s) < i ? "Would the team already have done that?" : "Does the team have everything that step needs yet?" }))),
      hints: {
        nudge: "What does the team have now, and what is still missing before the next thing can start?",
        pointer: "Remember the order of the cards in the lab. Find this one, then look at its neighbour.",
        similar: "After buying food comes baking. Tasting has to wait, because there is nothing to taste yet.",
        walkthrough: `${steps.map((s, n) => `${n + 1}. ${s}.`).join(" ")} After "${steps[i]!.toLowerCase()}" comes "${right.toLowerCase()}".`,
      },
    };
  },
};

const a5Missing: Generator = {
  id: "a5-missing", skill: "A5",
  make: (rng) => fromBank(rng, [
    { prompt: "A team asks if mice see better in the morning. They design a task and record. Then they pick the explanation that fits best. What was missing?",
      right: ["A prediction, written before the results", "How would it have protected them from fooling themselves?"],
      wrong: [["A question", "What did the team ask at the start?"], ["A recording", "What did they do after designing the task?"]],
      why: "They asked, designed and recorded. They never said in advance what they expected, so any result could be made to fit." },
    { prompt: "A team predicts that sound helps mice choose. They record neurons while the mice sleep. What was missing?",
      right: ["A task that involves choosing", "What could the mice do that would show a choice?"],
      wrong: [["A prediction", "What did the team say about sound?"], ["More neurons", "Would more sleeping neurons show a choice?"]],
      why: "The prediction is about choosing, but sleeping mice don't choose. The team needed a task in which mice make choices." },
    { prompt: "A team asks a question, predicts, designs a task and records. Then they announce that the prediction was right. What was missing?",
      right: ["Comparing the results with the prediction", "What result would have made them say it was wrong?"],
      wrong: [["Designing a task", "Which step came before the recording?"], ["A question", "What did the team do first?"]],
      why: "Recording gives results, not answers. Someone has to compare them with the prediction before saying if it held up." },
    { prompt: "Your assistant finds a neuron that fires when the room is cold. The recording was meant to test seeing. What should come next?",
      right: ["Treat it as a new question and test it", "What would the new prediction be?"],
      wrong: [["Announce that the prediction was about cold", "Did anyone predict that before looking?"], ["Delete the recording", "Could a surprise still be a useful starting point?"]],
      why: "Surprises are useful, but they are a starting point. Turn this one into a question and a prediction, then test it with new data." },
  ], {
    nudge: "Which step would you ask to see, if you were checking this team's notebook?",
    pointer: "Tick off the steps one by one: question, prediction, task, recording, comparison.",
    similar: "Someone buys food, bakes and serves a cake, and it is salty. Nobody tasted it first. Tasting was the missing step.",
  }),
};

const a5Testable: Generator = {
  id: "a5-testable", skill: "A5",
  make: (rng) => {
    const good = pick(rng, [
      ["Mice make more mistakes when they are thirsty", "mice made the same number of mistakes, thirsty or not"],
      ["People notice a sound sooner if a light comes with it", "people were no quicker with the light"],
      ["This neuron fires more for faces than for houses", "it fired equally for both"],
      ["Mice learn the wheel faster with shorter sessions", "short sessions were no faster"],
      ["Tired people miss more faint pictures", "tired and rested people missed the same number"],
    ] as const);
    const vague = shuffle(rng, [
      ["Brains are very interesting", "What result could show that this is wrong?"],
      ["We will use the newest equipment", "That is a plan. What do you expect to find with it?"],
      ["Seeing may or may not matter", "Is there any result this would not fit?"],
      ["Neurons are important", "What would you measure to find out if this is false?"],
      ["We will study mice for two years", "That says what you will do. What do you expect to happen?"],
    ] as const).slice(0, 2);
    return {
      prompt: "Which of these could an experiment show to be wrong?",
      answer: choice(rng, { text: good[0], ask: "What would you measure to test it?" }, vague.map(([text, ask]) => ({ text, ask }))),
      hints: {
        nudge: "For each one, what would you have to see to stop believing it?",
        pointer: "Look for a statement that compares two situations and says which gives more.",
        similar: "\"Music is lovely\" can't fail. \"People run further with music than without\" can.",
        walkthrough: `"${good[0]}" would be wrong if ${good[1]}. Nothing could show that the others are wrong.`,
      },
    };
  },
};

// A6. Tools

const a6Mission: Generator = {
  id: "a6-mission", skill: "A6",
  make: (rng) => fromBank(rng, [
    { prompt: "You want the exact moments when one mouse neuron fires. Which tool fits?",
      right: ["Spike recording", "What would you not see, listening to a single cell?"],
      wrong: [["fMRI", "Can it pick out one cell, or a thousandth of a second?"], ["EEG", "It is fast. Can it tell one neuron from its neighbours?"]],
      why: "Exact moments need speed, and one neuron needs fine detail. Spike recording gives both, though it needs surgery." },
    { prompt: "A healthy volunteer hears a click. You want to know how many milliseconds later the brain reacts. Which tool fits?",
      right: ["EEG", "What would it leave blurry?"],
      wrong: [["fMRI", "It follows blood, which takes seconds. Can it time milliseconds?"], ["Spike recording", "It is fast enough. What would the volunteer have to agree to?"]],
      why: "Milliseconds rule out fMRI, and a healthy volunteer rules out surgery. EEG is fast and sits on the scalp." },
    { prompt: "You want a map of all the areas a healthy person uses while reading. Which tool fits?",
      right: ["fMRI", "What would it miss about the order in which areas switch on?"],
      wrong: [["Spike recording", "Could one thin wire map a whole brain?"], ["Calcium imaging", "Would a healthy person's neurons have been made to glow?"]],
      why: "A map of the whole brain in a healthy person needs a wide view without surgery. That is fMRI. It gives up speed." },
    { prompt: "You want to follow the same few hundred mouse neurons for three weeks. Which tool fits?",
      right: ["Calcium imaging", "What does the glow lag behind?"],
      wrong: [["EEG", "Can sensors on the scalp tell one cell from another?"], ["fMRI", "How many neurons does one dot of its picture blend together?"]],
      why: "Calcium imaging lets a microscope find the same glowing cells again, day after day. It is slower than a spike." },
    { prompt: "You want the shared hum of a small neighbourhood of neurons in a mouse. Which tool fits?",
      right: ["LFP", "Why might a group's hum be useful, if you can't hear each cell?"],
      wrong: [["fMRI", "Does it pick up an electrical hum, or blood flow?"], ["Calcium imaging", "Does it hear a hum, or film cells one by one?"]],
      why: "LFP, the local field potential, is the combined electrical activity near a thin wire. That is a neighbourhood's hum." },
    { prompt: "You want split-second timing in a healthy person, using magnetic fields. Which tool fits?",
      right: ["MEG", "Which other tool in your chart is about as fast?"],
      wrong: [["fMRI", "It uses a magnet too. Does it follow quick activity, or slow blood flow?"], ["LFP", "Where does its wire have to go?"]],
      why: "MEG picks up the tiny magnetic fields neurons make, from outside the head, in thousandths of a second." },
  ], {
    nudge: "How fast, how fine, and is surgery possible?",
    pointer: "Rule tools out one at a time. Start with surgery, then speed, then detail.",
    similar: "To film a hummingbird's wings you need a fast camera. To map a forest you need a high one. Few cameras do both.",
  }),
};

const a6Speed: Generator = {
  id: "a6-speed", skill: "A6",
  make: (rng) => {
    const [tool, every, blur] = pick(rng, [["An fMRI scanner", 2000, 1], ["A slow microscope", 500, 1], ["A fast microscope", 100, 1], ["An EEG recorder", 1, 0], ["A spike recorder", 0.05, 0]] as const);
    const event = pick(rng, blur ? [1, 5, 20] : [10, 40, 100]);
    const can = event > every;
    const yes = { text: "Yes, it takes several looks while the event lasts", ask: can ? "Is speed the only thing you would check?" : "Does the event last longer than the wait between looks?" };
    const no = { text: "No, the event is over between two looks", ask: can ? "How many looks does it take before the event ends?" : "What could the tool still tell you, over a longer time?" };
    return {
      prompt: `${tool} takes one look every ${every} milliseconds. An event lasts ${event} millisecond${event === 1 ? "" : "s"}. Can the tool show how the event unfolds?`,
      answer: choice(rng, can ? yes : no, [can ? no : yes]),
      hints: {
        nudge: "Which is longer: the event, or the wait between two looks?",
        pointer: "Compare the two numbers of milliseconds.",
        similar: "A camera takes a photo every 10 seconds. A sneeze lasts 1 second. Most sneezes fall between photos.",
        walkthrough: `The event lasts ${event} and the wait is ${every}. ${can ? "The tool looks many times while the event is happening, so it can follow it." : "The event is shorter than the wait, so it is usually over before the next look."}`,
      },
    };
  },
};

const a6Trade: Generator = {
  id: "a6-trade", skill: "A6",
  make: (rng) => fromBank(rng, [
    { prompt: "Your assistant moves from spike recording to fMRI. What does the team gain and lose?",
      right: ["Gains a view of the whole brain, loses speed and fine detail", "For which question would that be a good swap?"],
      wrong: [["Gains speed, loses the wide view", "Which follows blood, and which follows spikes?"], ["Gains everything, because fMRI is bigger", "Can fMRI pick out one neuron?"]],
      why: "Spike recording is fast and fine but covers few cells. fMRI covers the whole brain without surgery, but it is slow and blends cells." },
    { prompt: "An fMRI picture shows an area lighting up. What did the scanner follow?",
      right: ["Changes in blood flow", "Why does blood tell you something about neurons?"],
      wrong: [["Single spikes", "Is a spike slow enough for a scanner that looks every second or two?"], ["Thoughts", "What inside the body could a magnet pick up?"]],
      why: "Busy areas get more blood a few seconds later. fMRI follows that change, so it is a sign of activity, not the spikes." },
    { prompt: "Why can EEG not tell you exactly which neuron was active?",
      right: ["It adds up huge numbers of neurons through the skull", "What is it good at instead?"],
      wrong: [["It is too slow", "Does EEG look every second, or every millisecond?"], ["It only works on mice", "Where are EEG sensors placed?"]],
      why: "EEG sensors sit on the scalp. Each picks up a blend of many neurons, blurred by the skull. It is fast but not sharp." },
    { prompt: "A patient already needs brain surgery and agrees to a recording. What becomes possible?",
      right: ["Recording spikes from a person, which is rare", "Why should you be careful about applying the result to everyone?"],
      wrong: [["Nothing new, because tools only work on mice", "Do people's neurons fire spikes too?"], ["Recording every neuron in the brain at once", "How many cells can a few thin wires reach?"]],
      why: "Spike recording needs a wire in the brain. A patient who needs surgery anyway can agree to it. Then a few human neurons can be heard." },
    { prompt: "Your assistant wants one tool with perfect speed, perfect detail and no surgery. What is the honest reply?",
      right: ["No tool today does all three, so choose by the question", "Which of the three does your question need most?"],
      wrong: [["Buy the most expensive one", "Would a higher price remove the skull from the way?"], ["Use fMRI, because it needs no surgery", "Which two of the three would you still be missing?"]],
      why: "Every tool gives something up. Start with the question and decide which loss you can live with." },
  ], {
    nudge: "What does this tool pick up, and from where?",
    pointer: "Think about where it sits: inside the brain, on the scalp or around the head.",
    similar: "A roof microphone hears the whole crowd but no single voice. A microphone in one hand hears one voice but no crowd.",
  }),
};

// A7. Tuning

const tiltFigure = (peak: number, summary: string): Figure => ({
  summary,
  points: Array.from({ length: 61 }, (_, i): [number, number] => [i * 3, rateAt(i * 3, peak)]),
  x: { label: "Tilt of the stripes (degrees)", min: 0, max: 180, ticks: [0, 30, 60, 90, 120, 150, 180] },
  y: { label: "Spikes per second", min: 0, max: 45, ticks: [0, 10, 20, 30, 40] },
});

const a7Peak: Generator = {
  id: "a7-peak", skill: "A7",
  make: (rng) => {
    const peak = stepped(rng, 40, 140, 5);
    const top = Math.round(rateAt(peak, peak));
    return {
      prompt: "Here is a neuron's tuning curve. Which tilt does it answer most?",
      figure: tiltFigure(peak, `A curve with one hill. It is highest at ${peak} degrees and falls away evenly on both sides.`),
      answer: { kind: "number", value: peak, tolerance: 7, unit: "degrees", ask: "Find the top of the hill. What is directly below it?",
        slips: Math.abs(top - peak) > 7 ? [{ value: top, ask: "That is how many spikes it fires at the top. Which tilt is below the top?" }] : [] },
      hints: {
        nudge: "Where is the hill highest?",
        pointer: "Put a finger on the top of the hill. Move straight down to the bottom edge.",
        similar: "If a hill's top sits above the 20 mark, the answer is 20, however tall the hill is.",
        walkthrough: `The top of the hill is above ${peak} on the bottom edge. The neuron fires most at ${peak} degrees. Any answer within 7 is a good reading.`,
      },
    };
  },
};

const a7Table: Generator = {
  id: "a7-table", skill: "A7",
  make: (rng) => {
    const tilts = [0, 30, 60, 90, 120, 150];
    const best = int(rng, 0, 4); // never the largest tilt, so picking that is a visible slip
    const counts = tilts.map((_, i) => Math.max(2, 38 - 9 * Math.abs(i - best) - int(rng, 0, 4)));
    const rows = tilts.map((t, i) => `${t} degrees: ${counts[i]}`).join(", ");
    const wrong = shuffle(rng, tilts.filter((_, i) => i !== best && i !== 5)).slice(0, 2);
    return {
      prompt: `You count spikes for six tilts. ${rows}. Which tilt is closest to this neuron's favourite?`,
      answer: choice(rng, { text: `${tilts[best]} degrees`, ask: "Which tilts would you test next, to pin it down?" }, [
        { text: "150 degrees", ask: "That is the biggest tilt. Is it the biggest count?" },
        ...wrong.map((t) => ({ text: `${t} degrees`, ask: "Is there a tilt with a higher count than this one?" })),
      ]),
      hints: {
        nudge: "Which numbers are the counts, and which are the tilts?",
        pointer: "Ignore the tilts at first. Find the highest count, then see which tilt it belongs to.",
        similar: "Sales on Monday: 4, Tuesday: 9, Wednesday: 6. The best day is Tuesday, because 9 is the highest.",
        walkthrough: `The highest count is ${counts[best]}, at ${tilts[best]} degrees. The true favourite could be a little to either side, because you tested only six tilts.`,
      },
    };
  },
};

const a7Twin: Generator = {
  id: "a7-twin", skill: "A7",
  make: (rng) => {
    const peak = stepped(rng, 60, 120, 10);
    const off = pick(rng, [10, 20, 30, 40]);
    const left = rng() < 0.5;
    const shown = left ? peak - off : peak + off;
    const twin = left ? peak + off : peak - off;
    return {
      prompt: `A neuron fires most at ${peak} degrees, and its curve is the same on both sides. It gives a medium count at ${shown} degrees. Which other tilt gives the same count?`,
      answer: { kind: "number", value: twin, tolerance: 0, unit: "degrees", ask: `How far is ${shown} from the peak? Where is the spot equally far away on the other side?`,
        slips: distinct(twin, [
          { value: shown, ask: "That is the tilt you started with. What is on the other side of the hill?" },
          { value: peak, ask: "That is the peak. Would the count there be medium, or the highest?" },
          { value: off, ask: `That is the distance from the peak. Where do you land if you walk it from ${peak}?` },
        ]) },
      hints: {
        nudge: "If you fold the hill in half at its peak, which tilts land on each other?",
        pointer: `Work out how far ${shown} is from ${peak}. Then go the same distance the other way.`,
        similar: "With a peak at 50, the tilt 45 is 5 to the left. Its twin is 5 to the right, at 55.",
        walkthrough: `${shown} is ${off} away from ${peak}. The same distance on the other side is ${twin}. That is why one count from one neuron fits two tilts.`,
      },
    };
  },
};

/** Three kinds of task per lesson, from familiar to new. */
export const practice: Generator[] = [
  a1Match, a1Zoom, a1Mismatch,
  a2Climb, a2Count, a2Reach,
  a3Which, a3Sum, a3Story,
  a4Percent, a4Read, a4Mean,
  a5Next, a5Missing, a5Testable,
  a6Mission, a6Speed, a6Trade,
  a7Peak, a7Table, a7Twin,
];
