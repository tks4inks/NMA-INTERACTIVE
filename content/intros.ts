import type { IntroInput } from "../src/engine/schema";

/**
 * The cartoon shown before each lesson: under a minute, always four scenes in this order.
 * After changing any words, run tools/intros/record.py to record the voices again.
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
          { who: "guide", text: "Here is the first idea to hold on to. A brain is built in levels." },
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
];
