import { hints, lesson, no, yes } from "../../build";

export const lessons = [
  lesson({
    id: "prep-e6", title: "Rules of change", minutes: 20, nmaSource: ["W0D4_T2"],
    question: "What if you only know the rule of change, not the thing itself?",
    scene: "A note in the lab book says: \"Each day, the colony of cells grows by a tenth of its size.\" There is no table and no curve. \"Then we know nothing about day ten,\" says your assistant. \"The note only says how it changes.\"",
    predict: {
      prompt: "Something changes by a tenth of its own size at every moment. You also know where it starts. What can you find out?",
      options: [
        no("Nothing, since you only know the change.", "rule-says-nothing", "If you know today's size and today's change, can you find tomorrow's size?"),
        no("It goes up by the same amount every day.", "growth-is-a-line", "Is a tenth of 100 the same as a tenth of 200?"),
        yes("Its whole path: slow at first, then faster and faster.", "What would you need to change to make it shrink?"),
      ],
      hints: hints("Can you work out day one from day zero? And day two from day one?", "A tenth of a bigger colony is a bigger step.", "A rumour spreads faster the more people already know it.", "This is a guess, so any answer lets you continue. In the lab, you will set the rule and the start."),
    },
    lab: {
      lab: "own-size", goal: ["solved", 3],
      task: "The rule says how much is added at each moment: a fraction of the present amount. Below zero means it is taken away. Set the rule and the start, and meet the three requests.",
      hints: hints("Do you need growth or decay?", "Something that is taken away shrinks. And a tenth, or three tenths, of nothing is nothing.", "Money losing 5% a year shrinks more slowly as there is less left to lose.", "First: rule −0.1, start 40. Second: rule 0.3, start 0. Third: start 1."),
    },
    confront: { finding: "One rule gave a whole path from any start. At a start of 0, nothing ever moved. From a start of 1, it ran away.", ask: "What did your assistant miss about the note?" },
    explain: {
      ask: "What two things do you need to know the whole path?",
      keyIdeas: ["The rule of change", "The starting value", "The rule turns the present value into a change", "Step by step, the changes draw the path"],
      sample: "I need the rule and the start. The start gives me the first change, which gives me the next value, and so on. With another start, the same rule draws another path.",
    },
    name: {
      term: "Differential equation",
      meaning: "A rule that says how fast something changes, given its present value. The place it starts from is the [[initial condition]]. It is like directions for a walk: \"always turn towards the hill\". But directions end somewhere, and this rule never stops. A place where the change is zero is a [[fixed point]].",
      equation: {
        spoken: "The rate of change of p is a times p itself.",
        numbers: "With a = 0.1 and p = 50, p grows by 5 per day at that moment",
        parts: [{ show: "dp/dt", means: "How fast p changes right now." }, "=", { show: "a", means: "The fraction added per unit of time.", lab: "Rule: change by" }, "×", { show: "p", means: "The amount right now.", lab: "Start" }],
        code: "p = p0 * np.exp(a * t)",
      },
    },
    transfer: {
      prompt: "A drug leaves the blood at a rate of −0.2 times the amount present, per hour. What does the amount do?",
      options: [
        no("It falls by the same amount every hour until it is gone.", "growth-is-a-line", "Is 0.2 of 100 the same as 0.2 of 10?"),
        yes("It falls fast at first, then ever more slowly towards 0.", "Does this model ever quite reach zero?"),
        no("It goes below zero after a while.", "decay-passes-zero", "How fast does it change once there is nothing left?"),
      ],
      hints: hints("What happens to the change as the amount gets smaller?", "The rate is a fraction of what is there.", "A crowd leaves a hall, one fifth of those present each minute. The last few take ages.", "0.2 of a large amount is a lot, and 0.2 of a small one is little. So it falls ever more slowly towards 0."),
    },
    code: [
      {
        level: "run",
        task: "Draw the path of the rule dp/dt = a * p. Predict what a = -0.3 will look like. Then change a and see.",
        packages: ["numpy", "matplotlib"],
        starter: "import numpy as np\nimport matplotlib.pyplot as plt\na = 0.3\np0 = 10\nt = np.arange(0, 10, 0.1)\np = p0 * np.exp(a * t)\nprint(p[-1])\nplt.plot(t, p)\n",
        solution: "import numpy as np\nimport matplotlib.pyplot as plt\na = -0.3\np0 = 10\nt = np.arange(0, 10, 0.1)\np = p0 * np.exp(a * t)\nprint(p[-1])\nplt.plot(t, p)\n",
        notes: { "a = 0.3": "The rule: three tenths of the present amount are added per unit of time.", "p0 = 10": "The initial condition: where it starts.", "p = p0 * np.exp(a * t)": "The exact path that obeys this rule." },
        tests: [{ name: "The amount now shrinks", code: "assert abs(a + 0.3) < 1e-9 and p[-1] < p[0]", ask: "Which line holds the rule?" }],
        hints: hints("Which name is the fraction added per unit of time?", "Put a minus sign in front of its number.", "To halve the rule: a = 0.15.", "Line 3 becomes a = -0.3."),
      },
      {
        level: "write",
        task: "Check that the path really obeys its rule. t and p are ready, with a = 0.3. Measure the slope of p with np.diff(p) / dt and store it in measured. Store what the rule predicts, a * p, without its last value, in predicted.",
        packages: ["numpy"],
        starter: "import numpy as np\na = 0.3\ndt = 0.001\nt = np.arange(0, 5, dt)\np = 10 * np.exp(a * t)\n",
        solution: "import numpy as np\na = 0.3\ndt = 0.001\nt = np.arange(0, 5, dt)\np = 10 * np.exp(a * t)\nmeasured = np.diff(p) / dt\npredicted = a * p[:-1]\nprint(np.max(np.abs(measured - predicted)))\n",
        tests: [
          { name: "measured holds the slopes", code: "import numpy as np\nassert np.allclose(measured, np.diff(p) / dt)", ask: "Did you divide the differences by dt?" },
          { name: "predicted has the same length, and agrees", code: "import numpy as np\nassert len(predicted) == len(measured) and np.max(np.abs(measured - predicted)) < 0.01", ask: "Which slice leaves out the last value?" },
        ],
        hints: hints("Which slice gives everything but the last value?", "p[:-1] leaves out the last one.", "The doubled values without the last: 2 * x[:-1].", "measured = np.diff(p) / dt, then predicted = a * p[:-1]"),
      },
    ],
    clue: ["e-rule", "A differential equation tells you how something changes from where it is now. Add a start, and you have the whole path."],
  }),
  lesson({
    id: "prep-e7", title: "The leaking cell", minutes: 20, nmaSource: ["W0D4_T2"],
    question: "How long does a neuron remember a push?",
    scene: "You switch on a steady push into two neurons. Both head for −50 millivolts. One gets there in a blink. The other takes its time. \"The slow one needs a stronger push,\" says your assistant. But both of them end up at the same voltage.",
    predict: {
      prompt: "Two cells get the same push and settle at the same voltage. One is slower. What is different about it?",
      options: [
        no("It is pushed less.", "slow-means-weak", "If it were pushed less, where would it settle?"),
        yes("It leaks more slowly, so it takes longer to settle.", "When the push stops, which cell forgets it first?"),
        no("It rests at a different voltage.", "slow-means-weak", "Where did both begin, and where did they both end?"),
      ],
      hints: hints("Which part of the story is about where, and which part is about when?", "Two baths with the same tap and different drains.", "A big pot and a small pot on equal flames: both boil, but not at the same time.", "This is a guess, so any answer lets you continue. In the lab, you will set the push and the speed apart."),
    },
    lab: {
      lab: "time-constant", goal: ["solved", 3],
      task: "At time 0, a steady push begins. The dashed line shows where the voltage is heading. The dot marks one time constant after the start. Meet the three requests.",
      hints: hints("Which slider moves the dashed line?", "The push sets the end. The time constant sets how soon the curve gets there.", "To settle at −60, the push must be 10, whatever the time constant is.", "First: push 20. Second: time constant 20. Third: time constant 7 or less."),
    },
    confront: { finding: "The push alone decided where the voltage settled. The time constant alone decided how fast. After one time constant, it was always 63% of the way.", ask: "What would you now ask about the slow neuron?" },
    explain: {
      ask: "What is good and what is bad about a long time constant?",
      keyIdeas: ["A long one reacts slowly", "It remembers for longer", "It can add up inputs that come at different times", "A short one is quick but forgetful"],
      sample: "With a long time constant, the cell is slow to answer, but an earlier push still counts when the next one comes. With a short one, it follows the input quickly and forgets it quickly.",
    },
    name: {
      term: "Time constant",
      meaning: "The time a leaky cell needs to cover 63% of the way to where it is heading. After three of them, it is nearly there. Hot tea cooling in a room follows the same rule. But tea can only cool towards the room, and a neuron's goal moves with every new input.",
      equation: {
        spoken: "The voltage changes by the gap to where it is heading, divided by the time constant.",
        numbers: "At −70, heading for −50, with 10 ms: 20 ÷ 10 = 2 mV per ms",
        parts: [{ show: "dV/dt", means: "How fast the voltage changes now." }, "= (rest +", { show: "push", means: "The steady input, in millivolts.", lab: "Push" }, "−", { show: "V", means: "The voltage now." }, ") ÷", { show: "τ", means: "Tau, the time constant.", lab: "Time constant" }],
        code: "dv = (rest + push - v) / tau",
      },
    },
    transfer: {
      prompt: "Two weak inputs reach a neuron 15 milliseconds apart. Neither is enough alone. Which neuron is more likely to add them up and fire?",
      options: [
        no("The one with a time constant of 3 milliseconds, because it reacts faster.", "fast-is-better", "How much of the first input is left after 15 milliseconds, five time constants later?"),
        yes("The one with a time constant of 30 milliseconds, because the first input still lingers.", "When would you prefer the quick neuron?"),
        no("Both, because the inputs are the same.", "slow-means-weak", "Do both cells still remember the first input when the second arrives?"),
      ],
      hints: hints("What is left of the first input when the second one comes?", "A leaky cell loses 63% of a push in each time constant.", "Pour two cups into a leaky bucket. A slow leak keeps the first until the second arrives.", "15 milliseconds is five time constants for the quick cell, and half of one for the slow cell. The slow one adds them up."),
    },
    code: [
      {
        level: "fill",
        task: "Draw two cells with the same push and different time constants. Fill in the time constant of the slow cell: 30 milliseconds.",
        packages: ["numpy", "matplotlib"],
        starter: "import numpy as np\nimport matplotlib.pyplot as plt\nt = np.arange(0, 100, 0.5)\nquick = -70 + 20 * (1 - np.exp(-t / 5))\nslow = -70 + 20 * (1 - np.exp(-t / ___))\nplt.plot(t, quick)\nplt.plot(t, slow)\nplt.xlabel(\"Time (ms)\")\nplt.ylabel(\"Voltage (mV)\")\n",
        solution: "import numpy as np\nimport matplotlib.pyplot as plt\nt = np.arange(0, 100, 0.5)\nquick = -70 + 20 * (1 - np.exp(-t / 5))\nslow = -70 + 20 * (1 - np.exp(-t / 30))\nplt.plot(t, quick)\nplt.plot(t, slow)\nplt.xlabel(\"Time (ms)\")\nplt.ylabel(\"Voltage (mV)\")\n",
        notes: { "quick = -70 + 20 * (1 - np.exp(-t / 5))": "Rest, plus the push, times how much of the way is done.", "slow = -70 + 20 * (1 - np.exp(-t / ___))": "The same push. Only the time constant differs." },
        tests: [{ name: "The slow cell is 63% of the way at 30 milliseconds", code: "assert abs(slow[60] - (-70 + 20 * 0.632)) < 0.05", ask: "Which number in the quick line is its time constant?" }],
        hints: hints("What does the 5 mean in the line above?", "It divides t in the same place.", "For 12 milliseconds: np.exp(-t / 12).", "The gap is 30."),
      },
      {
        level: "write",
        task: "Write a function voltage(t, tau, push) for a leaky cell that starts at its rest of -70. After the push begins, it covers 1 - np.exp(-t / tau) of the way. Then store its voltage after 10 ms, with tau 10 and push 20, in v10.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef voltage(t, tau, push):\n    return -70 + push * (1 - np.exp(-t / tau))\n\nv10 = voltage(10, 10, 20)\nprint(v10)\n",
        tests: [
          { name: "It starts at rest and ends at rest plus push", code: "assert abs(voltage(0, 5, 15) + 70) < 1e-9 and abs(voltage(1000, 5, 15) + 55) < 1e-6", ask: "What does the push get multiplied by?" },
          { name: "v10 is about -57.4", code: "assert abs(v10 + 57.3576) < 0.001", ask: "Did you pass 10, 10 and 20, in the right order?" },
        ],
        hints: hints("What is the voltage before any push?", "Rest, plus the push times the part of the way that is done.", "From 0 to a goal of 8: 8 * (1 - np.exp(-t / tau)).", "return -70 + push * (1 - np.exp(-t / tau)), then v10 = voltage(10, 10, 20)"),
      },
    ],
    clue: ["e-tau", "The push sets where the voltage settles. The time constant sets how fast, and how long the cell remembers."],
  }),
  lesson({
    id: "prep-e8", title: "One small step", minutes: 25, nmaSource: ["W0D4_T3"],
    question: "How can a computer follow a rule that never stands still?",
    scene: "Most rules of change have no neat formula for the path. But you already know a trick from lesson C5: look at the slope, take a small step, repeat. Your assistant is impatient. \"Large steps finish sooner,\" they say. \"And the path is the path. It can't matter.\"",
    predict: {
      prompt: "A voltage leaks back to rest. You follow it with very long steps. What can go wrong?",
      options: [
        no("Nothing. It only takes less time.", "step-is-harmless", "While you take one long step, does the slope stay the same?"),
        no("The path gets a little rough, but always ends at rest.", "errors-stay-small", "What if one step carries you past the goal, and the next one even further?"),
        yes("It can jump past rest, and even swing out of control.", "At which step size would you expect that to begin?"),
      ],
      hints: hints("What if you walked downhill with your eyes shut for a minute at a time?", "Each step trusts the slope at its start, for the whole step.", "Steer a car by looking up once every ten seconds.", "This is a guess, so any answer lets you continue. In the lab, you will push the step too far."),
    },
    lab: {
      lab: "big-steps", goal: ["solved", 3],
      task: "One line is the true voltage. The dotted path is the computer's, one step at a time. The cell has a time constant of 10 milliseconds. Change the step and meet the three requests.",
      hints: hints("How does the step compare with 10 milliseconds, the time constant?", "Well below it is safe. Above it, the path overshoots. Above double, it explodes.", "For a time constant of 100, a step of 1 would be very safe.", "First: 2. Second: 15. Third: 23."),
    },
    confront: { finding: "Steps of 2 milliseconds stayed within a millivolt. Steps longer than the time constant shot past rest. Beyond 20, the swings grew without end.", ask: "Did the cell go wild, or the method?" },
    explain: {
      ask: "Why does each step make an error, and why do small steps help?",
      keyIdeas: ["A step uses the slope from its start only", "The true slope changes on the way", "Small steps check the slope more often", "The price is more sums to do"],
      sample: "Each step pretends that the slope stays the same until its end. The longer the step, the more wrong that is. Small steps look again sooner, so the error stays small, but the computer works harder.",
    },
    name: {
      term: "Euler's method",
      meaning: "Following a rule of change in small straight steps: find the slope, move along it, find the slope again. Halve the step, and the error roughly halves. It is like drawing a circle with a ruler. But a ruler's mistakes stay small, and here one step's error is carried into the next.",
      equation: {
        spoken: "The next value is the value now, plus the slope now times the step.",
        numbers: "At −50, slope −2 per ms, step 5 ms: −50 + 5 × (−2) = −60",
        parts: [{ show: "V", low: "next", means: "The value one step later." }, "=", { show: "V", low: "now", means: "The value now." }, "+", { show: "Δt", means: "The length of one step.", lab: "Step" }, "×", { show: "dV/dt", means: "The slope now, from the rule." }],
        code: "v = v + dt * dv",
      },
    },
    transfer: {
      prompt: "A simulated neuron swings between plus and minus a million millivolts. The rule is a gentle leak. What do you check first?",
      options: [
        no("Whether neurons can really do that.", "simulation-is-truth", "Real neurons stay within about a hundred millivolts of zero. So where do the millions come from?"),
        yes("The step: is it much smaller than the time constant?", "How would you prove that the step was to blame?"),
        no("The starting value, because it must have been huge.", "start-lasts-forever", "With a leak, does the start matter for long?"),
      ],
      hints: hints("What did a step of 23 do in the lab?", "Growing swings are the sign of a step that is too long.", "If a map app says you are in the sea, check the app before you swim.", "A gentle leak can't cause that. A step longer than twice the time constant does. Halve it and run again."),
    },
    code: [
      {
        level: "write",
        task: "This program should let a voltage leak from -50 to its rest at -70. Instead, it swings wildly. The rule is right. Find what to change, so that the last value is within 0.5 of -70.",
        packages: ["numpy"],
        starter: "v = -50\ntau = 10\ndt = 25\nfor step in range(int(100 / dt)):\n    dv = -(v + 70) / tau\n    v = v + dt * dv\nprint(v)\n",
        solution: "v = -50\ntau = 10\ndt = 1\nfor step in range(int(100 / dt)):\n    dv = -(v + 70) / tau\n    v = v + dt * dv\nprint(v)\n",
        tests: [
          { name: "The voltage has settled at rest", code: "assert abs(v + 70) < 0.5", ask: "Is the step longer than the time constant?" },
          { name: "The rule and the time constant are unchanged", code: 'assert tau == 10 and "-(v + 70) / tau" in source', ask: "The cell is fine. Which line belongs to the method?" },
        ],
        hints: hints("Which numbers belong to the cell, and which to the method?", "dt should be much smaller than tau.", "With tau = 50, a dt of 1 or 2 would do.", "Line 3 becomes dt = 1."),
      },
      {
        level: "write",
        task: "Write a function euler(p0, a, dt, steps) for the rule dp/dt = a * p. It starts at p0, takes that many steps, and returns the last value.",
        starter: "",
        solution: "def euler(p0, a, dt, steps):\n    p = p0\n    for step in range(steps):\n        p = p + dt * a * p\n    return p\n",
        tests: [
          { name: "One step of 0.5 from 10 with a = 0.2 gives 11", code: "assert abs(euler(10, 0.2, 0.5, 1) - 11) < 1e-9", ask: "Is the change a * p times the step?" },
          { name: "Many small steps come close to the exact answer", code: "import math\nassert abs(euler(1, 0.3, 0.001, 10000) - math.exp(3)) < 0.02", ask: "Is the update inside the loop, and the return after it?" },
        ],
        hints: hints("What changes in every step, and what stays the same?", "Start with p = p0. In the loop: p = p + dt * a * p.", "For a steady change c: p = p + dt * c.", "p = p0, then for step in range(steps): p = p + dt * a * p, and after the loop, return p."),
      },
    ],
    clue: ["e-euler", "Euler's method follows a rule of change in small straight steps. If a simulation goes wild, suspect the step."],
  }),
  lesson({
    id: "prep-e9", title: "Two things changing together", minutes: 25, nmaSource: ["W0D4_T3"],
    question: "What happens when two things keep changing each other?",
    scene: "Go cells wake up the stop cells. Stop cells calm the go cells down. You give the go cells one kick and then watch. \"They fight, and it is over at once,\" says your assistant. But the recording shows activity that rises, falls and rises again. Nobody kicked it a second time.",
    predict: {
      prompt: "Go cells wake stop cells, and stop cells calm go cells. After one kick, what do you expect?",
      options: [
        no("Go wins and stays high.", "one-side-wins", "What do active go cells do to the stop cells?"),
        yes("They take turns: go up, stop up, go down, stop down.", "What would decide whether that fades or goes on?"),
        no("They cancel out at once.", "links-are-instant", "When go cells wake the stop cells, do those respond in no time at all?"),
      ],
      hints: hints("When go is high, what happens to stop? And what does that do to go?", "Follow the loop round once, slowly.", "Foxes eat rabbits. Many rabbits mean many foxes, then few rabbits, then few foxes.", "This is a guess, so any answer lets you continue. In the lab, you will draw the whole story as one path."),
    },
    lab: {
      lab: "linked-pair", goal: ["solved", 2],
      task: "This map has no time axis. One side shows go activity, and the other shows stop activity. The path begins at the grey dot, after the kick. Move time forward to follow it.",
      hints: hints("What does the leak do to the size of each lap?", "Leak pulls towards the middle. Link makes the path turn.", "A coin rolling round a funnel spirals in. With no friction, it would roll round for ever.", "First: leave Leak at 0.3, set Link to 1 and Time to 12. Then set Leak to 0."),
    },
    confront: { finding: "With a leak and a link, the path spiralled into the middle. Without a leak, it went round for ever, although nobody kicked it again.", ask: "Where did the second rise in the recording come from?" },
    explain: {
      ask: "How can you see a rhythm in a picture that has no time axis?",
      keyIdeas: ["Each point is the state of both at one moment", "The path shows the order of states", "A closed loop means the same states come back", "A spiral inwards means the rhythm fades"],
      sample: "Each dot says how active both groups are at one moment. If the path comes back to where it was, the same states repeat, and that is a rhythm. If the loops shrink, the rhythm dies out.",
    },
    name: {
      term: "Phase plane",
      meaning: "A map with one changing thing on each side, and a path that shows how they move together. On a [[nullcline]], one of them stands still for a moment. It is like a map with your walk drawn on it. But this path hides how long each part took.",
      equation: {
        spoken: "Go changes by minus its leak, minus the push from stop.",
        numbers: "Leak 0.3, link 1, E = 10, I = 0: −0.3 × 10 − 1 × 0 = −3",
        parts: [{ show: "dE/dt", means: "How fast go activity changes." }, "= −", { show: "leak", means: "How fast activity fades by itself.", lab: "Leak" }, "×", { show: "E", means: "Go activity, compared with normal." }, "−", { show: "link", means: "How strongly the groups affect each other.", lab: "Link" }, "×", { show: "I", means: "Stop activity, compared with normal." }],
        code: "dE = -leak * E - link * I",
      },
    },
    transfer: {
      prompt: "On a phase plane of two groups of neurons, the path runs into one point and stays there. What does that tell you?",
      options: [
        no("The recording stopped.", "loops-need-time", "Could both groups go on firing at a steady rate?"),
        yes("Both have settled at a steady level.", "What would the two curves against time look like then?"),
        no("The two groups keep a steady rhythm.", "loops-need-time", "What shape would the path have if the states kept coming back?"),
      ],
      hints: hints("What is true of both groups at every moment, if the point doesn't move?", "A point is one state of both.", "On a map, a walker who stays at one spot has arrived.", "Neither one changes any more. That is a fixed point: both are steady."),
    },
    code: [
      {
        level: "fill",
        task: "Follow both rules at once with Euler's method. Work out both changes first, and only then update. Fill in the rule for I: minus the leak times I, plus the link times E.",
        packages: ["numpy", "matplotlib"],
        starter: "import numpy as np\nimport matplotlib.pyplot as plt\nleak, link, dt = 0.3, 1.5, 0.01\nE, I = 10, 0\npath = []\nfor step in range(2000):\n    dE = -leak * E - link * I\n    dI = -leak * I + ___\n    E = E + dt * dE\n    I = I + dt * dI\n    path.append([E, I])\npath = np.array(path)\nplt.plot(path[:, 0], path[:, 1])\nplt.xlabel(\"Go cells\")\nplt.ylabel(\"Stop cells\")\n",
        solution: "import numpy as np\nimport matplotlib.pyplot as plt\nleak, link, dt = 0.3, 1.5, 0.01\nE, I = 10, 0\npath = []\nfor step in range(2000):\n    dE = -leak * E - link * I\n    dI = -leak * I + link * E\n    E = E + dt * dE\n    I = I + dt * dI\n    path.append([E, I])\npath = np.array(path)\nplt.plot(path[:, 0], path[:, 1])\nplt.xlabel(\"Go cells\")\nplt.ylabel(\"Stop cells\")\n",
        notes: { "leak, link, dt = 0.3, 1.5, 0.01": "Three names filled in one line.", "    dE = -leak * E - link * I": "Go fades by itself, and stop pushes it down.", "    dI = -leak * I + ___": "Stop fades by itself. What wakes it up?", "plt.plot(path[:, 0], path[:, 1])": "Stop against go. Time is not on any axis." },
        tests: [{ name: "The path spirals in to the middle", code: "assert path[:, 1].max() > 5 and abs(path[-1]).max() < 0.1", ask: "Which group wakes up the stop cells, and how strongly?" }],
        hints: hints("What wakes the stop cells?", "The link, times the activity of the other group.", "In the line above, stop pushes go down: - link * I.", "The gap is link * E."),
      },
      {
        level: "write",
        task: "Write a function kick(leak, link) that starts at E = 10 and I = 0. It takes 1000 steps of 0.01 with the two rules and returns E and I at the end. End it with return E, I.",
        starter: "",
        solution: "def kick(leak, link):\n    E, I = 10, 0\n    for step in range(1000):\n        dE = -leak * E - link * I\n        dI = -leak * I + link * E\n        E = E + 0.01 * dE\n        I = I + 0.01 * dI\n    return E, I\n",
        tests: [
          { name: "With no link, stop stays at 0 and go fades", code: "E, I = kick(0.3, 0)\nassert I == 0 and 0.4 < E < 0.6", ask: "Does E lose leak * E in every step?" },
          { name: "With a link and no leak, both stay alive", code: "E, I = kick(0, 1.5)\nassert 9 < (E ** 2 + I ** 2) ** 0.5 < 12", ask: "Are the signs of the two link terms opposite?" },
          { name: "Both changes are found before either update", code: "import math\nE, I = kick(0.5, 1)\nsize = 10\nfor s in range(1000): size *= math.sqrt((1 - 0.005) ** 2 + 0.01 ** 2)\nassert abs((E ** 2 + I ** 2) ** 0.5 - size) < 1e-6", ask: "If you update E first, which E does the rule for I see?" },
        ],
        hints: hints("What must you know before you may change E?", "Two change lines, then two update lines, all inside the loop.", "The last page has the loop. Here it needs a def around it and a return.", "Copy the loop from the last page into def kick(leak, link):, with 1000 steps, and end with return E, I."),
      },
    ],
    clue: ["e-pair", "Two things that change each other can make a rhythm. A phase plane shows it as a path: a loop, or a spiral."],
  }),
];
