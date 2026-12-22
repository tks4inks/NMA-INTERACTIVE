import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c12-1", title: "Which side are the fish on?", minutes: 20, nmaSource: ["W3D2_T1"], needsLessons: ["D4", "D6"],
    question: "Which side are the fish on?",
    scene: "A dock in the fog. The fish are either on the left or on the right, and you can't see them. Your friend sits on the left, and suddenly their rod bends. \"The fish are on the left!\" shouts your assistant. \"A bite is more likely there, so it's settled.\" Is it?",
    predict: {
      prompt: "On the fish's side, somebody gets a bite on 70% of days. On the other side, on 20%. Your friend on the left gets a bite. How likely are the fish on the left?",
      options: [
        no("70%.", "flipped-chance", "Is that the chance of a bite, or the chance of fish?"),
        yes("It depends on what you believed before.", "How would a lake look in which fish are nearly always on the right?"),
        no("100%. Bites come from fish.", "evidence-is-proof", "What happens on the other side on 20% of days?"),
      ],
      hints: hints("Can a bite also happen on the wrong side?", "Yes, on 20% of days. So a bite is a hint, and no proof.", "Wet pavement: rain, or a street sweeper? In a desert, you would think of the sweeper first.", "This is a guess, so any answer lets you continue. In the lab, you will count days."),
    },
    lab: {
      lab: "imagined-days", goal: ["solved", 3],
      task: "Imagine 100 days on this dock, and draw one square for each. Then look at what your friend does, and cross out all the days on which that didn't happen. Count what is left.",
      hints: hints("Which days fit what you have seen?", "Those that stay filled. Compare how many of them are on each side.", "Guess who: you cross out all the faces that don't fit, and count the rest.", "First: 50, and a bite. Second: 20. Third: 80, and no bite."),
    },
    confront: { finding: "The same bite led to 78% at the first lake, and to 47% at the second. And when nothing bit, a strong belief of 80% fell to 60%.", ask: "How can the same evidence lead to different beliefs, and both be sensible?" },
    explain: {
      ask: "How do you update a belief when you see something new, going by the counted days?",
      keyIdeas: ["Start with what you believed before", "Keep only the cases that fit what you saw", "The new belief is the share of those cases", "The chance of a bite if fish are there isn't the chance of fish if there is a bite"],
      sample: "I imagine 100 days, split up as I believed before. Then I keep only the days on which the thing happened that I saw. The share of days with fish on the left among these is my new belief. If fish on the left were rare to begin with, one bite can't make them likely.",
    },
    name: {
      term: "Bayes' rule",
      meaning: "Updating a belief by what you see. The belief before is the [[prior]], and the one after is the [[posterior]]. How well each answer explains what you saw is the [[likelihood]]. It is like a judge who weighs evidence. But a judge starts without an opinion. Here, a good prior helps.",
      equation: {
        spoken: "The posterior is the likelihood times the prior, divided by the evidence.",
        numbers: "0.7 × 0.5 ÷ 0.45 = 0.78",
        parts: [{ show: "posterior", means: "The belief after seeing a bite." }, "=", { show: "likelihood", means: "The chance of a bite, if fish are on the left." }, "×", { show: "prior", means: "The belief before.", lab: "Days with fish on the left, out of 100" }, "÷", { show: "evidence", means: "The chance of a bite at all." }],
        code: "posterior = likelihood * prior / evidence",
      },
    },
    transfer: {
      prompt: "A test finds a rare illness in 99% of those who have it. It also gives a false alarm in 5% of healthy people. Only 1 in 1,000 has the illness. Your test is positive. How worried should you be?",
      options: [
        no("Very. It is 99% certain.", "flipped-chance", "Of 1,000 people, how many healthy ones get an alarm?"),
        yes("A bit. Most alarms come from healthy people.", "How many of about 51 alarms are real?"),
        no("Not at all. The test is useless.", "weak-evidence-nothing", "By how much did your chance rise, from 1 in 1,000?"),
      ],
      hints: hints("Imagine 1,000 people. Who gets an alarm?", "The 1 who is ill, and about 50 healthy ones.", "In the lab, a bite at the second lake left you at 47%.", "1 of about 51 alarms is real: 2%. That is far more than 0.1%, and far less than 99%."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Update a belief with counts. days_left is the number of days with fish on the left, out of 100. Fill in how many of the other days also bring a bite on the left.",
      starter: "days_left = 50\nbite_left = 0.7 * days_left\nbite_right = ___\nbelief = bite_left / (bite_left + bite_right)\nprint(belief)\n",
      solution: "days_left = 50\nbite_left = 0.7 * days_left\nbite_right = 0.2 * (100 - days_left)\nbelief = bite_left / (bite_left + bite_right)\nprint(belief)\n",
      notes: { "belief = bite_left / (bite_left + bite_right)": "Of all days with a bite, the share with fish on the left." },
      tests: [
        { name: "10 of the other days bring a bite", code: "assert abs(bite_right - 10) < 1e-9", ask: "How many days are left for the other side, and what share of them has a bite?" },
        { name: "The new belief is 78%", code: "assert abs(belief - 35 / 45) < 1e-9", ask: "Is the chance on the wrong side 0.2?" },
      ],
      hints: hints("How many days have fish on the right?", "100 minus days_left.", "For 30 days and a chance of 0.4: 0.4 * 30.", "The gap is 0.2 * (100 - days_left)"),
    }],
    clue: ["c12-update", "A new belief combines what I expected with what I saw."],
  }),
  lesson({
    id: "c12-2", title: "Who should you trust?", minutes: 20, nmaSource: ["W3D2_T2"], needsLessons: ["D4", "F4"],
    question: "Who should you trust: your expectation, or your eyes?",
    scene: "Astrocat floats through space with a jetpack and no thumbs. You steer from Earth. You expect the cat near its favourite spot, chasing the space mouse. Then its collar crackles: \"Position... six...\" Your assistant wants to believe the collar. Or your feeling. They toss a coin.",
    predict: {
      prompt: "You expect Astrocat at 0, and the collar says 6. You are quite sure, and the collar is noisy. What is your best guess?",
      options: [
        no("6. A measurement beats a feeling.", "measurement-always-wins", "What if the collar were off by 10 half of the time?"),
        yes("Somewhere between, closer to 0.", "What decides how close?"),
        no("3. The middle is always fair.", "middle-is-fair", "Would you give a drunken witness the same say as a sober one?"),
      ],
      hints: hints("Which of the two is more reliable here?", "Your expectation. So it should count for more.", "Two friends guess a price. One of them works in the shop.", "This is a guess, so any answer lets you continue. In the lab, you will make each source sharp or vague."),
    },
    lab: {
      lab: "two-sources", goal: ["solved", 3],
      task: "Each curve shows a belief about where Astrocat is. A narrow curve means: quite sure. The pale one is your expectation, and the dashed one the reading of the collar. The filled one is both together.",
      hints: hints("What does the filled curve do, when one of the others gets narrower?", "It moves towards it.", "In a tug of war, the stronger side pulls the knot over.", "First: 6, vague 4, noisy 1. Second: vague 1, noisy 4. Third: 2 and 2."),
    },
    confront: { finding: "With the same reading of 6, your best guess was 5.6 once, and 0.4 another time. With both at a spread of 2, the blend had a spread of only 1.41.", ask: "Why is the blend surer than either of its sources?" },
    explain: {
      ask: "How do you combine two uncertain sources? What do you gain?",
      keyIdeas: ["Each source counts by how certain it is", "The narrow one pulls harder", "The result lies between them", "Together, they are more certain than either one alone"],
      sample: "I weigh each source by how sure it is. A sharp measurement pulls my guess close, and a noisy one hardly moves it. The best guess lies somewhere between the two. And I am surer than before, because two hints that roughly agree rule out more places than one.",
    },
    name: {
      term: "Precision",
      meaning: "How sharp a belief is: 1 divided by the squared spread. In a blend, each source counts by its precision. It is like a club where some members have two votes. But if you misjudge how noisy a source is, your blend is off.",
      equation: {
        spoken: "The best guess is the reading times its share of the precision.",
        numbers: "Spreads 4 and 1: 6 × 1 ÷ (1 + 0.0625) = 5.6",
        parts: [{ show: "guess", means: "The middle of the blend." }, "=", { show: "m", means: "The reading.", lab: "The collar's reading" }, "×", { show: "p_m", means: "The reading's precision.", lab: "How noisy the collar is" }, "÷ (", { show: "p_m", means: "The reading's precision.", lab: "How noisy the collar is" }, "+", { show: "p_0", means: "The precision of your expectation.", lab: "How vague your expectation is" }, ")"],
        code: "guess = m * p_m / (p_m + p_0)",
      },
    },
    transfer: {
      prompt: "In thick fog, drivers often go faster than they think. Which explanation fits this lesson?",
      options: [
        no("In fog, people don't use their eyes at all.", "vague-means-nothing", "Do they still see something?"),
        yes("The picture is faint, so an expectation of slow movement pulls harder.", "How would you test that?"),
        no("Fog makes the car's speedometer slower.", "world-not-belief", "Is it the car or the belief that is off?"),
      ],
      hints: hints("What happens to the reading, when you see less contrast?", "It gets vaguer. So what you expect counts for more.", "In the dark, you see what you expect on the chair: a coat, or a cat.", "If brains expect slow movement, faint pictures look slower. The idea fits experiments, but it's still debated."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Multiply two bell curves on a grid. expected and reading are given for all places x. Store their product in blend, and divide it by its sum. Then store the best guess in guess: np.sum(x * blend).",
      starter: "import numpy as np\nx = np.arange(-10, 10.01, 0.1)\nexpected = np.exp(-x ** 2 / (2 * 4 ** 2))\nreading = np.exp(-(x - 6) ** 2 / (2 * 1 ** 2))\n",
      solution: "import numpy as np\nx = np.arange(-10, 10.01, 0.1)\nexpected = np.exp(-x ** 2 / (2 * 4 ** 2))\nreading = np.exp(-(x - 6) ** 2 / (2 * 1 ** 2))\nblend = expected * reading\nblend = blend / np.sum(blend)\nguess = np.sum(x * blend)\nprint(guess)\n",
      tests: [
        { name: "The blend adds up to 1", code: "import numpy as np\nassert abs(np.sum(blend) - 1) < 1e-9", ask: "Did you divide by the sum after multiplying?" },
        { name: "The best guess is about 5.65", code: "assert abs(guess - 5.647) < 0.01", ask: "Do you multiply the two curves place by place, or add them?" },
      ],
      hints: hints("What does a place need, to be likely in the blend?", "Both curves must allow it. That is why you multiply.", "For dice: chances = a * b, then chances / np.sum(chances).", "blend = expected * reading, then blend = blend / np.sum(blend), then guess = np.sum(x * blend)"),
    }],
    clue: ["c12-trust", "The more certain source pulls harder, and two sources together are surer than one."],
  }),
  lesson({
    id: "c12-3", title: "Is the likeliest answer the best choice?", minutes: 20, nmaSource: ["W3D2_T1", "W3D2_T2"], needsLessons: ["D3"],
    question: "Is the likeliest answer also the best choice?",
    scene: "You know roughly where the space mouse is. You are about to send Astrocat there. \"Straight at the most likely spot,\" says your assistant. \"What else?\" Then you notice the blinking light to the right of it: a satellite, very hard and very expensive.",
    predict: {
      prompt: "The mouse is most likely at 0. If Astrocat ends up too far right, it hits a satellite. Where do you aim?",
      options: [
        no("At 0. That is the most likely place.", "likeliest-is-best", "What does it cost if the mouse is at −3 and you are at 0?"),
        yes("A bit to the left of 0.", "How far? What does it depend on?"),
        no("Nowhere. It is too risky.", "risk-means-stop", "What does it cost never to catch a mouse?"),
      ],
      hints: hints("Are the two kinds of miss equally bad?", "No. Too far right costs far more.", "You leave for the airport early, although the drive most likely takes 40 minutes.", "This is a guess, so any answer lets you continue. In the lab, you will search for the cheapest aim."),
    },
    lab: {
      lab: "cost-of-being-wrong", goal: ["solved", 3],
      task: "The upper chart is your belief about where the mouse is. The lower one says what a miss costs. Under both, you see the average cost of your aim. Make it as small as you can.",
      hints: hints("Which kind of miss do you want to avoid?", "The expensive one. So move away from that side, until the other side costs too much.", "You take an umbrella at a 30% chance of rain, because carrying it costs little.", "First: 0. Second: −4 with the satellite. Third: spread 1, and −1."),
    },
    confront: { finding: "Your belief stayed the same, and the best aim moved from 0 to −4. When the belief got sharper, it moved back to −1.", ask: "What went into the best choice, besides the belief?" },
    explain: {
      ask: "Why can the best choice differ from the likeliest answer?",
      keyIdeas: ["A decision needs a belief and the costs", "Work out the average cost of each choice", "Take the choice with the lowest one", "The less sure you are, the more the costs matter"],
      sample: "A belief tells me what is likely. It doesn't tell me what a mistake costs. If one side is much worse, I should keep away from it, even though I don't think I'm wrong. The more certain I am, the smaller that detour gets.",
    },
    name: {
      term: "Expected cost",
      meaning: "The average cost of a choice, over everything that might be true, weighted by how likely it is. If you count gains instead, it is called [[expected utility]]. It is like choosing an insurance. But there, prices are on paper. Mostly, somebody has to say how bad a miss would be.",
      equation: {
        spoken: "The expected cost is the sum of each chance times its cost.",
        numbers: "0.6 × 0 + 0.4 × 10 = 4",
        parts: [{ show: "expected cost", means: "What a choice costs on average." }, "=", { show: "Σ", means: "Add up over everything that may be true." }, { show: "p", means: "How likely it is.", lab: "Spread of your belief" }, "×", { show: "cost", means: "What your choice costs in that case.", lab: "Danger" }],
        code: "expected = np.sum(p * cost)",
      },
    },
    transfer: {
      prompt: "The mouse is 60% sure that the brighter picture is on the left. A correct turn to the left earns 1 drop, and one to the right earns 3. What should it choose?",
      options: [
        no("Left. That is more likely.", "likeliest-is-best", "How many drops does each side bring on average?"),
        yes("Right. On average, that brings more.", "How sure of left would it have to be, to choose left?"),
        no("It makes no difference.", "costs-dont-matter", "What are 0.6 × 1 and 0.4 × 3?"),
      ],
      hints: hints("How much does each choice bring on average?", "Left: 0.6 × 1. Right: 0.4 × 3.", "A raffle ticket with fewer chances can be better, if the prize is larger.", "0.6 drops against 1.2 drops. Right wins, although left is more likely."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "belief holds the chance of each place in x. A miss to the right costs 5 per step, and one to the left costs 1. Write cost(aim), which returns np.sum(belief * c), where c = np.where(aim > x, 5 * (aim − x), x − aim). Then store the best of all aims in best.",
      starter: "import numpy as np\nx = np.arange(-20, 20.01, 0.1)\nbelief = np.exp(-x ** 2 / (2 * 4 ** 2))\nbelief = belief / np.sum(belief)\naims = np.arange(-8, 8.01, 0.5)\n",
      solution: "import numpy as np\nx = np.arange(-20, 20.01, 0.1)\nbelief = np.exp(-x ** 2 / (2 * 4 ** 2))\nbelief = belief / np.sum(belief)\naims = np.arange(-8, 8.01, 0.5)\ndef cost(aim):\n    c = np.where(aim > x, 5 * (aim - x), x - aim)\n    return np.sum(belief * c)\nbest = aims[np.argmin([cost(a) for a in aims])]\nprint(best)\n",
      tests: [
        { name: "Aiming at 0 costs about 9.6", code: "assert abs(cost(0) - 9.57) < 0.05", ask: "Does the right side cost 5 per step, and the left side 1?" },
        { name: "The best aim is −4", code: "assert best == -4", ask: "np.argmin gives a place in the list. Did you look up the aim at that place?" },
      ],
      hints: hints("What does one aim cost, if the mouse is at one certain place?", "That is c. Then weigh it by the belief, and add up.", "The smallest of a few: xs[np.argmin([f(v) for v in xs])].", "def cost(aim): c = np.where(aim > x, 5 * (aim - x), x - aim), then return np.sum(belief * c). best = aims[np.argmin([cost(a) for a in aims])]"),
    }],
    clue: ["c12-cost", "Good decisions weigh beliefs and costs. The likeliest answer isn't always the best choice."],
  }),
];

