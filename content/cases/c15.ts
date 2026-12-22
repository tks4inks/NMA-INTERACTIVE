import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c15-1", title: "What happens if you poke it?", minutes: 20, nmaSource: ["W3D5_T1"], needsLessons: ["A5", "D1"],
    question: "What happens if you poke it?",
    scene: "Whenever neuron 4 fires, neuron 3 has fired a moment before. \"So 3 drives 4,\" says your assistant, and draws an arrow. Or something else drives both of them. You have watched these cells for weeks. Today, you may do something new: switch one on yourself.",
    predict: {
      prompt: "You want to know whether neuron 1 drives neuron 3. What is the best way to find out?",
      options: [
        no("Watch both for as long as possible.", "watching-is-enough", "What if a third cell drives both?"),
        yes("Switch neuron 1 on at random moments, and compare.", "What would you compare with what?"),
        no("Switch it on whenever the mouse looks alert.", "poke-when-handy", "What else changes when a mouse is alert?"),
      ],
      hints: hints("How do you find out which switch belongs to which lamp?", "You flip it, and see what changes.", "Does watering help? Water a random half of the pots, not the half in the sun.", "This is a guess, so any answer lets you continue. In the lab, you will poke six neurons."),
    },
    lab: {
      lab: "poke-a-neuron", goal: ["solved", 3],
      task: "Six neurons are wired up, and you can't see the wires. On each trial, a coin decides whether your neuron is switched on. The bars show how much the others change: their average with it on, minus their average with it off.",
      hints: hints("Which bars stay, when you add trials?", "Bars made by chance shrink. A real effect stays where it is.", "One rainy day says little about the climate. A hundred say more.", "First: neuron 1 with 400 trials. Second: neuron 2. Third: neuron 4."),
    },
    confront: { finding: "With 10 trials, nearly every bar was up or down. With 400, neuron 1 changed only neuron 3, neuron 2 changed two others, and neuron 4 changed nobody.", ask: "What did the poke show you, that watching could not?" },
    explain: {
      ask: "Why does poking at random show a cause, when watching doesn't?",
      keyIdeas: ["The coin decides, so nothing else goes along with it", "On and off trials are alike in everything but the poke", "So a lasting difference comes from the poke", "You need enough trials to tell it from chance"],
      sample: "If I only watch, a third thing could drive both cells. But a coin knows nothing about the brain. So trials with and without the poke are the same on average, except for the poke itself. If another cell then changes, the poke did it. With few trials, chance can look like an effect.",
    },
    name: {
      term: "Intervention",
      meaning: "Changing one thing yourself, and watching what follows. If a coin decides when, it is a [[randomised]] experiment. It is like flipping a switch to find its lamp. But a lamp is on or off, and a neuron gives a noisy answer. So you compare averages. Even then, you don't know the way: the effect may pass through cells that you don't see.",
      equation: {
        spoken: "The effect is the average with the poke, minus the average without it.",
        numbers: "On: 1.96. Off: 1.0. Effect: 0.96",
        parts: [{ show: "effect", means: "What the poke changes." }, "=", { show: "x̄", low: "on", means: "The average on trials with the poke.", lab: "Neuron that you switch on" }, "−", { show: "x̄", low: "off", means: "The average without it.", lab: "Trials" }],
        code: "effect = x[on].mean() - x[~on].mean()",
      },
    },
    transfer: {
      prompt: "Patients who choose a new medicine recover faster than those who don't. Does it work?",
      options: [
        no("Yes. The difference is large.", "strong-means-cause", "Who chooses a new medicine: the sickest, or the fittest?"),
        yes("We can't tell yet. Let chance decide who gets it, and compare again.", "Why is chance better than a doctor's choice here?"),
        no("Yes, if we ask enough patients.", "more-data-fixes", "Would a larger group change who chooses it?"),
      ],
      hints: hints("What else might differ between the two groups?", "Their age, their money, how ill they are.", "People who own a yacht live longer. The yacht isn't medicine.", "Only a random choice makes the groups alike in all of that."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "on holds True for each trial with a poke. activity has a row for each trial, and a column for each of 6 neurons. Store the effect on each neuron in effect: the mean of the rows with on, minus the mean of the rows with ~on. Use axis=0. Then store the neuron with the largest effect in strongest.",
      starter: "import numpy as np\nrng = np.random.default_rng(15)\non = rng.random(400) < 0.5\nactivity = rng.normal(size=(400, 6))\nactivity[:, 2] += 1.0 * on\nactivity[:, 4] += 0.5 * on\n",
      solution: "import numpy as np\nrng = np.random.default_rng(15)\non = rng.random(400) < 0.5\nactivity = rng.normal(size=(400, 6))\nactivity[:, 2] += 1.0 * on\nactivity[:, 4] += 0.5 * on\neffect = activity[on].mean(axis=0) - activity[~on].mean(axis=0)\nstrongest = np.argmax(effect)\nprint(np.round(effect, 2), strongest)\n",
      tests: [
        { name: "There is one effect for each neuron", code: "import numpy as np\nassert effect.shape == (6,) and np.allclose(effect, activity[on].mean(axis=0) - activity[~on].mean(axis=0))", ask: "Do you average over the trials, which are the rows?" },
        { name: "Neuron number 2 changes most", code: "assert strongest == 2", ask: "Which NumPy tool gives the place of the largest value?" },
      ],
      hints: hints("Which rows belong to which group?", "activity[on] takes the rows with a poke, and activity[~on] the others.", "For one neuron: x[on].mean() - x[~on].mean().", "effect = activity[on].mean(axis=0) - activity[~on].mean(axis=0), and strongest = np.argmax(effect)"),
    }],
    clue: ["c15-poke", "Interventions at random moments can reveal cause."],
  }),
  lesson({
    id: "c15-2", title: "When does correlation fool you?", minutes: 20, nmaSource: ["W3D5_T2"], needsLessons: ["D1", "F5"],
    question: "When does correlation fool you?",
    scene: "Poking takes weeks for each cell. \"No need,\" says your assistant. \"We have recordings of all of them. Whoever fires after somebody else is wired to them.\" On a small network of 6 cells, it works beautifully. So your assistant has already ordered frames for the map of the whole brain.",
    predict: {
      prompt: "In a network of 6 neurons, correlations show the wires quite well. What happens with 30 neurons?",
      options: [
        no("The map gets better, because there is more data.", "more-data-fixes", "More data about what?"),
        yes("The map gets worse. Many neurons rise and fall together for other reasons.", "What reasons could there be?"),
        no("It stays as good as it was.", "scales-by-itself", "How many pairs could share a common driver?"),
      ],
      hints: hints("Do two people who carry umbrellas know each other?", "No, but the rain knows both of them.", "All clocks in a town strike at once, without a wire between them.", "This is a guess, so any answer lets you continue. In the lab, you will grow the network."),
    },
    lab: {
      lab: "grow-the-network", goal: ["solved", 3],
      task: "On the left are the true wires, which you never see in a real brain. On the right is the map made from correlations: how strongly each neuron follows each other one, a moment later. Grow the network, and compare.",
      hints: hints("What happens to the pale squares on the right, as the network grows?", "They turn dark. The map shows links where there are none.", "At a party, more guests know the host than know each other. And yet they all arrive together.", "First: 6 neurons. Second: 30. Third: 30, with 4,000 moments."),
    },
    confront: { finding: "With 6 neurons, the map matched with 0.8 or more. With 30, it was below 0.25. Eight times as much data hardly changed that.", ask: "The correlations were real, and measured well. What was wrong, then?" },
    explain: {
      ask: "Where do the false links come from? Why doesn't more data help?",
      keyIdeas: ["A few slow neurons drive many others", "Those others then rise and fall together", "Correlation shows this as a link between them", "More data removes chance, and this isn't chance"],
      sample: "If one cell drives ten others, those ten go up and down together. The map draws links between all of them, though there are no wires. That isn't bad luck, so it doesn't go away with more data. I only get a more precise picture of the wrong thing.",
    },
    name: {
      term: "Confounding",
      meaning: "A shared cause makes two things go together, though neither drives the other. The shared cause is called a [[confounder]]. It is like ice cream and sunburn: both rise in summer. But there, you know about the sun. In a brain, you often don't know what you haven't measured.",
    },
    transfer: {
      prompt: "A study with a million people finds that night owls have more heart trouble. What follows?",
      options: [
        no("Going to bed early protects your heart. A million can't be mistaken.", "more-data-fixes", "What do a million people change about a shared cause?"),
        yes("The two go together. Something else, such as shift work, could cause both.", "How could you test that?"),
        no("Heart trouble keeps people awake. That is the only way round.", "strong-means-cause", "Is there any third possibility?"),
      ],
      hints: hints("What could make somebody a night owl, and also hurt their heart?", "Work at night, stress, or long hours of sitting.", "Firefighters are seen at most large fires. They didn't light them.", "A large study makes chance unlikely. It leaves shared causes as they are."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "One hidden cell drives A and B. There is no wire between A and B. First, look at their correlation. Then take the hidden cell's part away from both, and look again. Fill in the line for what is left of B.",
      starter: "import numpy as np\nrng = np.random.default_rng(16)\nhidden = rng.normal(size=5000)\nA = 2 * hidden + rng.normal(size=5000)\nB = 3 * hidden + rng.normal(size=5000)\n\nbefore = np.corrcoef(A, B)[0, 1]\nA_left = A - 2 * hidden\nB_left = ___\nafter = np.corrcoef(A_left, B_left)[0, 1]\nprint(round(before, 2), round(after, 2))\n",
      solution: "import numpy as np\nrng = np.random.default_rng(16)\nhidden = rng.normal(size=5000)\nA = 2 * hidden + rng.normal(size=5000)\nB = 3 * hidden + rng.normal(size=5000)\n\nbefore = np.corrcoef(A, B)[0, 1]\nA_left = A - 2 * hidden\nB_left = B - 3 * hidden\nafter = np.corrcoef(A_left, B_left)[0, 1]\nprint(round(before, 2), round(after, 2))\n",
      notes: { "before = np.corrcoef(A, B)[0, 1]": "np.corrcoef gives a small table. The number at row 0, column 1 is the correlation of A with B." },
      tests: [
        { name: "A and B go together strongly, without a wire", code: "assert before > 0.8", ask: "Did you change one of the first lines?" },
        { name: "Without the hidden cell, nothing is left", code: "assert abs(after) < 0.05", ask: "How strongly does the hidden cell drive B?" },
      ],
      hints: hints("How was A cleaned?", "The hidden cell drives it with 2, so 2 * hidden was taken away.", "If C = 7 * hidden + noise, then C_left = C - 7 * hidden.", "The gap is B - 3 * hidden"),
    }],
    clue: ["c15-shared", "Hidden shared causes create false links."],
  }),
  lesson({
    id: "c15-3", title: "Can a regression see what is missing?", minutes: 25, nmaSource: ["W3D5_T3"], needsLessons: ["F4", "G1"],
    question: "Can a regression see what is missing?",
    scene: "\"I have the solution,\" says your assistant. \"We ask a regression. It looks at all neurons at once, and gives each one only the credit it deserves.\" That is a good idea. You nod, and look at the recording. The electrode heard 20 cells. Around it, there are thousands more.",
    predict: {
      prompt: "A regression uses every neuron that you recorded. Is it safe from shared causes?",
      options: [
        no("Yes. It takes all of them into account.", "measured-is-enough", "What about a cell that you didn't record?"),
        yes("Only from those that are in the recording.", "What does it do with an effect whose cause it can't see?"),
        no("No. A regression is no better than a correlation.", "regression-useless", "What if the shared cause is in the recording?"),
      ],
      hints: hints("Whom can a detective accuse?", "Only people on the list of suspects.", "If the list is missing a name, somebody on it will take the blame.", "This is a guess, so any answer lets you continue. In the lab, you will hide some cells."),
    },
    lab: {
      lab: "hide-and-refit", goal: ["solved", 3],
      task: "Here are 24 neurons, and 4 of them are slow and drive many others. Try both methods. Then hide some neurons from them, and count the false links: those in the map, but not in the wiring.",
      hints: hints("What does the regression know that the correlation doesn't?", "It sees all recorded neurons at once, and asks what each one adds.", "Two musicians play together. If you have the score, you know who follows whom.", "First: regression. Second: hide the 4 slow ones. Third: 4,000 moments."),
    },
    confront: { finding: "With all neurons in view, the regression made no false link. With the 4 slow ones hidden, it made 17. Eight times as much data brought that down to 3, and not to 0.", ask: "The regression didn't warn you. How would you have noticed, without the true wiring beside it?" },
    explain: {
      ask: "What does a regression do better than a correlation, and where does it fail?",
      keyIdeas: ["It asks what each neuron adds, with the others held still", "So a shared cause in the recording gets its own credit", "If the shared cause is missing, others are blamed for it", "The numbers look fine, and nothing warns you"],
      sample: "A regression sorts out who adds what. If the slow cell is in the recording, it gets the credit, and the false links vanish. If it isn't, the model gives its credit to cells that move along with it. And it doesn't tell me. In a real brain, most cells are missing.",
    },
    name: {
      term: "Omitted variable bias",
      meaning: "A model misjudges links, because something important isn't in it. It is like a detective with a short list: somebody on it will be accused. But a detective may say \"I don't know\". A regression always gives numbers. Even a fine score doesn't tell you whether a cause is missing.",
    },
    transfer: {
      prompt: "A model of house prices uses size, age and garden. It finds that a garden adds 80,000. What could be wrong?",
      options: [
        no("Nothing. Size and age have been taken into account.", "measured-is-enough", "Where are houses with gardens usually built?"),
        yes("Location is missing. Quiet streets have gardens, and higher prices too.", "How could you check that?"),
        no("Everything. Regressions are no use.", "regression-useless", "What did it get right in your lab?"),
      ],
      hints: hints("What isn't on the list, but matters for the price?", "Where the house stands.", "In your lab, 4 missing cells were enough for 17 false links.", "The garden stands in for the location, and takes its credit."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "A slow cell drives A and B. A doesn't drive B. Fit B twice with np.linalg.lstsq(X, B, rcond=None)[0]. First with X = np.column_stack([A]), and keep its only weight as without. Then with X = np.column_stack([A, slow]), and keep the weight of A as with_slow.",
      starter: "import numpy as np\nrng = np.random.default_rng(17)\nslow = rng.normal(size=3000)\nA = slow + rng.normal(size=3000)\nB = 2 * slow + rng.normal(size=3000)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(17)\nslow = rng.normal(size=3000)\nA = slow + rng.normal(size=3000)\nB = 2 * slow + rng.normal(size=3000)\nwithout = np.linalg.lstsq(np.column_stack([A]), B, rcond=None)[0][0]\nwith_slow = np.linalg.lstsq(np.column_stack([A, slow]), B, rcond=None)[0][0]\nprint(round(without, 2), round(with_slow, 2))\n",
      tests: [
        { name: "Without the slow cell, A seems to drive B", code: "assert 0.9 < without < 1.1", ask: "Is A the only column of the first table?" },
        { name: "With it, the weight of A is close to 0", code: "assert abs(with_slow) < 0.06", ask: "Which place in the answer belongs to A?" },
      ],
      hints: hints("What changes between the two fits?", "Only the table of inputs. The second one has one more column.", "Three inputs: np.linalg.lstsq(np.column_stack([a, b, c]), y, rcond=None)[0] gives three weights.", "without = np.linalg.lstsq(np.column_stack([A]), B, rcond=None)[0][0], and the same with [A, slow] for with_slow"),
    }],
    clue: ["c15-missing", "A model misjudges links when it can't see a shared cause."],
  }),
  lesson({
    id: "c15-4", title: "Can nature run the experiment for you?", minutes: 25, nmaSource: ["W3D5_T4"], needsLessons: ["D1", "G1"],
    question: "Can nature run the experiment for you?",
    scene: "You want to know how strongly cell A drives cell B. A hidden cell drives both, and you can't reach any of them. But in the corner of the room, an old lamp flickers at random. Each time it lights up, A fires a bit more. Your assistant wants to have it repaired. Wait!",
    predict: {
      prompt: "The lamp moves only A. How can it tell you what A does to B?",
      options: [
        no("Not at all. It is a disturbance, so leave out those trials.", "nudge-is-noise", "Who tossed the coin here?"),
        yes("If B changes along with the lamp, it must be through A.", "Which other way could there be from the lamp to B?"),
        no("Any lamp near the mouse would do.", "any-nudge-works", "What if this lamp also reached B by another way?"),
      ],
      hints: hints("What does the lamp know about the hidden cell?", "Nothing. It flickers at random, like a coin.", "A power cut on random streets shows what electric light does for sleep.", "This is a guess, so any answer lets you continue. In the lab, you will use the lamp."),
    },
    lab: {
      lab: "lamp-nudge", goal: ["solved", 3],
      task: "Each dot is one experiment with 1,000 trials, and its estimate of how strongly A drives B. The dashed line is the truth, which we built in: 0.3. Compare two ways to estimate it. Then make the lamp weak, or let it cheat.",
      hints: hints("Which dots lie near the dashed line, and which only lie close together?", "Close together means precise. Near the line means right. Those are two things.", "A clock that is always ten minutes fast is precise, and never right.", "First: what the lamp changes, with the lamp at 1 or 2. Second: lamp at 0.2. Third: lamp at 2, and it reaches B."),
    },
    confront: { finding: "The plain slope said about 0.9, three times too much. With the lamp, the estimates lay around 0.3. A weak lamp made them scatter, and a lamp that also reached B shifted them all.", ask: "Which of the two problems would you notice in a real experiment?" },
    explain: {
      ask: "Why can the lamp isolate the link from A to B? What has to be true for that?",
      keyIdeas: ["It comes at random, so it has nothing to do with the hidden cell", "It must really move A, and by enough", "It must reach B only through A", "The last point can't be checked from the data alone"],
      sample: "The lamp is a coin that somebody else tosses. If B changes with it, that must have come through A. So I divide: how much B changes, by how much A changes. If the lamp hardly moves A, I divide by nearly zero. And if it also reaches B directly, I get a wrong number without a warning.",
    },
    name: {
      term: "Instrumental variable",
      meaning: "An outside nudge that moves one link of a chain, and nothing else. It is like a tax that makes some cities smoke less. Then compare their health. But a tax can also change what people eat. Data alone can't rule that out.",
      equation: {
        spoken: "The link is the change of B with the lamp, divided by the change of A with the lamp.",
        numbers: "B changes by 0.6, and A by 2: 0.6 ÷ 2 = 0.3",
        parts: [{ show: "link", means: "How strongly A drives B.", lab: "Estimate the link from" }, "=", { show: "ΔB", means: "The change of B, lamp on minus off." }, "÷", { show: "ΔA", means: "The change of A, lamp on minus off.", lab: "How strongly the lamp moves A" }],
        code: "link = (B[on].mean() - B[~on].mean()) / (A[on].mean() - A[~on].mean())",
      },
    },
    transfer: {
      prompt: "Some children start school a year earlier, only because of their birthday. What could that be good for?",
      options: [
        no("Nothing. Birthdays don't teach anybody.", "nudge-is-noise", "What does the birthday change, and who chose it?"),
        yes("It is a nudge from outside, to study what an extra year of school does.", "Could a birthday act in any other way, such as through age?"),
        no("It proves that early school is good, whatever else a birthday does.", "any-nudge-works", "Are the children also younger in class?"),
      ],
      hints: hints("Did parents, talent or money choose the birthday?", "Hardly. So it comes close to a coin.", "The lamp was useful, because it didn't care about the hidden cell.", "It is useful, if the birthday acts only through the start of school. That part needs an argument."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Do it in two stages. Stage 1: fit A from the lamp with np.polyfit(lamp, A, 1), and use np.polyval to get A_hat, the part of A that comes from the lamp. Stage 2: fit B from A_hat with np.polyfit, and store the slope in link. For comparison, store the plain slope of B on A in plain.",
      starter: "import numpy as np\nrng = np.random.default_rng(18)\nn = 20000\nlamp = rng.integers(0, 2, n)\nhidden = rng.normal(size=n)\nA = lamp + hidden + 0.5 * rng.normal(size=n)\nB = 0.3 * A + hidden + 0.5 * rng.normal(size=n)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(18)\nn = 20000\nlamp = rng.integers(0, 2, n)\nhidden = rng.normal(size=n)\nA = lamp + hidden + 0.5 * rng.normal(size=n)\nB = 0.3 * A + hidden + 0.5 * rng.normal(size=n)\nA_hat = np.polyval(np.polyfit(lamp, A, 1), lamp)\nlink = np.polyfit(A_hat, B, 1)[0]\nplain = np.polyfit(A, B, 1)[0]\nprint(round(plain, 2), round(link, 2))\n",
      tests: [
        { name: "A_hat has only two values: lamp on and lamp off", code: "import numpy as np\nassert len(np.unique(np.round(A_hat, 6))) == 2", ask: "Did you put the lamp into the line that you fitted?" },
        { name: "The two stages find a link near 0.3, and the plain slope doesn't", code: "assert 0.2 < link < 0.4 and plain > 0.9", ask: "Does the second fit use A_hat, and not A?" },
      ],
      hints: hints("Which part of A can you trust?", "The part that the lamp made, because the hidden cell has no hand in it.", "A line through points: np.polyval(np.polyfit(x, y, 1), x) gives its heights.", "A_hat = np.polyval(np.polyfit(lamp, A, 1), lamp), link = np.polyfit(A_hat, B, 1)[0], plain = np.polyfit(A, B, 1)[0]"),
    }],
    clue: ["c15-nudge", "An outside nudge can isolate a cause, if its assumptions hold."],
  }),
];

