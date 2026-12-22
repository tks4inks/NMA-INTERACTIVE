import { hints, lesson, no, yes } from "../../build";

export const lessons = [
  lesson({
    id: "prep-e1", title: "How steep is it here?", minutes: 20, nmaSource: ["W0D4_T1"],
    question: "How fast is something changing at this very moment?",
    scene: "A neuron's voltage climbs to a peak and falls back, all within ten milliseconds. The team wants to know when it was changing fastest. Your assistant points at the peak. \"Here,\" they say. \"That is where the voltage is highest, so that is where the most is going on.\"",
    predict: {
      prompt: "The voltage rises, reaches its peak, and falls. When is it changing fastest?",
      options: [
        no("At the peak, where it is highest.", "high-means-fast", "Throw a ball up. How fast is it moving at its highest point?"),
        yes("On the way up or down, where the line is steepest.", "What do you expect to find at the very top?"),
        no("All the time equally, since it never stops moving.", "change-is-steady", "Does the line look equally tilted everywhere?"),
      ],
      hints: hints("Where would you be out of breath, if the line were a hill?", "Changing fast means going a long way up or down in a short time.", "A cyclist climbs hardest on the slope, not on the flat top.", "This is a guess, so any answer lets you continue. In the lab, you will read the steepness at each moment."),
    },
    lab: {
      lab: "slope-here", goal: ["solved", 3],
      task: "The purple line touches the curve at one moment, and has the same tilt. Its slope tells you how many millivolts the voltage gains in each millisecond. Slide the time and meet the three requests.",
      hints: hints("What does a flat purple line mean?", "The slope is 0 at the top. It is largest before the top, and below 0 after it.", "On a hill, the path is level at the summit and steep half way up.", "First: 4 milliseconds. Second: 2.5. Third: 5.5."),
    },
    confront: { finding: "At the peak, the slope was 0. The voltage changed fastest half way up, at 2.5 milliseconds, and fell fastest at 5.5.", ask: "What was your assistant mixing up?" },
    explain: {
      ask: "What does it tell you when the slope is above 0, below 0, or exactly 0?",
      keyIdeas: ["Above 0 means it is rising", "Below 0 means it is falling", "At 0 it stands still for a moment, as at a peak", "The slope says nothing about how high it is"],
      sample: "Above zero, the voltage is going up at that moment. Below zero, it is going down. At zero, it is flat, which happens at the very top. A high place can be flat and a low place can be steep.",
    },
    name: {
      term: "Derivative",
      meaning: "How fast something is changing at one moment: the slope of its curve there. A car's speedometer is the usual comparison. It shows how fast your distance grows right now. But a speedometer never shows less than zero, and a derivative does, whenever things go down.",
      equation: {
        spoken: "The derivative is the change in voltage, divided by the time it took, for a very short time.",
        numbers: "From −50 to −46.8 in 0.2 milliseconds: 3.2 ÷ 0.2 = 16 mV per ms",
        parts: [{ show: "dV", means: "A tiny change in voltage. The d means \"a tiny bit of\"." }, "÷", { show: "dt", means: "The tiny stretch of time it took.", lab: "Time" }],
        code: "slope = (v2 - v1) / (t2 - t1)",
      },
    },
    transfer: {
      prompt: "A mouse's distance from its nest grows quickly, then slowly, then stays the same. What does the derivative of the distance do?",
      options: [
        no("It grows all the time, like the distance.", "slope-copies-curve", "How fast is the mouse moving at the end?"),
        yes("It starts high, drops, and ends at 0.", "What would it do if the mouse walked home?"),
        no("It ends at its highest value, far from the nest.", "high-means-fast", "Is being far away the same as moving fast?"),
      ],
      hints: hints("How would the speedometer of this mouse move?", "The derivative of distance is speed.", "A bath that fills fast, then slowly, then not at all: the flow drops to zero while the water stays high.", "Fast, then slow, then still. So the derivative starts high, drops and ends at 0."),
    },
    code: [
      {
        level: "run",
        task: "Measure a slope from two moments on a voltage curve. Predict its sign first. Then change t1 to 5 and t2 to 5.1, and run it again.",
        packages: ["numpy"],
        starter: "import numpy as np\n\ndef voltage(t):\n    return -70 + 40 * np.exp(-((t - 4) / 1.5) ** 2 / 2)\n\nt1 = 2\nt2 = 2.1\nslope = (voltage(t2) - voltage(t1)) / (t2 - t1)\nprint(slope)\n",
        solution: "import numpy as np\n\ndef voltage(t):\n    return -70 + 40 * np.exp(-((t - 4) / 1.5) ** 2 / 2)\n\nt1 = 5\nt2 = 5.1\nslope = (voltage(t2) - voltage(t1)) / (t2 - t1)\nprint(slope)\n",
        notes: { "    return -70 + 40 * np.exp(-((t - 4) / 1.5) ** 2 / 2)": "The curve from the lab: a bump on top of -70, with its peak at 4 milliseconds.", "slope = (voltage(t2) - voltage(t1)) / (t2 - t1)": "The change in voltage, divided by the time it took." },
        tests: [{ name: "The slope after the peak is below 0", code: "assert t1 == 5 and abs(t2 - 5.1) < 1e-9 and slope < 0", ask: "Did you change both times?" }],
        hints: hints("Which two lines hold the moments?", "Change the numbers after t1 = and t2 =.", "To measure at 7: t1 = 7 and t2 = 7.1.", "t1 = 5 and t2 = 5.1. The slope is near -14, because the voltage is falling."),
      },
      {
        level: "write",
        task: "Write a function called slopes that takes an array v and a time step dt. It returns the slope between each value and the next. np.diff(v) gives the change from each value to the next.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef slopes(v, dt):\n    return np.diff(v) / dt\n",
        tests: [
          { name: "Values 0, 2, 2, 1 with steps of 0.5 give 4, 0, -2", code: "import numpy as np\nassert np.allclose(slopes(np.array([0, 2, 2, 1]), 0.5), [4, 0, -2])", ask: "Did you divide the changes by the time step?" },
          { name: "There is one slope fewer than there are values", code: "import numpy as np\nassert len(slopes(np.arange(10), 1)) == 9", ask: "How many gaps are there between ten fence posts?" },
        ],
        hints: hints("What two things make a slope?", "The changes come from np.diff(v). What do you divide them by?", "Speed from distances x each 2 seconds: np.diff(x) / 2.", "def slopes(v, dt): and then return np.diff(v) / dt"),
      },
    ],
    clue: ["e-slope", "The derivative is the slope at one moment. At a peak it is 0, however high the peak is."],
  }),
  lesson({
    id: "prep-e2", title: "Rules that save time", minutes: 25, nmaSource: ["W0D4_T1"],
    question: "Can you know the slope everywhere, without measuring it everywhere?",
    scene: "You have measured slopes one place at a time all morning. The curve is x squared: each number times itself. Your assistant has a plan. \"At place 2 the height is 4,\" they say. \"So at 3 the height is 9. The slope must be the height!\" At place 2 that even works.",
    predict: {
      prompt: "For x squared, the slope at place 2 is 4. What will it be at place 4?",
      options: [
        no("16, because that is the height there.", "slope-is-height", "Does your assistant's idea hold at place 1, where the height is 1?"),
        yes("8, because it grows along with the place.", "What would the slope be at place 100?"),
        no("4, because it is the same curve.", "change-is-steady", "Does the curve keep the same tilt as you move right?"),
      ],
      hints: hints("Does the curve get steeper as you go to the right?", "The slope doubles when the place doubles.", "Tiles around a square room: a bigger room needs a longer border to grow by one row.", "This is a guess, so any answer lets you continue. In the lab, you will tilt a line until it fits."),
    },
    lab: {
      lab: "slope-rule", goal: ["solved", 3],
      task: "Tilt the purple line until it lies along the curve at the dot, without cutting through it. Then you have found the slope. Look for a rule that saves you the work next time.",
      hints: hints("Does your line touch the curve, or cross it?", "Find the slope at 2 first. Then ask how it changes with the place.", "For the straight line 3x, the slope is 3 at every place.", "First: slope 4. Second: place 4, slope 8. Third: power 3, place 2, slope 12."),
    },
    confront: { finding: "For x squared, the slope was 4 at place 2 and 8 at place 4: twice the place. For x cubed, it was 12 at place 2.", ask: "What would have given it away that slope isn't height?" },
    explain: {
      ask: "Say the rule for powers in your own words. Why is it useful?",
      keyIdeas: ["The power comes down in front", "Take one off the power", "It gives the slope at every place at once", "No measuring is needed"],
      sample: "Bring the power down to the front and make the power one smaller. So x cubed turns into 3 times x squared. One line of working gives me the slope at every place.",
    },
    name: {
      term: "Power rule",
      meaning: "The slope of x to the power n is n times x to the power n minus 1. Two more rules help. The [[product rule]] is for two changing things multiplied. The [[chain rule]] is for one inside another, like gears: turn one, and it turns the next. But gears have fixed ratios, and slopes change from place to place.",
      equation: {
        spoken: "Bring the power to the front. Then take one off the power.",
        numbers: "x³ at place 2: 3 × 2² = 12",
        parts: [{ show: "n", means: "The power. It moves to the front.", lab: "Power" }, "×", { show: "x", high: "n−1", means: "The place, to one power less.", lab: "Place" }],
        code: "slope = n * x ** (n - 1)",
      },
    },
    transfer: {
      prompt: "The curve e to the power x is special: its slope is always equal to its height. At a place where its height is 20, what is its slope?",
      options: [
        no("0, because e is a fixed number.", "constants-freeze", "Does e to the power x stay the same when x grows?"),
        yes("20", "What does that mean for how fast it grows later?"),
        no("1, because all powers of e start from 1.", "change-is-steady", "Is it as steep at height 20 as at height 1?"),
      ],
      hints: hints("What does the question tell you about slope and height?", "For this one curve, your assistant's first idea was right.", "At height 3, this curve climbs 3 for each step.", "The slope equals the height, so it is 20."),
    },
    code: [
      {
        level: "fill",
        task: "Check the power rule against a measured slope, for x cubed at place 2. Fill in the rule. The two numbers should nearly match.",
        starter: "x = 2\nh = 0.0001\nmeasured = ((x + h) ** 3 - x ** 3) / h\nrule = ___ * x ** 2\nprint(measured, rule)\n",
        solution: "x = 2\nh = 0.0001\nmeasured = ((x + h) ** 3 - x ** 3) / h\nrule = 3 * x ** 2\nprint(measured, rule)\n",
        notes: { "measured = ((x + h) ** 3 - x ** 3) / h": "A slope between two very close places.", "rule = ___ * x ** 2": "The power rule, with the power brought to the front." },
        tests: [{ name: "The rule agrees with the measurement", code: "assert abs(measured - rule) < 0.01", ask: "Which number comes down to the front, when the curve is x cubed?" }],
        hints: hints("What was the power before one was taken off?", "x to the power 3 becomes 3 times x to the power 2.", "For x ** 5: rule = 5 * x ** 4.", "The gap is 3."),
      },
      {
        level: "write",
        task: "The response to one spike follows t * exp(-t / tau). The product rule gives its slope: exp(-t / tau) * (1 - t / tau). Write that as a function slope(t, tau). Then store the slope at t = 0 with tau = 2 in start.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef slope(t, tau):\n    return np.exp(-t / tau) * (1 - t / tau)\n\nstart = slope(0, 2)\nprint(start)\n",
        tests: [
          { name: "The response is flat at its peak, when t equals tau", code: "assert abs(slope(3, 3)) < 1e-9 and slope(1, 3) > 0 and slope(5, 3) < 0", ask: "When t equals tau, what is 1 - t / tau?" },
          { name: "It matches a measured slope", code: "import numpy as np\nf = lambda t: t * np.exp(-t / 2)\nassert abs(slope(1.3, 2) - (f(1.300001) - f(1.299999)) / 0.000002) < 1e-4", ask: "Is the first part exp(-t / tau), with the minus sign?" },
          { name: "start is 1", code: "assert abs(start - 1) < 1e-9", ask: "Which two numbers go into slope for t = 0 and tau = 2?" },
        ],
        hints: hints("Which NumPy tool gives e to a power?", "np.exp(-t / tau) times a bracket.", "For a different curve: return np.exp(-t) * (2 - t).", "def slope(t, tau): then return np.exp(-t / tau) * (1 - t / tau). After it, start = slope(0, 2)"),
      },
    ],
    clue: ["e-rules", "Rules give the slope everywhere at once. For powers: bring the power to the front, then take one off it."],
  }),
  lesson({
    id: "prep-e3", title: "Letting the computer do it", minutes: 20, nmaSource: ["W0D4_T1"],
    question: "How small should a small step be?",
    scene: "Most real curves come with no tidy rule. So you let the computer measure: two heights, a short step apart, divided by the step. The step isn't allowed to be zero. \"Then make it as tiny as the computer can,\" says your assistant. \"Smaller is always better.\"",
    predict: {
      prompt: "You measure a slope with smaller and smaller steps. What happens to the error?",
      options: [
        no("It shrinks for ever.", "smaller-is-better", "How many digits can a computer keep for one number?"),
        yes("It shrinks at first, then grows again.", "What could go wrong when two heights are almost equal?"),
        no("Nothing, because the slope is a fact about the curve.", "step-is-harmless", "Would two places a kilometre apart tell you how steep it is here?"),
      ],
      hints: hints("What happens if you subtract two nearly equal numbers that were both rounded?", "A computer keeps about 16 digits. Tiny differences live in the last ones.", "Weigh a ship with and without its captain. Could you find the captain's weight?", "This is a guess, so any answer lets you continue. In the lab, you will try every step size."),
    },
    lab: {
      lab: "step-size", goal: ["solved", 2],
      task: "The computer measures one slope of a wave. The true slope is known here, so you can count how many digits are right. Shrink the step and watch both numbers.",
      hints: hints("Which slider position gives the longest matching start?", "Try 8 zeros first. Then go right to the end.", "With a step of 0.1, about one or two digits are right.", "First: a step of 0.00000001. Then move the slider all the way to the right."),
    },
    confront: { finding: "Up to a point, smaller steps gave more correct digits. Beyond that, the answer fell apart. The best step was in the middle.", ask: "Where did the lost digits go?" },
    explain: {
      ask: "Why is a very large step bad, and a very tiny step bad too?",
      keyIdeas: ["A large step cuts across the curve", "A tiny step compares two nearly equal numbers", "The computer rounds every number", "A step in between is best"],
      sample: "With a large step, I measure the average slope over a long stretch, not the slope here. With a tiny step, the two heights match in nearly all digits, so what is left is mostly rounding.",
    },
    name: {
      term: "Numerical derivative",
      meaning: "A slope measured by the computer from two nearby points. It works for any curve, even one you only have as data. It is like judging a hill by two fence posts. Posts too far apart miss the shape between them. But fence posts never blur when they stand close, and a computer's numbers do.",
      equation: {
        spoken: "Take the height a step ahead, minus the height here, divided by the step.",
        numbers: "(0.8912 − 0.8415) ÷ 0.1 = 0.497. The true slope is 0.540",
        parts: ["(", { show: "f(x+h)", means: "The height one step ahead." }, "−", { show: "f(x)", means: "The height here." }, ") ÷", { show: "h", means: "The step: small, but never 0.", lab: "Step size" }],
        code: "slope = (f(x + h) - f(x)) / h",
      },
    },
    transfer: {
      prompt: "A voltage recording has a little noise on every sample. You find its slope from each pair of neighbouring samples, very close in time. What do you get?",
      options: [
        yes("A very jumpy result, because the noise is divided by a tiny step.", "How could you calm it down before taking slopes?"),
        no("A clean slope, since the samples are so close.", "smaller-is-better", "If the noise is 1 millivolt and the step is 0.01 milliseconds, what is 1 ÷ 0.01?"),
        no("Zero, because neighbours are nearly equal.", "step-is-harmless", "What do you divide that small difference by?"),
      ],
      hints: hints("What does dividing by a very small number do?", "Noise makes neighbours differ, even when the true voltage stands still.", "A wobble of 1 millimetre between two marks 1 millimetre apart looks like a steep cliff.", "Differences due to noise get divided by a tiny step, so they become huge. Slopes make noise louder."),
    },
    code: [
      {
        level: "arrange",
        task: "Put the lines in order. They measure the slope of a sine wave at 1 with three step sizes, and print each one.",
        packages: ["numpy"], starter: "",
        solution: "import numpy as np\nx = 1\nfor h in [0.1, 0.001, 0.00001]:\n    slope = (np.sin(x + h) - np.sin(x)) / h\n    print(h, slope)\n",
        tests: [{ name: "The last slope is close to 0.5403", code: "assert h == 0.00001 and abs(slope - np.cos(1)) < 1e-4", ask: "Which lines must sit inside the loop?" }],
        hints: hints("What has to exist before the slope can be worked out?", "NumPy, then x, then the loop. Inside: the slope, then the print.", "To print squares: for n in [1, 2]: then s = n * n, then print(s).", "import, x = 1, for h in …, slope = …, print(h, slope). The last two are indented."),
      },
      {
        level: "write",
        task: "Write a function called derivative that takes a function f, a place x and a step h. It measures from both sides: the height at x + h minus the height at x - h, divided by 2 * h. That is more accurate than one side.",
        starter: "",
        solution: "def derivative(f, x, h):\n    return (f(x + h) - f(x - h)) / (2 * h)\n",
        tests: [
          { name: "The slope of x squared at 3 is 6", code: "assert abs(derivative(lambda x: x ** 2, 3, 0.01) - 6) < 1e-6", ask: "Did you divide by the whole width, 2 * h, in brackets?" },
          { name: "The slope of x cubed at 2 is close to 12", code: "assert abs(derivative(lambda x: x ** 3, 2, 0.001) - 12) < 1e-4", ask: "Is it the height ahead minus the height behind?" },
        ],
        hints: hints("How far apart are x - h and x + h?", "Return the difference of the two heights, over 2 * h in brackets.", "One-sided, it would be (f(x + h) - f(x)) / h.", "def derivative(f, x, h): and then return (f(x + h) - f(x - h)) / (2 * h)"),
      },
    ],
    clue: ["e-step", "A slope can be measured from two close points. Too large a step cuts corners, and too tiny a step drowns in rounding."],
  }),
  lesson({
    id: "prep-e4", title: "Adding up slices", minutes: 20, nmaSource: ["W0D4_T1"],
    question: "If you know how fast it goes, can you find how much there was?",
    scene: "Your recorder saved a neuron's firing rate for ten seconds, but not the spikes. The rate climbed to 35 spikes a second, then sank to 5. The team asks how many spikes there were in all. \"Lost,\" says your assistant. \"A rate can't tell you a total.\"",
    predict: {
      prompt: "You know the firing rate at every moment. How could you find the number of spikes?",
      options: [
        no("You can't. A rate and a total are different things.", "rate-hides-total", "If a tap runs at 5 litres a minute for 2 minutes, how much water is there?"),
        yes("Cut the time into slices, and add up rate times width.", "What happens if the rate changes within a slice?"),
        no("Multiply the highest rate by ten seconds.", "peak-times-time", "Did the neuron fire at its highest rate all the time?"),
      ],
      hints: hints("How far does a car get at 50 kilometres an hour, in one hour?", "Within a short moment, the rate hardly changes.", "Three jobs at 10, 20 and 5 coins an hour, one hour each: 35 coins.", "This is a guess, so any answer lets you continue. In the lab, you will add up the slices."),
    },
    lab: {
      lab: "adding-slices", goal: ["solved", 2],
      task: "Each slice is as high as the rate at its left edge. Its area is rate times width: the spikes in that stretch. Choose where to stop and how many slices to use.",
      hints: hints("Where do you see gaps between the slices and the curve?", "Set the end first. Then use more slices until the two totals agree.", "A path of straight planks follows a curved lawn better when the planks are short.", "First: stop at 5 with 8 slices or more. Then: stop at 3."),
    },
    confront: { finding: "Thin slices matched the true total within 2 spikes. The total kept growing, even while the rate was falling.", ask: "What did your assistant think was lost?" },
    explain: {
      ask: "Why does the total still grow while the rate is falling?",
      keyIdeas: ["A falling rate is still above zero", "Every slice adds something", "The total only stops growing at a rate of 0", "The rate is the slope of the total"],
      sample: "Falling means fewer spikes per second than before, but still some. Each slice adds its own share. Only when the rate hits zero does the total stand still.",
    },
    name: {
      term: "Integral",
      meaning: "The total that piles up when you know the rate at each moment. It equals the area under the rate's curve. Think of a tap filling a bath: the flow is the rate, and the water is the integral. But a bath can overflow, and an integral has no rim. It undoes a derivative, and a derivative undoes it.",
      equation: {
        spoken: "Take the rate in each slice times its width, and add all the slices up.",
        numbers: "Three slices of 2 seconds at 10, 20 and 15: 20 + 40 + 30 = 90 spikes",
        parts: [{ show: "Σ", means: "Add up over all the slices.", lab: "Slices" }, { show: "r", means: "The rate in one slice." }, "×", { show: "dt", means: "The width of one slice of time.", lab: "Stop at" }],
        code: "total = np.sum(rate * dt)",
      },
    },
    transfer: {
      prompt: "A current brings charge into a cell: 3 units a millisecond for 4 milliseconds, then 1 unit a millisecond for 6 milliseconds. How much charge came in?",
      options: [
        no("4 units, because 3 + 1 = 4.", "rate-hides-total", "Did each rate last for only one millisecond?"),
        no("30 units, because 3 × 10 = 30.", "peak-times-time", "Did the current stay at 3 the whole time?"),
        yes("18 units", "How did you split up the time?"),
      ],
      hints: hints("How much came in during the first four milliseconds?", "Make two slices, each with its own rate and width.", "2 a minute for 5 minutes, then 4 a minute for 1 minute: 10 + 4 = 14.", "3 × 4 = 12 and 1 × 6 = 6. Together: 18 units."),
    },
    code: [
      {
        level: "fill",
        task: "Add up the rate in slices of 0.1 seconds, and keep the running total at every moment. Fill in the width of a slice.",
        packages: ["numpy", "matplotlib"],
        starter: "import numpy as np\nimport matplotlib.pyplot as plt\ndt = 0.1\nt = np.arange(0, 10, dt)\nrate = 20 + 15 * np.sin(2 * np.pi * t / 10)\ntotal = np.cumsum(rate * ___)\nprint(total[-1])\nplt.plot(t, rate)\nplt.plot(t, total)\n",
        solution: "import numpy as np\nimport matplotlib.pyplot as plt\ndt = 0.1\nt = np.arange(0, 10, dt)\nrate = 20 + 15 * np.sin(2 * np.pi * t / 10)\ntotal = np.cumsum(rate * dt)\nprint(total[-1])\nplt.plot(t, rate)\nplt.plot(t, total)\n",
        notes: { "rate = 20 + 15 * np.sin(2 * np.pi * t / 10)": "The firing rate from the lab: it swings around 20.", "total = np.cumsum(rate * ___)": "Each slice is rate times width. cumsum keeps the running total." },
        tests: [{ name: "The neuron fired about 200 spikes", code: "assert abs(total[-1] - 200) < 1", ask: "What is each rate multiplied by, to give a count?" }],
        hints: hints("Which name holds the width of one slice?", "It was made in line 3.", "Distance from speeds taken every 2 seconds: np.cumsum(speed * 2).", "The gap is dt."),
      },
      {
        level: "write",
        task: "Write a function called area that takes an array of heights and a width dt, and returns the total area of the slices.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef area(heights, dt):\n    return np.sum(heights * dt)\n",
        tests: [
          { name: "Heights 10, 20, 15 with width 2 give 90", code: "import numpy as np\nassert area(np.array([10, 20, 15]), 2) == 90", ask: "What is the area of one slice, and how do you join them?" },
          { name: "Thin slices under x squared from 0 to 3 give about 9", code: "import numpy as np\nx = np.arange(0, 3, 0.001)\nassert abs(area(x ** 2, 0.001) - 9) < 0.02", ask: "Did you use dt, rather than a fixed number?" },
        ],
        hints: hints("What is the area of one slice?", "Multiply, then add everything up with np.sum.", "The total price of items at 3 coins each: np.sum(counts * 3).", "def area(heights, dt): and then return np.sum(heights * dt)"),
      },
    ],
    clue: ["e-total", "The integral adds up rate times time, slice by slice. It is the area under the curve, and it undoes the derivative."],
  }),
  lesson({
    id: "prep-e5", title: "Two knobs", minutes: 20, nmaSource: ["W0D4_T1"],
    question: "When two things matter, how do you find out what one of them does?",
    scene: "A neuron hears go messages and stop messages. Yesterday, you turned both up at once, and its firing rate rose a little. \"Go adds a little,\" says your assistant. But stop was pulling the other way at the same time. How big was the effect of go by itself?",
    predict: {
      prompt: "Does one extra go message always add the same amount to the firing rate?",
      options: [
        no("Yes, one message is one message.", "change-is-steady", "What if the neuron is already firing as fast as it can?"),
        yes("No, it depends on where both knobs stand.", "Where would you expect one more message to matter most?"),
        no("No, it is a matter of pure luck.", "all-is-luck", "If you repeat it with the same knobs, do you expect a wildly different answer?"),
      ],
      hints: hints("Would one more push matter to a neuron that is silent, or at top speed?", "Remember the S-shaped curves from Track B.", "One more spoon of sugar matters in plain tea, and hardly at all in syrup.", "This is a guess, so any answer lets you continue. In the lab, you will turn one knob at a time."),
    },
    lab: {
      lab: "two-knobs", goal: ["solved", 3],
      task: "The curve shows the firing rate for each number of go messages, with stop held still. The readouts say what one more message of each kind would do. Meet the three requests.",
      hints: hints("Which knob does each request ask you to hold still?", "The effect of one more is large where the curve is steep.", "At the bottom and the top of an S, one more step changes little. In the middle, it changes most.", "First: go 10, stop 0. Second: go 22, stop 0. Third: go 20, stop 12."),
    },
    confront: { finding: "One more go message added about 7 spikes a second in the steep middle, and almost nothing at the top. Stop had its own slope, below zero.", ask: "Why did you have to hold one knob still?" },
    explain: {
      ask: "Why do we change one thing and hold the rest?",
      keyIdeas: ["If both change, you can't tell which one did it", "Each input has its own slope", "The slope depends on where both knobs stand", "A steep place means the neuron is sensitive there"],
      sample: "If I turn both, their effects mix. If I hold stop still, any change must come from go. That gives me one slope for each knob, and it is only true around that setting.",
    },
    name: {
      term: "Partial derivative",
      meaning: "The slope when you change one input and hold the others still. For a neuron's response to its input, that slope is called the [[gain]]. It is like a sound desk with many sliders: move one, and listen. But on a desk each slider does its own job, and here one slider can change what the other does.",
      equation: {
        spoken: "The change in rate, divided by the change in go, while stop stays the same.",
        numbers: "Go from 10 to 11, stop at 0: rate from 30 to 37.3, so 7.3 per message",
        parts: [{ show: "∂r", means: "A tiny change in the rate. The curly d says that other inputs are held still." }, "÷", { show: "∂g", means: "A tiny change in go messages.", lab: "Go messages" }],
        code: "slope_go = (rate(go + h, stop) - rate(go, stop)) / h",
      },
    },
    transfer: {
      prompt: "You want to know how coffee affects reaction time, but tired people drink more coffee. What is the closest to a partial derivative?",
      options: [
        yes("Compare people who are equally tired, with different amounts of coffee.", "What else might you need to hold still?"),
        no("Compare all coffee drinkers with all others.", "both-at-once", "What else is different between those two groups?"),
        no("Give more coffee to the most tired, and see.", "both-at-once", "If they speed up, was it the coffee or their tiredness?"),
      ],
      hints: hints("What needs to stay the same?", "Change coffee only. Hold tiredness still.", "To test a new soil, you give two plants the same light and the same water.", "Tiredness must be equal in both groups. Then a difference is more likely to come from coffee."),
    },
    code: [
      {
        level: "fill",
        task: "Measure both slopes of the neuron at go 10 and stop 0. For the second one, move stop and hold go. Fill in the gap.",
        packages: ["numpy"],
        starter: "import numpy as np\n\ndef rate(go, stop):\n    return 60 / (1 + np.exp(-(0.5 * go - 0.4 * stop - 5)))\n\nh = 0.001\ngo_slope = (rate(10 + h, 0) - rate(10, 0)) / h\nstop_slope = (rate(10, 0 + ___) - rate(10, 0)) / h\nprint(go_slope, stop_slope)\n",
        solution: "import numpy as np\n\ndef rate(go, stop):\n    return 60 / (1 + np.exp(-(0.5 * go - 0.4 * stop - 5)))\n\nh = 0.001\ngo_slope = (rate(10 + h, 0) - rate(10, 0)) / h\nstop_slope = (rate(10, 0 + h) - rate(10, 0)) / h\nprint(go_slope, stop_slope)\n",
        notes: { "go_slope = (rate(10 + h, 0) - rate(10, 0)) / h": "Go moves by h. Stop stays at 0.", "stop_slope = (rate(10, 0 + ___) - rate(10, 0)) / h": "Now go stays at 10, and stop moves." },
        tests: [{ name: "Go adds about 7.5, and stop takes away about 6", code: "assert abs(go_slope - 7.5) < 0.01 and abs(stop_slope + 6) < 0.01", ask: "By how much should stop move?" }],
        hints: hints("How far did go move in the line above?", "Use the same small step.", "For a third input: rate(10, 0, 5 + h).", "The gap is h."),
      },
      {
        level: "write",
        task: "Write a function called gain that takes an input I and returns the slope of the firing rate there. rate(I) is ready. Use a step of 0.001. Then store the input with the largest gain in best. inputs holds the ones to try.",
        packages: ["numpy"],
        starter: "import numpy as np\n\ndef rate(I):\n    return 1 / (1 + np.exp(-2 * (I - 3)))\n\ninputs = np.arange(0, 10, 0.5)\n",
        solution: "import numpy as np\n\ndef rate(I):\n    return 1 / (1 + np.exp(-2 * (I - 3)))\n\ninputs = np.arange(0, 10, 0.5)\n\ndef gain(I):\n    h = 0.001\n    return (rate(I + h) - rate(I)) / h\n\nbest = inputs[np.argmax(gain(inputs))]\nprint(best)\n",
        tests: [
          { name: "The gain at 3 is about 0.5", code: "assert abs(gain(3) - 0.5) < 0.01", ask: "Is it the change in rate, divided by the step?" },
          { name: "best is the input with the largest gain", code: "assert best == 3", ask: "np.argmax gives an index. Which array do you look it up in?" },
        ],
        hints: hints("How did you measure a slope in lesson E3?", "rate one step ahead, minus rate here, over the step. gain works on the whole array too.", "The hottest hour: hours[np.argmax(temperature)].", "return (rate(I + 0.001) - rate(I)) / 0.001, and then best = inputs[np.argmax(gain(inputs))]"),
      },
    ],
    clue: ["e-partial", "To see what one input does, change it and hold the rest still. That slope is a partial derivative."],
  }),
];