const cold = [
  lesson({
    id: "c12-cold1", title: "Whose voice is that?", minutes: 20, nmaSource: ["W3D2_T3"], needsLessons: ["D4", "D6"],
    question: "Whose voice is that?",
    scene: "A puppet show. The puppet opens its mouth, and it speaks! Of course, the voice comes from behind the curtain, a good bit to the side. You know that. And you still hear it from the puppet's mouth. Your assistant is looking for the tiny loudspeaker.",
    predict: {
      prompt: "The voice is moved further and further away from the puppet. What will the audience hear?",
      options: [
        no("The voice always seems to come from the puppet.", "always-merged", "Even if it comes from the back of the room?"),
        yes("At first it sticks to the puppet. From some distance on, it breaks away.", "What decides where it breaks?"),
        no("The voice is always heard where it is.", "senses-are-cameras", "Where do you hear the voices in a cinema?"),
      ],
      hints: hints("How likely is it that voice and puppet belong together?", "Very likely, if they are close. Hardly, if they are far apart.", "You hear a bark, and see a dog nearby. If the bark comes from upstairs, it is another dog.", "This is a guess, so any answer lets you continue. In the lab, you will move the voice."),
    },
    lab: {
      lab: "one-or-two", goal: ["solved", 3],
      task: "This model listener blends what it hears with what it expects: mostly, voices come from the puppet at 0, and now and then from anywhere. The curve shows where a voice seems to be. On the dashed line, it would be heard where it is.",
      hints: hints("Where does the curve lie flat, and where does it climb steeply?", "Near the puppet, it is flat. In the middle, it jumps up.", "A magnet holds a nail that is near, and lets go of one that is far.", "First: 2.5. Second: 4.5. Third: 2.5, and 50%."),
    },
    confront: { finding: "A voice at 2.5 seemed to come from 0.6. At 4.5, it was heard nearly where it was. And when other voices were common, the same 2.5 became 1.6.", ask: "What did the listener have to decide first, before it could blend anything?" },
    explain: {
      ask: "When does it make sense to blend two senses, and when doesn't it?",
      keyIdeas: ["First ask if both have the same cause", "If they fit together, one cause is likely, so blend", "If they are far apart, keep them separate", "What you expect moves the border"],
      sample: "Blending helps only if both senses tell about the same thing. So I first ask how likely one cause is. If the voice is near the puppet, I take them together. If it is far away, I treat them as two things. How quickly I let go depends on how often there are other voices.",
    },
    name: {
      term: "Causal inference",
      meaning: "Working out which cause lies behind what you notice: one, or two. It is like asking if two noises at night belong to one cat. But you can switch on the light. This model fits what people report in such experiments quite well. Whether the brain does these sums, we don't know.",
    },
    transfer: {
      prompt: "In a badly dubbed film, the lips and the voice are two seconds apart. Why doesn't your brain merge them?",
      options: [
        no("Because the film is in another language.", "meaning-decides", "Does it bother you in a well dubbed film?"),
        yes("Because they no longer seem to have one cause.", "What if they were only a tenth of a second apart?"),
        no("Because eyes and ears never work together.", "senses-are-separate", "What happened with the puppet?"),
      ],
      hints: hints("What distance was that in the lab: near, or far?", "Far. This time, it is a distance in time.", "Lightning and thunder: far apart, and you count the seconds between them.", "A small delay gets merged. With two seconds, one cause is unlikely."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Work out the chance that a voice heard at 2.5 belongs to the puppet. bell gives how likely a place is. The puppet's voice has a spread of about 1.12, and other voices one of about 10. Fill in the weight of the other voices.",
      starter: "import numpy as np\ndef bell(x, spread):\n    return np.exp(-x ** 2 / (2 * spread ** 2)) / spread\n\nheard = 2.5\npuppet = 0.95 * bell(heard, 1.12)\nother = ___\nchance = puppet / (puppet + other)\nprint(chance)\n",
      solution: "import numpy as np\ndef bell(x, spread):\n    return np.exp(-x ** 2 / (2 * spread ** 2)) / spread\n\nheard = 2.5\npuppet = 0.95 * bell(heard, 1.12)\nother = 0.05 * bell(heard, 10)\nchance = puppet / (puppet + other)\nprint(chance)\n",
      notes: { "chance = puppet / (puppet + other)": "Bayes' rule once more: the share of one cause among all that fit." },
      tests: [{ name: "It is the puppet with a chance of about 93%", code: "assert abs(chance - 0.9346) < 0.005", ask: "How often do other voices speak, and what is their spread?" }],
      hints: hints("How was the puppet's weight made?", "How often it speaks, times how likely that place is for it.", "For a radio that plays 20% of the time, with a spread of 3: 0.2 * bell(heard, 3).", "The gap is 0.05 * bell(heard, 10)"),
    }],
    clue: ["c12-puppet", "Before blending two senses, ask if they have one cause. What is far apart should stay apart."],
  }),
];

