import type { IntroInput } from "../src/engine/schema";
import { introsC } from "./intros/c.ts";
import { introsD } from "./intros/d.ts";
import { introsE } from "./intros/e.ts";
import { introsF } from "./intros/f.ts";
import { introsG } from "./intros/g.ts";
import { introsCases } from "./intros/cases.ts";

/**
 * The cartoon shown before each lesson: under a minute, always four scenes in this order.
 * Later tracks have their own files in the intros folder. After changing any words, run tools/intros/record.py to record the voices again.
 */
export const intros: IntroInput[] = [
  {
    lesson: "A1",
    scenes: [
      {
        kind: "puzzle",
        title: "Why did it turn left?",
        lines: [
          { who: "guide", text: "A mouse sees two pictures and turns a wheel. Why did it turn left?" },
          { who: "assistant", text: "Easy! Let's study every molecule in its brain!" },
        ],
      },
      {
        kind: "principle",
        title: "A brain is built in levels",
        lines: [
          { who: "guide", text: "Here is the first big idea. A brain is built in levels." },
          { who: "guide", text: "Molecules build cells. Cells join into circuits. Circuits make up a brain, and a brain produces behaviour." },
          { who: "guide", text: "Each level answers its own kind of question. So zooming in is not always the answer." },
        ],
      },
      {
        kind: "do",
        title: "Zoom in, zoom out",
        lines: [
          { who: "guide", text: "In this lesson, you will zoom from a molecule to a moving mouse, and put five questions where they belong." },
        ],
      },
      {
        kind: "achieve",
        title: "Pick the right level",
        lines: [
          { who: "guide", text: "By the end, you can hear a question about the brain, and say which level to look at." },
          { who: "guide", text: "Every investigation here starts that way." },
        ],
      },
    ],
  },
  {
    lesson: "A2",
    scenes: [
      {
        kind: "puzzle",
        title: "How does one cell send a message?",
        lines: [
          { who: "guide", text: "Your brain holds about eighty-six billion nerve cells, called neurons. How does one of them send a message?" },
          { who: "assistant", text: "Does it shout louder when the news is bigger?" },
        ],
      },
      {
        kind: "principle",
        title: "Fill, leak, fire",
        lines: [
          { who: "guide", text: "A neuron holds a small voltage, like a tiny battery." },
          { who: "guide", text: "Inputs push that voltage up, and it keeps leaking back down." },
          { who: "guide", text: "If it reaches a line, called the threshold, the neuron fires one quick pulse. That pulse is a spike." },
        ],
      },
      {
        kind: "do",
        title: "Push a model neuron",
        lines: [
          { who: "guide", text: "In this lesson, you will push on a model neuron, and find out when it fires and when it stays silent." },
        ],
      },
      {
        kind: "achieve",
        title: "Know the parts",
        lines: [
          { who: "guide", text: "By the end, you can describe a neuron, its resting voltage, its threshold, and a spike." },
          { who: "guide", text: "Those are the parts of the neuron you will build yourself, later in this course." },
        ],
      },
    ],
  },
  {
    lesson: "A3",
    scenes: [
      {
        kind: "puzzle",
        title: "How does it cross the gap?",
        lines: [
          { who: "guide", text: "One neuron fires. The next one is close, but there is a tiny gap between them. How does the message get across?" },
          { who: "assistant", text: "Maybe the spike jumps!" },
        ],
      },
      {
        kind: "principle",
        title: "Go messages and stop messages",
        lines: [
          { who: "guide", text: "At most of these meeting points, the first neuron releases a chemical, called a neurotransmitter." },
          { who: "guide", text: "Some messages push the next neuron towards firing. That is excitation." },
          { who: "guide", text: "Others hold it back. That is inhibition." },
        ],
      },
      {
        kind: "do",
        title: "Quiet a busy neuron",
        lines: [
          { who: "guide", text: "In this lesson, you will send both kinds of message to one neuron. Your challenge is to quiet it while the go messages keep coming." },
        ],
      },
      {
        kind: "achieve",
        title: "Pedal and brakes",
        lines: [
          { who: "guide", text: "By the end, you can explain how neurons talk, and why a brain needs brakes as well as a pedal." },
        ],
      },
    ],
  },
  {
    lesson: "A4",
    scenes: [
      {
        kind: "puzzle",
        title: "How faint is too faint?",
        lines: [
          { who: "guide", text: "How faint can a picture be before you stop seeing it?" },
          { who: "assistant", text: "There must be one exact line. Above it you see, and below it you don't!" },
        ],
      },
      {
        kind: "principle",
        title: "Count what people do",
        lines: [
          { who: "guide", text: "We can't step inside someone else's experience. But we can count what they do." },
          { who: "guide", text: "Show the same faint picture many times, and count how often they say yes." },
          { who: "guide", text: "Repeat, count, compare. That is how behaviour becomes a number." },
        ],
      },
      {
        kind: "do",
        title: "Test a pretend viewer",
        lines: [
          { who: "guide", text: "In this lesson, you will test a pretend viewer, with pictures from invisible to bold. Their answers will draw a curve." },
        ],
      },
      {
        kind: "achieve",
        title: "Read the curve",
        lines: [
          { who: "guide", text: "By the end, you can read that curve, and say how often a faint picture is seen." },
          { who: "guide", text: "Scientists use the same idea to ask what a mouse can see." },
        ],
      },
    ],
  },
  {
    lesson: "A5",
    scenes: [
      {
        kind: "puzzle",
        title: "Wait, what was the question?",
        lines: [
          { who: "assistant", text: "I recorded a thousand neurons today! Now, what was my question?" },
          { who: "guide", text: "Hmm. Let's help our assistant plan a better day." },
        ],
      },
      {
        kind: "principle",
        title: "Give the world a chance to say no",
        lines: [
          { who: "guide", text: "An experiment gives the world a fair chance to tell you that you are wrong." },
          { who: "guide", text: "So the question comes first. Next comes a prediction that could fail." },
          { who: "guide", text: "Only then do you design a task, record, and compare." },
        ],
      },
      {
        kind: "do",
        title: "Put the day in order",
        lines: [
          { who: "guide", text: "In this lesson, you will take the jumbled steps of an experiment, and put them in an order that works." },
        ],
      },
      {
        kind: "achieve",
        title: "Follow the whole story",
        lines: [
          { who: "guide", text: "By the end, you can follow an experiment from its question to its recording, and notice when a step is missing." },
        ],
      },
    ],
  },
  {
    lesson: "A6",
    scenes: [
      {
        kind: "puzzle",
        title: "One roof, or one fan?",
        lines: [
          { who: "guide", text: "Imagine a stadium full of people talking. You could hang a microphone from the roof, or hand one to a single fan." },
          { who: "assistant", text: "Which microphone is the best one?" },
        ],
      },
      {
        kind: "principle",
        title: "Every tool makes a trade",
        lines: [
          { who: "guide", text: "Every tool for listening to the brain makes a trade." },
          { who: "guide", text: "Some are fast enough to catch one spike. Some cover the whole brain, but blur the details." },
          { who: "guide", text: "Some need surgery, and some do not. No tool gives you everything." },
        ],
      },
      {
        kind: "do",
        title: "Six tools, five missions",
        lines: [
          { who: "guide", text: "In this lesson, you will meet six tools, and choose the right one for each of five missions." },
        ],
      },
      {
        kind: "achieve",
        title: "Choose by asking",
        lines: [
          { who: "guide", text: "By the end, you can choose a tool by asking three things. How fast? How fine? And does it need surgery?" },
        ],
      },
    ],
  },
  {
    lesson: "A7",
    scenes: [
      {
        kind: "puzzle",
        title: "What is it telling us?",
        lines: [
          { who: "guide", text: "This neuron helps with sight. Show it these stripes, and it stays quiet. Tilt them, and it fires again and again. What is it telling us?" },
          { who: "assistant", text: "It must love all stripes!" },
        ],
      },
      {
        kind: "principle",
        title: "Change one thing, count the spikes",
        lines: [
          { who: "guide", text: "To find out, change one thing at a time, and count the spikes." },
          { who: "guide", text: "Draw the count for every tilt, and you get a tuning curve. Its peak marks the tilt this neuron answers most." },
        ],
      },
      {
        kind: "do",
        title: "Hunt for the peak",
        lines: [
          { who: "guide", text: "In this lesson, you will turn the stripes yourself, and hunt for that peak." },
        ],
      },
      {
        kind: "achieve",
        title: "Say what it responds to",
        lines: [
          { who: "guide", text: "By the end, you can read a tuning curve, and say what a neuron responds to." },
          { who: "guide", text: "You will also see why one neuron, alone, can leave you guessing." },
        ],
      },
    ],
  },
  {
    lesson: "B1",
    scenes: [
      {
        kind: "puzzle",
        title: "Which one is higher?",
        lines: [
          { who: "guide", text: "Two neurons. One sits at minus seventy millivolts, and the other at minus fifty. Which one is higher?" },
          { who: "assistant", text: "Seventy is more than fifty. So, minus seventy!" },
        ],
      },
      {
        kind: "principle",
        title: "Zero is a place, not the bottom",
        lines: [
          { who: "guide", text: "Zero is not the bottom. The line goes on below it, like a thermometer in winter." },
          { who: "guide", text: "Seventy below is colder than fifty below. So minus fifty is higher." },
          { who: "guide", text: "The second idea is a share. A half and fifty percent are two names for the same slice." },
        ],
      },
      {
        kind: "do",
        title: "Move the needle",
        lines: [
          { who: "guide", text: "In this lesson, you will slide a needle up and down a voltage line, and climb part of the way to firing." },
        ],
      },
      {
        kind: "achieve",
        title: "Numbers you can use",
        lines: [
          { who: "guide", text: "By the end, you can count below zero, and compare shares fairly. Every neuron in this course needs both." },
        ],
      },
    ],
  },
  {
    lesson: "B2",
    scenes: [
      {
        kind: "puzzle",
        title: "Too fast to time",
        lines: [
          { who: "guide", text: "This neuron fires a hundred times in one second. How long is the gap between two spikes?" },
          { who: "assistant", text: "My thumb is not fast enough!" },
        ],
      },
      {
        kind: "principle",
        title: "Climb by tens",
        lines: [
          { who: "guide", text: "The brain is full of numbers that are huge, or tiny. So scientists climb a ladder where every step is ten times bigger." },
          { who: "guide", text: "Go up, and one second becomes ten, then a hundred. Go down, and it becomes a tenth, then a hundredth." },
          { who: "guide", text: "And a unit tells you what you are counting. A millisecond is one thousandth of a second." },
        ],
      },
      {
        kind: "do",
        title: "Place things in time",
        lines: [
          { who: "guide", text: "In this lesson, you will place a spike, a blink, a heartbeat and a song on the same ladder." },
        ],
      },
      {
        kind: "achieve",
        title: "From tiny to huge",
        lines: [
          { who: "guide", text: "By the end, you can read very big and very small numbers, and turn a firing speed into a waiting time." },
        ],
      },
    ],
  },
  {
    lesson: "B3",
    scenes: [
      {
        kind: "puzzle",
        title: "Letters in a sum?",
        lines: [
          { who: "guide", text: "Someone taped a formula to this machine. It is made of letters." },
          { who: "assistant", text: "Letters? I thought this was arithmetic!" },
        ],
      },
      {
        kind: "principle",
        title: "A letter is a box",
        lines: [
          { who: "guide", text: "Here is the one idea you need. A letter is a box with a number inside." },
          { who: "guide", text: "Put the numbers in, and it is ordinary arithmetic." },
          { who: "guide", text: "If one box is empty, work backwards. Undo the last step first, like taking off your shoes before your socks." },
        ],
      },
      {
        kind: "do",
        title: "Work the machine",
        lines: [
          { who: "guide", text: "In this lesson, you will run a neuron's formula, and find the missing number in four different boxes." },
        ],
      },
      {
        kind: "achieve",
        title: "Your first real formula",
        lines: [
          { who: "guide", text: "By the end, you can put numbers into a formula, and turn it around. This one describes a real neuron's voltage." },
        ],
      },
    ],
  },
  {
    lesson: "B4",
    scenes: [
      {
        kind: "puzzle",
        title: "Twice as much?",
        lines: [
          { who: "assistant", text: "Look at my poster! Music makes neurons fire twice as much!" },
          { who: "guide", text: "Hmm. The second bar is twice as tall. But is that the same thing?" },
        ],
      },
      {
        kind: "principle",
        title: "Read the edges first",
        lines: [
          { who: "guide", text: "A graph is a picture of numbers. Its two edges are called axes, and they say what is measured." },
          { who: "guide", text: "To read a point, go up from the bottom edge, then across to the side." },
          { who: "guide", text: "But check where the side begins. If the bottom is cut off, a small change can look huge." },
        ],
      },
      {
        kind: "do",
        title: "Stretch it yourself",
        lines: [
          { who: "guide", text: "In this lesson, you will slide the bottom of a graph up and down, and make true numbers tell a tall story." },
        ],
      },
      {
        kind: "achieve",
        title: "Harder to fool",
        lines: [
          { who: "guide", text: "By the end, you can name the axes, read a value, and spot a graph that stretches the truth." },
        ],
      },
    ],
  },
  {
    lesson: "B5",
    scenes: [
      {
        kind: "puzzle",
        title: "What is the rule?",
        lines: [
          { who: "guide", text: "This machine is sealed. Put in two, and out comes eight. Put in four, and out comes sixteen." },
          { who: "assistant", text: "I know the rest already. No need to test it!" },
        ],
      },
      {
        kind: "principle",
        title: "One in, one out",
        lines: [
          { who: "guide", text: "Here is the idea. Some rules turn every number that goes in into exactly one number that comes out." },
          { who: "guide", text: "Draw the results, and the rule gets a shape. A straight line climbs steadily. A curve can level off." },
          { who: "guide", text: "And a threshold does nothing, until it jumps. A neuron can behave like any of these." },
        ],
      },
      {
        kind: "do",
        title: "Test three machines",
        lines: [
          { who: "guide", text: "In this lesson, you will feed three mystery machines, and name each one by its shape." },
        ],
      },
      {
        kind: "achieve",
        title: "Know a rule by its shape",
        lines: [
          { who: "guide", text: "By the end, you can tell a line, a curve and a threshold apart, and you will know which tests to run." },
        ],
      },
    ],
  },
  {
    lesson: "B6",
    scenes: [
      {
        kind: "puzzle",
        title: "Half gone. All gone?",
        lines: [
          { who: "guide", text: "A neuron's voltage is leaking away. After one moment, half of it has gone." },
          { who: "assistant", text: "Then after two moments, it is empty!" },
        ],
      },
      {
        kind: "principle",
        title: "The same share each time",
        lines: [
          { who: "guide", text: "Not quite. A leak takes a share of what is left. Half, then half of that, and half again." },
          { who: "guide", text: "Growth can work this way too. One cell becomes two, then four, then eight." },
          { who: "guide", text: "To undo it, count the steps. How many doublings did it take? That count is called a logarithm." },
        ],
      },
      {
        kind: "do",
        title: "Fade it, then grow it",
        lines: [
          { who: "guide", text: "In this lesson, you will watch a voltage fade and a number grow, and find a way to turn the curve into a line." },
        ],
      },
      {
        kind: "achieve",
        title: "Spot it anywhere",
        lines: [
          { who: "guide", text: "By the end, you can recognise growth and fading that multiply, and count the steps to undo them." },
        ],
      },
    ],
  },
  {
    lesson: "B7",
    scenes: [
      {
        kind: "puzzle",
        title: "A secret code?",
        lines: [
          { who: "guide", text: "A colleague sent us one line of symbols, about five spike counts." },
          { who: "assistant", text: "Is it a secret code?" },
        ],
      },
      {
        kind: "principle",
        title: "Symbols are short sentences",
        lines: [
          { who: "guide", text: "It is only shorthand. Each symbol stands for words you already know." },
          { who: "guide", text: "This tall letter is called sigma. It says, add these up." },
          { who: "guide", text: "The small number beside a letter says which one in the list. Like the number on a locker door." },
        ],
      },
      {
        kind: "do",
        title: "Build your own sums",
        lines: [
          { who: "guide", text: "In this lesson, you will choose which boxes to add, and watch the shorthand turn into plain arithmetic." },
        ],
      },
      {
        kind: "achieve",
        title: "Read it out loud",
        lines: [
          { who: "guide", text: "By the end, you can read a line of symbols as a sentence. Then you have every number skill this course needs to begin." },
        ],
      },
    ],
  },
  ...introsC, ...introsD, ...introsE, ...introsF, ...introsG, ...introsCases,
];