export const c15 = {
  number: 15,
  lessons,
  board: {
    track: "15",
    title: "Did it cause it?",
    intro: "A letter has arrived. \"Dear team, you can read the mouse's choice from its neurons. So do they cause it?\" Answer in four steps. Your assistant has already drafted a few sentences, and they are mistaken.",
    decoys: [
      { id: "x15-strong", text: "The link is so strong that it must be a cause." },
      { id: "x15-more", text: "With more data, any doubt will vanish." },
      { id: "x15-all", text: "We took all recorded neurons into account, so nothing is missing." },
    ],
    blanks: [
      { id: "b1", prompt: "What is the surest way to show that a cell causes something?", answer: "c15-poke", ask: "Which card changes something, at random moments?" },
      { id: "b2", prompt: "Why can two cells go together without a wire?", answer: "c15-shared", ask: "Which card explains links that aren't there?" },
      { id: "b3", prompt: "Why doesn't a regression settle the matter?", answer: "c15-missing", ask: "Which card is about what the recording lacks?" },
      { id: "b4", prompt: "And if you can't poke?", answer: "c15-nudge", ask: "Which card lets something else do the poking?" },
    ],
    solved: "Your answer goes out: \"We can read the choice. We haven't shown that these cells make it. This is the experiment that would tell.\" Act IV is closed. One thing is left. In Case 3, you wrote down a question. It is time to answer it.",
  },
  report: project({
    id: "c15-report", title: "A strict review of my own decoder", minutes: 20, nmaSource: [], figure: "c15",
    question: "What does my decoder show, and what would settle the rest?",
    beats: [
      { kind: "scene", text: "In Case 8, you built a decoder that reads the choice. Now review it, as strictly as if somebody else had made it. The figure helps: it takes away the neurons with the largest votes, trains again, and tests on hidden trials. If a neuron with a large vote were the cause, what would you expect?" },
      { kind: "explain", ask: "What does the decoder show? What happened when the largest voters were taken away?", keyIdeas: ["The activity carries information about the choice", "Without the 2 largest voters, it did about as well", "It took many losses to bring it down to guessing", "The information is spread over many cells"], sample: "The decoder is right on 81% of hidden trials, so the cells know something about the choice. Without the two largest voters, it still gets about 80%. So no single cell was needed. The information is spread out, and a large vote doesn't make a cell special." },
      { kind: "explain", ask: "What can't it show, and why not?", keyIdeas: ["A vote is a link, and not a cause", "Something hidden could drive both the cells and the choice", "More trials wouldn't change that"], sample: "It can't show that these cells make the choice. Perhaps another brain area decides, and tells both these cells and the paw. Then I could read the choice here, though nothing here causes it. Ten times as many trials would give the same answer, only more precisely." },
      { kind: "explain", ask: "Which experiment would settle it, and which result would mean what?", keyIdeas: ["Switch these cells on or off", "On trials that a coin picks", "Compare the choices with and without", "Say in advance what each result would mean"], sample: "On a random half of the trials, I would switch these cells off for a moment. If the mouse then chooses worse, they are needed for the choice. If nothing changes, they only go along with it, or others can stand in for them. I'd write that down before I start." },
      { kind: "clue", clueId: "c15-page", text: "I can say where my decoder ends, and which experiment would go further." },
    ],
  }),
  misconceptions: {
    "watching-is-enough": { belief: "If you watch for long enough, you will see who causes what.", tempting: "Sooner or later, it must show.", counterexample: "4,000 moments drew the same false links as 500." },
    "poke-when-handy": { belief: "It doesn't matter when you intervene.", tempting: "A poke is a poke.", counterexample: "If you poke only when the mouse is alert, being alert may do the work." },
    "strong-means-cause": { belief: "A strong correlation means a cause.", tempting: "It can't be an accident.", counterexample: "In your code, A and B correlated with more than 0.8, without a wire." },
    "more-data-fixes": { belief: "More data fixes confounding.", tempting: "More data fixes so many things.", counterexample: "Eight times the recording, and the map of 30 neurons was as mistaken as before." },
    "scales-by-itself": { belief: "What works for 6 neurons works for 30.", tempting: "The method is the same.", counterexample: "The match fell from above 0.8 to below 0.25." },
    "measured-is-enough": { belief: "Controlling for everything you measured is enough.", tempting: "It is all in the model.", counterexample: "The regression used all 20 visible cells, and still made 17 false links." },
    "regression-useless": { belief: "A regression is no better than a correlation.", tempting: "Both work on the same recording.", counterexample: "With all cells in view, it made no false link at all." },
    "nudge-is-noise": { belief: "A random disturbance only spoils the data.", tempting: "It wasn't planned.", counterexample: "The flickering lamp gave the best estimate of all." },
    "any-nudge-works": { belief: "Any outside nudge can isolate a cause.", tempting: "It is random, after all.", counterexample: "Once the lamp also reached B, all twelve experiments missed the truth." },
  },
  words: {
    intervention: "Changing one thing yourself, to see what follows.",
    randomised: "Decided by chance, such as a coin toss.",
    effect: "How much an intervention changes something.",
    confounding: "When a shared cause makes two things go together, though neither drives the other.",
    confounder: "The shared cause behind two things that go together.",
    "omitted variable bias": "A model's mistake about its links, because something important isn't in it.",
    "instrumental variable": "An outside nudge that changes one link of a chain, and reaches the result in no other way.",
    ΔB: "The change of B between two conditions.",
    ΔA: "The change of A between two conditions.",
  },
};