export const c12 = {
  number: 12,
  lessons,
  cold,
  board: {
    track: "12",
    title: "How sure should you be?",
    intro: "Mission control has three open questions before Astrocat may land. The assistant has written answers for all of them, in large and certain letters. Swap them for better ones.",
    decoys: [
      { id: "x12-flip", text: "If a bite is 70% likely with fish, then fish are 70% likely with a bite." },
      { id: "x12-prior", text: "A prior is a prejudice. Good scientists have none." },
      { id: "x12-top", text: "The best choice is always the most likely one." },
    ],
    blanks: [
      { id: "b1", prompt: "What do we believe, now that the signal has come in?", answer: "c12-update", ask: "Which card says how a belief changes?" },
      { id: "b2", prompt: "The collar and our expectation disagree. Whom do we follow?", answer: "c12-trust", ask: "Which card is about two sources?" },
      { id: "b3", prompt: "We know where the mouse probably is. Do we aim there?", answer: "c12-cost", ask: "Which card also asks what a miss would cost?" },
    ],
    solved: "Astrocat lands a bit left of the mouse, and well away from the satellite. The mouse is surprised. You are not, or only a little: you had put it at 12%.",
  },
  report: project({
    id: "c12-report", title: "Faint pictures, unequal rewards", minutes: 20, nmaSource: [], figure: "c12",
    question: "What should the mouse choose when the pictures are faint?",
    beats: [
      { kind: "scene", text: "One side has been rewarded more often lately: the right one, on 80% of trials. Your page shows how often an ideal mouse would turn right, for every difference between the two pictures. One line is for clear pictures, and one for faint ones." },
      { kind: "explain", ask: "What should the mouse choose when the pictures are faint, and why?", keyIdeas: ["Faint pictures are a vague source", "So the expectation from recent rewards counts more", "With clear pictures, the eyes win"], sample: "If the pictures are faint, the eyes tell the mouse little. Then it should lean on what it has learned: right has paid off more often. So it should turn right, unless the left picture is much stronger. With clear pictures, it should trust its eyes." },
      { kind: "explain", ask: "How could you find out if real mice do this? What would speak against it?", keyIdeas: ["Compare faint and clear trials", "The side with more rewards should matter more on faint ones", "If it matters equally on all trials, the idea is in trouble"], sample: "I would sort the trials by how faint the pictures were. If the mouse weighs its sources, the side with more rewards should pull most on faint trials. If it pulls equally on all trials, the mouse only has a habit, and doesn't weigh anything." },
      { kind: "clue", clueId: "c12-page", text: "I can say what a sensible mouse would do when it sees little, and how to test that." },
    ],
  }),
  misconceptions: {
    "flipped-chance": { belief: "The chance of the evidence, given the cause, is the chance of the cause, given the evidence.", tempting: "Both sentences use the same words.", counterexample: "With a bite chance of 70%, the belief in fish was 78% at one lake and 47% at another." },
    "evidence-is-proof": { belief: "One fitting observation settles the question.", tempting: "It fits so well.", counterexample: "On 20% of days, there is a bite on the wrong side." },
    "weak-evidence-nothing": { belief: "Evidence that doesn't settle the question is useless.", tempting: "You are still not sure.", counterexample: "The test raised the chance from 0.1% to 2%, twenty times as much." },
    "measurement-always-wins": { belief: "A measurement always beats an expectation.", tempting: "It is a number from a device.", counterexample: "With a noisy collar, the best guess moved only from 0 to 0.4." },
    "middle-is-fair": { belief: "The best guess is always halfway between two sources.", tempting: "It sounds fair.", counterexample: "With a sharp reading, the best guess was 5.6 out of 6." },
    "vague-means-nothing": { belief: "A vague source is ignored completely.", tempting: "It says so little.", counterexample: "It pulls less, but it still pulls." },
    "world-not-belief": { belief: "If something looks different, the world has changed.", tempting: "You see it with your own eyes.", counterexample: "The car is as fast as before. Only the blend in the head is different." },
    "likeliest-is-best": { belief: "The best choice is always the most probable one.", tempting: "Why bet on something less likely?", counterexample: "With the satellite, the best aim was at −4, and the likeliest place at 0." },
    "risk-means-stop": { belief: "If something is risky, do nothing.", tempting: "Nothing can go wrong then.", counterexample: "Doing nothing has costs as well. Add them up like the others." },
    "costs-dont-matter": { belief: "Costs don't belong in a sensible decision.", tempting: "Truth should count, and not money.", counterexample: "60% for 1 drop brings 0.6. 40% for 3 drops brings 1.2." },
    "always-merged": { belief: "What you see always captures what you hear.", tempting: "It works so well in the cinema.", counterexample: "At 4.5, the voice let go of the puppet." },
    "senses-are-cameras": { belief: "The senses report the world as it is.", tempting: "It feels like that.", counterexample: "A voice at 2.5 seemed to come from 0.6." },
    "meaning-decides": { belief: "Voice and lips are merged if you understand the words.", tempting: "Understanding feels like the main thing.", counterexample: "A well dubbed film works, in any language." },
    "senses-are-separate": { belief: "Seeing and hearing have nothing to do with each other.", tempting: "They use different organs.", counterexample: "The puppet's moving mouth moved the voice." },
  },
  words: {
    evidence: "What you have seen or measured. In Bayes' rule, also how likely that was in all.",
    precision: "How sharp a belief or a measurement is: 1 divided by the squared spread.",
    guess: "Your best single answer.",
    m: "In formulas, often a measurement.",
    p_m: "The precision of a measurement.",
    p_0: "The precision of what you expected before.",
    cost: "How bad an outcome is, as a number.",
    "expected cost": "The average cost of a choice, over everything that may be true.",
    "expected utility": "The average gain of a choice, over everything that may be true.",
    "causal inference": "Working out which causes lie behind what you see and hear.",
  },
};
