import type { InvestigationInput } from "../../../src/engine/schema";

/** Track B, Numbers and pictures. It has no NMA source: it covers the school maths that NMA expects. */
export const lessons: InvestigationInput[] = [
  {
    id: "prep-b1",
    title: "Below zero, parts and percentages",
    question: "Which is higher, -50 or -70?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "Two neurons lie side by side. One sits at -70 [[millivolts]], and the other at -50. The team needs to know which one is closer to firing. Your assistant checks the numbers. \"Seventy is more than fifty,\" says the assistant, \"so the first one is higher!\"",
      },
      {
        id: "p1", kind: "predict", prompt: "Which neuron has the higher voltage?",
        options: [
          { id: "a", text: "The one at -70", misconception: "bigger-digits-higher", followUp: "Which winter day is warmer: 70 below zero, or 50 below?" },
          { id: "b", text: "The one at -50", correct: true, followUp: "How could you show your assistant why, using a thermometer?" },
          { id: "c", text: "Neither. Below zero, there is no higher or lower.", misconception: "nothing-below-zero", followUp: "Can one diver be deeper than another?" },
        ],
        hints: {
          nudge: "Where would each number sit on a thermometer?",
          pointer: "Think about how far each number is below zero.",
          similar: "A lift stops at floor -2 and another at floor -5. The one at -2 is higher up.",
          walkthrough: "This is a guess, so any answer lets you continue. The lab has a voltage line where you can see both spots.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "voltage-meter",
        task: "Your assistant reads out five moves. Slide the needle to where each one ends, then press \"Check this spot\". The shaded bar is the climb from rest to the line. It is 20 steps wide.",
        goal: { metric: "solved", op: ">=", value: 5 },
        hints: {
          nudge: "Does this move go towards zero, or away from it?",
          pointer: "For the last three moves, start from the 20 steps of the shaded bar. Find the part of 20 first.",
          similar: "A quarter of a 40-step climb is 10 steps. From -90, that climb reaches -80.",
          walkthrough: "The five answers are -55, -75, -60, -55 and -68. Half of 20 is 10, 0.75 of 20 is 15, and 10% of 20 is 2.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "Climbing took you from -70 towards -50 and then zero. So -50 is higher than -70. Half, 0.75 and 10% were all shares of the same 20 steps.",
        ask: "What would you draw to show your assistant which neuron is higher?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you explain half, 0.75 and 10% to someone who thinks they are three different subjects?",
        keyIdeas: ["All three describe a part of a whole", "0.75 is the same as three quarters, or 75%", "Percent means out of every hundred", "To use one, you must know what the whole is"],
        sample: "They are three ways to write a share of something. Half a cake, 0.5 of a cake and 50% of a cake are the same slice. First ask how big the cake is.",
      },
      {
        id: "n1", kind: "name", term: "Percentage",
        meaning: "A share counted out of every hundred. To find one, divide the part by the whole and multiply by 100. So 15 out of 20 is 0.75, which is 75%. The same share is a [[fraction]] when written as 3/4, and a [[decimal]] when written as 0.75. Slices of cake are a good picture. But a change can be more than 100%, and no slice is bigger than its cake.",
      },
      {
        id: "t1", kind: "transfer", prompt: "One mouse got 15 of 20 choices right. Another got 30 of 50 right. Which did better?",
        options: [
          { id: "a", text: "The second, because 30 is more than 15", misconception: "count-is-percent", followUp: "How many chances did each mouse have?" },
          { id: "b", text: "The first", correct: true, followUp: "What would the second mouse need out of 50 to draw level?" },
          { id: "c", text: "They can't be compared", misconception: "different-wholes", followUp: "If both had been given 100 chances, how many might each get right?" },
        ],
        hints: {
          nudge: "What share of its own choices did each mouse get right?",
          pointer: "Turn each result into a number out of 100.",
          similar: "8 out of 10 is 80%. 12 out of 20 is 60%. The first is better, even though 8 is less than 12.",
          walkthrough: "15 ÷ 20 is 0.75, or 75%. 30 ÷ 50 is 0.6, or 60%. The first mouse did better.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-parts", text: "To compare parts of different wholes, turn each into a share of 100." },
    ],
  },
  {
    id: "prep-b2",
    title: "Big, small and units",
    question: "How do you measure something that lasts a thousandth of a second?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "A neuron is firing fast: 100 [[spikes]] in one second, evenly spaced. Your assistant holds a stopwatch and tries to time the wait between two of them. The thumb is far too slow. \"A hundred is a big number,\" says the assistant, \"so each wait must be long.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "100 evenly spaced spikes fill one second. How long is the wait from one to the next?",
        options: [
          { id: "a", text: "100 milliseconds", misconception: "rate-is-gap", followUp: "If 100 waits of that length were laid end to end, how long would they last?" },
          { id: "b", text: "10 milliseconds", correct: true, followUp: "What would happen to the wait if the neuron fired twice as fast?" },
          { id: "c", text: "1 millisecond", misconception: "units-are-decoration", followUp: "How many milliseconds are there in one second?" },
        ],
        hints: {
          nudge: "If more spikes must fit in one second, does each wait get longer or shorter?",
          pointer: "One second is 1000 milliseconds. Share them between 100 waits.",
          similar: "If 4 buses come evenly in 60 minutes, the wait is 60 ÷ 4, which is 15 minutes.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, the last request asks this question again.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "powers-of-ten",
        task: "Each step on this ladder is ten times longer than the one before. Read the request, slide to the matching time, and press \"Place it here\". Place all five.",
        goal: { metric: "solved", op: ">=", value: 5 },
        hints: {
          nudge: "Is this longer than a second, or shorter?",
          pointer: "Watch the seconds readout. Each step left divides by 10, and each step right multiplies by 10.",
          similar: "Something that lasts 1000 seconds, about 17 minutes, sits at 10³, because 10 × 10 × 10 is 1000.",
          walkthrough: "The spike is at 10⁻³. The song is at 10². The heartbeat is at 10⁰. The blink is at 10⁻¹. The wait between spikes is at 10⁻², which is 10 milliseconds.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "A hundred waits fit into one second, so each lasts a hundredth of a second. That is 0.01 seconds, or 10 milliseconds. Faster firing means shorter waits.",
        ask: "Why did your assistant's big number lead to a small wait?",
      },
      {
        id: "e1", kind: "explain", ask: "Why do scientists write 10 milliseconds, when 0.01 seconds means the same?",
        keyIdeas: ["A unit says what is being counted", "Smaller units make tiny times easy to read", "The time itself stays the same", "There are 1000 milliseconds in a second"],
        sample: "You would not give your height in kilometres. A tiny time in seconds is full of zeros. In milliseconds it is a friendly number, and it means the same.",
      },
      {
        id: "n1", kind: "name", term: "Power of ten",
        meaning: "The small raised number counts tens. 10³ is 10 × 10 × 10, or 1000. A minus sign means divide, so 10⁻³ is a thousandth. Writing 86,000,000,000 neurons as 8.6 × 10¹⁰ is [[scientific notation]]. Spikes per second have their own unit, [[hertz]]. Think of a ladder where every rung is ten times higher. A real ladder's rungs are evenly spaced, though, and these are not.",
      },
      {
        id: "t1", kind: "transfer", prompt: "A neuron fires 30 spikes in 500 milliseconds. How fast is it firing?",
        options: [
          { id: "a", text: "30 hertz", misconception: "count-is-rate", followUp: "Hertz means spikes in one whole second. Was this a whole second?" },
          { id: "b", text: "60 hertz", correct: true, followUp: "How many spikes would you expect in a tenth of a second?" },
          { id: "c", text: "15 hertz", misconception: "rate-is-gap", followUp: "In a full second, would you count more than 30 spikes, or fewer?" },
        ],
        hints: {
          nudge: "What part of a second is 500 milliseconds?",
          pointer: "Hertz counts spikes in one whole second. How many times does 500 milliseconds fit into it?",
          similar: "10 spikes in 250 milliseconds: four of those fit in a second, so 4 × 10 is 40 hertz.",
          walkthrough: "500 milliseconds is half a second. Two halves make a second, so 2 × 30 is 60 spikes per second. That is 60 hertz.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-units", text: "A number needs its unit. 100 spikes a second means a wait of 10 milliseconds." },
    ],
  },
  {
    id: "prep-b3",
    title: "Letters that hold numbers",
    question: "What are letters doing in a sum?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "You find a note taped to the neuron's machine. It says V = E + R × I. Your assistant goes pale. \"Letters?\" says the assistant. \"I thought this was arithmetic!\" Below it, someone has scribbled an order: make the neuron settle at -50 [[millivolts]].",
      },
      {
        id: "p1", kind: "predict", prompt: "A machine starts at -70 and adds 2 × your push. Which push makes it settle at -50?",
        options: [
          { id: "a", text: "20", misconception: "forget-to-share", followUp: "Each unit of push adds 2. How far would 20 of them carry you?" },
          { id: "b", text: "10", correct: true, followUp: "How did you get there: by trying numbers, or by working backwards?" },
          { id: "c", text: "Nobody can tell until the letters are explained", misconception: "letters-are-secret", followUp: "If a letter is a box with a number inside, what is in the box called push?" },
        ],
        hints: {
          nudge: "How far must the voltage climb?",
          pointer: "Find the climb first. Then ask how many twos fit into it.",
          similar: "A taxi costs 5 to start and 3 for each kilometre. You paid 17. That is 12 for the distance, so 4 kilometres.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, the first request is this one.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "letter-machine",
        task: "The machine takes Rest, then adds Grip × Push. Grip says how strongly the cell answers a push. Meet all four requests. Before each try, work backwards from the voltage you want.",
        goal: { metric: "solved", op: ">=", value: 4 },
        hints: {
          nudge: "Which number do you already know: the end, the start, or the climb between them?",
          pointer: "The climb is the wanted voltage minus Rest. That climb is always Grip × Push.",
          similar: "Rest is -60, Grip is 5, and you want -45. The climb is 15. How many fives are in 15? Three, so Push is 3.",
          walkthrough: "Request 1: Push 10. Request 2: Push 8. Request 3: Grip 5. Request 4: Rest -65.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "From -70 to -50 is a climb of 20. Each unit of push adds 2, so 10 of them make the climb. You undid the adding first, then the multiplying.",
        ask: "In what order did you undo the machine's steps?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you calm down a friend who panics when letters appear in a sum?",
        keyIdeas: ["A letter is a box that holds a number", "You can put any number in and work it out", "If one box is empty, you can work backwards", "You undo the last step first"],
        sample: "A letter is a labelled box. Put the numbers in and it is ordinary arithmetic. If one box is empty, undo the steps, like taking off shoes before socks.",
      },
      {
        id: "n1", kind: "name", term: "Formula",
        meaning: "A recipe written with letters, where each letter holds a number. A cooking recipe always runs forwards. A formula can also be worked backwards.",
        equation: {
          spoken: "The voltage is the resting voltage, plus the grip times the push.",
          numbers: "-70 + 2 × 10 = -50",
          parts: [
            { show: "V", means: "The voltage where the cell settles." }, "=",
            { show: "E", means: "The resting voltage.", lab: "Rest" }, "+",
            { show: "R", means: "Resistance: how strongly the cell answers.", lab: "Grip" }, "×",
            { show: "I", means: "The input: how hard you push.", lab: "Push" },
          ],
          code: "V = E + R * I",
        },
      },
      {
        id: "t1", kind: "transfer", prompt: "Rate = 3 × input + 5. A neuron fires at 26 hertz. What was the input?",
        options: [
          { id: "a", text: "7", correct: true, followUp: "How could you check that by running the formula forwards?" },
          { id: "b", text: "21", misconception: "forget-to-share", followUp: "You took away the 5. What did the 3 do to the input?" },
          { id: "c", text: "83", misconception: "forwards-only", followUp: "Is 26 the number that went in, or the number that came out?" },
        ],
        hints: {
          nudge: "Which step happened last: times 3, or plus 5?",
          pointer: "Undo the last step first. Take away 5, then see how many threes are left.",
          similar: "Rate = 2 × input + 4, and the rate is 10. Take away 4 to get 6. Half of 6 is 3, so the input was 3.",
          walkthrough: "26 - 5 = 21. Then 21 ÷ 3 = 7. Check it forwards: 3 × 7 + 5 = 26.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-letters", text: "A letter holds a number. If one is missing, undo the steps in reverse order to find it." },
    ],
  },
  {
    id: "prep-b4",
    title: "Reading a graph",
    question: "Can a true graph fool you?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene", visual: "cut-bars",
        text: "Your assistant bursts in with a poster. \"Music makes neurons fire twice as much!\" The bars show [[spikes]] in one second, before and after the music. Nobody changed any numbers. Something about the poster still bothers you.",
      },
      {
        id: "p1", kind: "predict", prompt: "The second bar is about twice as tall. What does that tell you?",
        options: [
          { id: "a", text: "The neurons fired twice as much", misconception: "taller-is-more", followUp: "What number is at the bottom of this graph?" },
          { id: "b", text: "Not enough. I need to see the numbers on the axis", correct: true, followUp: "What would you look at first?" },
          { id: "c", text: "The numbers must be made up", misconception: "graphs-lie", followUp: "Could the numbers be true and the picture still mislead you?" },
        ],
        hints: {
          nudge: "What is missing from the side of this poster?",
          pointer: "Look at the upright line on the left. Does it say where it starts?",
          similar: "Two towers stand behind a wall. You see only their tops. One top is twice as tall as the other, but the towers may be nearly equal.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, you can move the bottom of the axis yourself.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "stretched-axis",
        task: "Here are the poster's numbers: 50 before, 54 after. Slide \"Axis starts at\" until the second bar looks twice as tall. Then bring it back to 0 and look again.",
        goal: { metric: "seen", op: ">=", value: 2 },
        hints: {
          nudge: "Which readout changes as you slide, and which one never does?",
          pointer: "Move the start up, close to 50. Watch \"Looks\" until it reaches 2.",
          similar: "Bars of 80 and 90 look twice as different when the axis starts at 70. One is 10 tall and the other 20.",
          walkthrough: "Set the start to 46. The bars are then 4 and 8 tall, so the second looks twice as big. Now slide back to 0.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "With the axis cut at 46, a rise from 50 to 54 looked like a doubling. From zero, the bars were nearly equal. The true rise is 8%.",
        ask: "What could the poster add, so that nobody is fooled?",
      },
      {
        id: "e1", kind: "explain", ask: "What would you tell a friend to check before believing a graph?",
        keyIdeas: ["Read what each axis measures, and its unit", "See where the numbers start", "Compare the values, not only the heights", "A cut axis can be fair if it is easy to see"],
        sample: "Before you look at the shape, read the edges. What is being measured? Where does it start? Then read two values and compare those.",
      },
      {
        id: "n1", kind: "name", term: "Axis",
        meaning: "One of the two measuring lines at the edges of a graph. The flat one, often called x, usually holds what you chose or the time. The upright one, y, holds what you measured. To read a point, go up from x to the line, then across to y. It works like a street map: along, then up. But a map keeps one scale, and a graph's two axes can have different ones.",
      },
      {
        id: "t1", kind: "transfer", prompt: "A graph has time along the bottom and voltage up the side. A point sits above 40 and level with -55. What does it say?",
        options: [
          { id: "a", text: "At 40 milliseconds, the voltage was -55 millivolts", correct: true, followUp: "What would the next point to the right tell you?" },
          { id: "b", text: "At -55 milliseconds, the voltage was 40 millivolts", misconception: "axes-swapped", followUp: "Which axis did the 40 come from?" },
          { id: "c", text: "The voltage was -55 for 40 milliseconds", misconception: "point-is-a-stretch", followUp: "Does one point show a stretch of time, or one moment?" },
        ],
        hints: {
          nudge: "Which number belongs to the bottom axis?",
          pointer: "\"Above 40\" means 40 is on the flat axis. What does the flat axis measure here?",
          similar: "A point above Tuesday and level with 18 degrees says: on Tuesday, it was 18 degrees.",
          walkthrough: "The flat axis is time, so 40 is 40 milliseconds. The upright axis is voltage, so -55 is -55 millivolts. One point is one moment.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-graph", text: "Read the axes before the shape. Where an axis starts can make a small change look huge." },
    ],
  },
  {
    id: "prep-b5",
    title: "Machines that turn one number into another",
    question: "Can you guess a machine's rule from what comes out?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "Three sealed machines arrive at the lab. Put a number in, and another number comes out. The rule inside is hidden. Your assistant puts 2 into the first one, and 8 comes out. Then 4 goes in, and 16 comes out. \"Easy!\" says the assistant. \"I can tell you the rest without testing.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "2 gave 8, and 4 gave 16. What will 10 give?",
        options: [
          { id: "a", text: "40, for certain", misconception: "everything-is-a-line", followUp: "Could two tests rule out a machine that levels off later?" },
          { id: "b", text: "Perhaps 40, but it needs a test", correct: true, followUp: "Which inputs would you test to feel more sure?" },
          { id: "c", text: "Nobody could ever know", misconception: "no-pattern", followUp: "If you put 2 in again, would you expect 8 again?" },
        ],
        hints: {
          nudge: "How many different rules could turn 2 into 8 and 4 into 16?",
          pointer: "Imagine a machine that can never give more than 20. Would its first two answers look any different?",
          similar: "A child grows 6 centimetres a year at ages 5 and 6. That does not tell you their height at 40.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, you can test each machine for yourself.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "mystery-machines",
        task: "Pick an input and press \"Run the machine\". Each run adds a dot. Test low and high inputs, then press the name of the shape you see. Name all three machines.",
        goal: { metric: "named", op: ">=", value: 3 },
        hints: {
          nudge: "When the input goes up by 2, does the output always go up by the same amount?",
          pointer: "Test 0, 3, 6 and 10 for each machine. Then look at how the dots climb.",
          similar: "Dots at 5, 10, 15 and 20 climb by the same step each time. That is a straight line.",
          walkthrough: "The first machine is a straight line. The second gives 0 until 6, then 30, so it is a threshold. The third climbs quickly and levels off, so it is a bending curve.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The first machine did give 40. But the other two broke the pattern: one jumped, and one levelled off. Only testing could tell them apart.",
        ask: "What made you sure of a shape: the number of tests, or where you put them?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you describe the three shapes to someone who can't see the graph?",
        keyIdeas: ["A line adds the same amount at every step", "A bending curve climbs fast, then levels off", "A threshold gives nothing, then jumps", "The same input always gives the same output"],
        sample: "A line is a steady staircase. A bending curve is like eating when hungry: the first bites help most. A threshold is a light switch.",
      },
      {
        id: "n1", kind: "name", term: "Function",
        meaning: "A rule that turns each input into exactly one output. A vending machine is close, but it can run out. A function never does.",
        equation: {
          spoken: "The output is what the rule f gives when x goes in.",
          numbers: "f(3) = 4 × 3 = 12",
          parts: [
            { show: "y", means: "The output." }, "=",
            { show: "f", means: "The name of the rule. It is not a number, and nothing is multiplied." }, "(",
            { show: "x", means: "The input.", lab: "Input" }, ")",
          ],
          code: "y = f(x)",
        },
      },
      {
        id: "t1", kind: "transfer", prompt: "Inputs of 1, 2, 3, 4 and 5 make a neuron fire 0, 0, 0, 12 and 12 spikes. Which shape fits?",
        options: [
          { id: "a", text: "A straight line", misconception: "everything-is-a-line", followUp: "From 1 to 2, how much did it rise? And from 3 to 4?" },
          { id: "b", text: "A threshold", correct: true, followUp: "Between which two inputs would you test next, to find the exact jump?" },
          { id: "c", text: "No shape. It is random", misconception: "no-pattern", followUp: "Does the list jump around, or does it change once?" },
        ],
        hints: {
          nudge: "Where in the list does something change?",
          pointer: "Compare each output with the one before it. Count how many times it changes.",
          similar: "Outputs 0, 0, 7, 7, 7 stay flat, jump once and stay flat. That is a threshold.",
          walkthrough: "The outputs are 0 up to input 3, then 12 from input 4. Nothing, then a jump: that is a threshold.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-function", text: "A function turns each input into one output. Its shape may be a line, a curve or a threshold." },
    ],
  },
  {
    id: "prep-b6",
    title: "Growth and fading",
    question: "If half fades in one step, is it gone in two?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "You push a neuron, then let go. Its [[voltage]] is 64 steps above rest, and it starts to leak away. One moment later, only 32 steps are left. Your assistant is already packing up. \"Half went in the first moment,\" says the assistant, \"so the other half goes in the next.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "64 became 32 in one step. What is left after one more step?",
        options: [
          { id: "a", text: "0", misconception: "fading-is-a-line", followUp: "Does the leak take away the same amount each time, or the same share?" },
          { id: "b", text: "16", correct: true, followUp: "If that goes on, does it ever reach zero?" },
          { id: "c", text: "32. It stays there now", misconception: "voltage-stays-put", followUp: "What would have to stop, for the voltage to stay?" },
        ],
        hints: {
          nudge: "When there is less left, does as much leak away?",
          pointer: "Think of a leaky bucket. A full one leaks fast, and a nearly empty one drips.",
          similar: "Eat half a pizza each day. Eight slices become 4, then 2, then 1. You never eat 4 slices twice.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, you can watch each step.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "halve-and-double",
        task: "Slide \"Steps\" to 6 and watch the fading. Press \"Growing\" and do the same. Then tick \"Count doublings instead\" and see what happens to the curve.",
        goal: { metric: "seen", op: ">=", value: 3 },
        hints: {
          nudge: "Is the drop from one dot to the next always the same size?",
          pointer: "Move Steps all the way to 6 for both Fading and Growing. Then use the tick box.",
          similar: "Fold paper in half again and again. The layers go 1, 2, 4, 8. Counting folds gives 0, 1, 2, 3.",
          walkthrough: "Set Fading to 6 steps, then Growing to 6 steps. With 6 steps showing, tick \"Count doublings instead\". The curve becomes a straight line.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The voltage went 64, 32, 16, 8, 4, 2, 1. Each step took half of what was left, not the same amount. Counting doublings turned the curve into a straight line.",
        ask: "Why does the voltage fall quickly at first, and slowly later?",
      },
      {
        id: "e1", kind: "explain", ask: "How is fading by half different from losing the same amount each time?",
        keyIdeas: ["Halving takes a share of what is left", "The drops get smaller and smaller", "Losing the same amount makes a straight line", "Doubling is halving run backwards"],
        sample: "If you lose 10 a day, you hit zero on a certain day. If you lose half a day, the losses shrink with you, so you creep towards zero.",
      },
      {
        id: "n1", kind: "name", term: "Exponential change",
        meaning: "Change that multiplies by the same number at every step. A [[logarithm]] undoes it by counting the steps. From 1, it takes 6 doublings to reach 64, so the logarithm of 64, counted in twos, is 6.",
        equation: {
          spoken: "What is left is 64, multiplied by a half once for every step.",
          numbers: "64 × 0.5³ = 64 × 0.125 = 8",
          parts: [
            { show: "V", means: "The voltage left above rest." }, "=", "64", "×", "0.5",
            { show: "n", raised: true, means: "The number of steps so far. It is written small and high.", lab: "Steps" },
          ],
          code: "V = 64 * 0.5 ** n",
        },
      },
      {
        id: "t1", kind: "transfer", prompt: "A medicine starts at 80 units. After one hour, 40 are left. It keeps halving every hour. When will 10 be left?",
        options: [
          { id: "a", text: "Before 2 hours", misconception: "fading-is-a-line", followUp: "How much is left after exactly 2 hours, if it halves again?" },
          { id: "b", text: "After 3 hours", correct: true, followUp: "How much would be left an hour later?" },
          { id: "c", text: "After 8 hours, because 80 ÷ 10 is 8", misconception: "log-is-divide", followUp: "How many times must you halve 80 to reach 10?" },
        ],
        hints: {
          nudge: "What is left after the second hour?",
          pointer: "Write the amount after each hour. Halve the last number every time.",
          similar: "From 48 to 6: 48, 24, 12, 6. That is three halvings.",
          walkthrough: "80 becomes 40 after 1 hour, 20 after 2 hours, and 10 after 3 hours.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-fading", text: "A leak takes the same share each step, not the same amount. Counting the halvings undoes it." },
    ],
  },
  {
    id: "prep-b7",
    title: "Shorthand",
    question: "How do you read a line of maths out loud?",
    minutes: 20,
    beats: [
      {
        id: "s1", kind: "scene",
        text: "You counted a neuron's [[spikes]] in five tries: 4, 7, 3, 6 and 5. A colleague sends back one line. It has a tall jagged letter, Σ, with tiny marks above and below it. \"It's a secret code,\" whispers your assistant. The colleague laughs. \"It's an instruction. Read it out loud.\"",
      },
      {
        id: "p1", kind: "predict", prompt: "The counts are named x₁, x₂, x₃, x₄ and x₅. What do you think the small 3 in x₃ means?",
        options: [
          { id: "a", text: "Multiply x by 3", misconception: "subscript-multiplies", followUp: "If a street has a house number 3, do you multiply the house by 3?" },
          { id: "b", text: "It is the third count in the list", correct: true, followUp: "So what number is x₃ here?" },
          { id: "c", text: "The count was 3", misconception: "label-is-value", followUp: "The first count was 4. Would that make it x₄?" },
        ],
        hints: {
          nudge: "What do all five names have in common, and what changes?",
          pointer: "The small numbers run 1, 2, 3, 4, 5, in the same order as the counts.",
          similar: "Lockers are numbered 1 to 5. Locker 3 might hold 7 books. The 3 says which locker, not how many books.",
          walkthrough: "This is a guess, so any answer lets you continue. In the lab, every box shows its small number.",
        },
      },
      {
        id: "l1", kind: "lab", lab: "sum-boxes",
        task: "Each box holds one count. The sliders choose which boxes to add. Meet all four orders. For each one, light the right boxes, then press \"Send it\".",
        goal: { metric: "solved", op: ">=", value: 4 },
        hints: {
          nudge: "Which boxes does the order name first and last?",
          pointer: "\"Start at i\" picks the first box and \"Stop at\" picks the last. The tick box is for averages.",
          similar: "\"Add the fourth and fifth\" means start at 4 and stop at 5. That gives 6 + 5, which is 11.",
          walkthrough: "Order 1: start 1, stop 3. Order 2: start 2, stop 4. Order 3: start 1, stop 5. Order 4: the same boxes, with the tick box on.",
        },
      },
      {
        id: "k1", kind: "confront", predictId: "p1",
        finding: "The small number said which box, never how much was in it. Choosing where to start and stop was enough to describe any of the sums.",
        ask: "Why might a scientist with a thousand counts want a shorter way to write this?",
      },
      {
        id: "e1", kind: "explain", ask: "How would you tell a friend to work out an average, without using any symbols?",
        keyIdeas: ["Add up all the values", "Count how many values there are", "Divide the total by how many there are", "The average may not match any single value"],
        sample: "Tip everything into one pile. Then share the pile equally between all the tries. Each share is the average.",
      },
      {
        id: "n1", kind: "name", term: "Summation",
        meaning: "Adding up a list. The Greek letter Σ, called sigma, says \"add these up\". A shopping till does this too, but Σ also says which items to include.",
        equation: {
          spoken: "The average is the sum of all the counts, from first to last, divided by how many there are.",
          numbers: "(4 + 7 + 3 + 6 + 5) ÷ 5 = 5",
          parts: [
            { show: "x̄", means: "The average. Say \"x bar\"." }, "=",
            { show: "Σ", low: "i=1", high: "N", means: "Add up, starting at i = 1 and stopping at N.", lab: "Stop at" },
            { show: "x", low: "i", means: "Count number i.", lab: "Start at i" }, "÷",
            { show: "N", means: "How many counts there are.", lab: "Stop at" },
          ],
          code: "x_bar = sum(x) / N",
        },
      },
      {
        id: "s2", kind: "scene",
        text: "Four more Greek letters turn up often in brain science. Each is a nickname for one idea. Delta, written [[Δ]], means a change. Tau, written [[τ]], is a time that says how slowly something fades. Theta, written [[θ]], often marks a [[threshold]]. Mu, written [[μ]], often means an average. Say the name, then the idea. So ΔV reads as \"the change in voltage\".",
      },
      {
        id: "t1", kind: "transfer", prompt: "Σ xᵢ, from i = 2 to 3. The list x is 5, 1, 8, 2. What does it equal?",
        options: [
          { id: "a", text: "9", correct: true, followUp: "How would the line change if you wanted all four?" },
          { id: "b", text: "5", misconception: "label-is-value", followUp: "Did you add the 2 and the 3, or what sits in those places?" },
          { id: "c", text: "16", misconception: "sum-means-everything", followUp: "Where does the line tell you to start and stop?" },
        ],
        hints: {
          nudge: "Which places in the list are number 2 and number 3?",
          pointer: "Number the list from the left: first, second, third, fourth.",
          similar: "For the list 6, 4, 9 and i from 1 to 2, you add the first two: 6 + 4 = 10.",
          walkthrough: "The second value is 1 and the third is 8. So the sum is 1 + 8, which is 9.",
        },
      },
      { id: "z1", kind: "clue", clueId: "b-sigma", text: "Σ is an instruction: add these up, from the first place named to the last." },
    ],
  },
];
