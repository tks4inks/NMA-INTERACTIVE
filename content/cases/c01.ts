import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c01-1", title: "Who is the typical neuron?", minutes: 20, nmaSource: ["W1D1_T1"], needsLessons: ["D1", "B4"],
    question: "Who is the typical neuron?",
    scene: "The recording is in. It holds the spikes of 734 neurons, caught in one session while a mouse chose left or right. Your assistant has already worked out the average: 148 spikes a minute. \"So a typical neuron fires 148 times a minute,\" they write in the report. You look at a few cells. Nearly all of them are far quieter.",
    predict: {
      prompt: "The average is 148 spikes a minute. How many of the 734 neurons fire less than that?",
      options: [
        no("About half. That is what average means.", "mean-is-middle", "If one person in a room is a billionaire, how many are poorer than average?"),
        yes("Well over half.", "What would pull the average up so far?"),
        no("Hardly any. Most are near the average.", "most-near-mean", "What did you see when you looked at a few cells?"),
      ],
      hints: hints("What happens to an average when one value is huge?", "A few very loud neurons count for many quiet ones.", "Five pupils own 1, 1, 2, 2 and 94 books. The average is 20, and four of them own far less.", "This is a guess, so any answer lets you continue. In the lab, you will put a marker on the data and count."),
    },
    lab: {
      lab: "typical-neuron", goal: ["solved", 3],
      task: "Each bar counts neurons with that many spikes a minute. The bars stop at 600, but a few neurons go on to 1990. Move your marker, and read how many neurons are quieter.",
      hints: hints("Where is most of the crowd?", "The median has half the neurons on each side. The mean is where the bars would balance.", "For 1, 1, 2, 2 and 94, the median is 2 and the mean is 20.", "First: 98. Second: show the lines, 148. Third: without the 30 loudest, 122."),
    },
    confront: { finding: "67% of the neurons were quieter than the mean. The median was 97. Taking out 30 loud neurons moved the mean by 26, and the median by 7.", ask: "Which of the two numbers is about the crowd, and which about the crowd plus its stars?" },
    explain: {
      ask: "Why is the mean so much higher than the median here? What would you write in the report?",
      keyIdeas: ["The histogram is lopsided, with a long tail of loud neurons", "Every spike of a loud neuron counts in the mean", "The median only asks who is in the middle", "Report the median, or show the whole histogram"],
      sample: "A few neurons fire ten times as often as the rest, and they pull the mean up. The median doesn't care how loud they are. So I would write: half of the neurons fire fewer than 97 times a minute, and a few fire more than a thousand times.",
    },
    name: {
      term: "Skewed distribution",
      meaning: "A set of values with a long tail on one side. The mean leans towards the tail, and the median stays with the crowd. Think of house prices in a town with one palace. But a palace is an oddity you may ignore. Loud neurons may matter a great deal to the brain. We don't know that from their number alone.",
    },
    transfer: {
      prompt: "In a lab, most mice need 2 to 4 days to learn a task, and three mice need 60. Which sentence describes a typical mouse best?",
      options: [
        no("The mean number of days.", "mean-is-middle", "What do the three slow mice do to the mean?"),
        yes("The median number of days.", "What would you still tell the reader about the three slow mice?"),
        no("The largest number, to be safe.", "biggest-is-safest", "How many mice needed that long?"),
      ],
      hints: hints("Which side is the long tail on?", "The mean is pulled towards the slow mice.", "For 2, 3, 3 and 60, the mean is 17. Nobody is near it.", "The median, because three slow mice can't move it far."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "counts holds the spikes a minute of ten neurons. Store their mean in average, their median in middle, and the share of neurons below the mean in quieter.",
      starter: "import numpy as np\ncounts = np.array([40, 55, 60, 80, 90, 100, 120, 150, 400, 1200])\n",
      solution: "import numpy as np\ncounts = np.array([40, 55, 60, 80, 90, 100, 120, 150, 400, 1200])\naverage = np.mean(counts)\nmiddle = np.median(counts)\nquieter = np.mean(counts < average)\nprint(average, middle, quieter)\n",
      tests: [
        { name: "average and middle are right", code: "assert abs(average - 229.5) < 1e-9 and middle == 95", ask: "Did you use np.mean for one and np.median for the other?" },
        { name: "quieter is a share from 0 to 1", code: "assert abs(quieter - 0.8) < 1e-9", ask: "The mean of a mask is a share. Which comparison makes that mask?" },
      ],
      hints: hints("Which tool gives the middle value?", "np.median works like np.mean. For the share, compare all counts with average.", "The share of values above 5 in x: np.mean(x > 5).", "average = np.mean(counts), middle = np.median(counts), quieter = np.mean(counts < average)"),
    }],
    clue: ["c1-tail", "A few loud neurons pull the average up. The median tells you about the neuron in the middle."],
  }),
  lesson({
    id: "c01-2", title: "Can two neurons fire equally often and still differ?", minutes: 20, nmaSource: ["W1D1_T1"], needsLessons: ["D1", "C11"],
    question: "Can two neurons fire equally often and still differ?",
    scene: "Two neurons in the recording fire exactly ten times a second. Your assistant files them in the same folder: \"Same rate, same neuron, really.\" Then you listen to them. One goes tick, tick, tick, like a clock. The other goes tick-tick-tick, then nothing, then tick.",
    predict: {
      prompt: "Both neurons fire ten times in one second. What could tell them apart?",
      options: [
        no("Nothing. Ten spikes are ten spikes.", "count-is-all", "Would two songs with the same number of notes sound the same?"),
        yes("The waits between their spikes.", "What would a list of waits look like for the one that ticks like a clock?"),
        no("One of them must be faulty.", "irregular-is-faulty", "How would you know which one?"),
      ],
      hints: hints("What do you hear that the number ten doesn't tell you?", "Think about the silence between the spikes.", "Ten buses an hour: one every six minutes, or ten at once and then none.", "This is a guess, so any answer lets you continue. In the lab, you will change the waits and keep the count."),
    },
    lab: {
      lab: "ten-spikes", goal: ["solved", 3],
      task: "The top picture shows ten spikes in one second. The bars below show the wait before each spike. Change how irregular they are, and watch what changes and what doesn't.",
      hints: hints("Which of the four numbers never moves?", "The average wait stays at 100 milliseconds. Watch the longest one, and the spread.", "Waits of 100, 100 and waits of 20, 180 have the same average.", "First: 0. Second: 0.8 or more. Third: 1."),
    },
    confront: { finding: "The count stayed at 10 and the average wait at 100 milliseconds. The longest wait went from 100 to 359. Only the waits told the neurons apart.", ask: "What did your assistant's folder leave out?" },
    explain: {
      ask: "Why isn't the number of spikes enough to describe a neuron? What do the waits add?",
      keyIdeas: ["The count says how often, not when", "The same count can hide many rhythms", "The waits show the rhythm", "Spread divided by average says how irregular it is"],
      sample: "The count only tells me how busy a neuron is. Two neurons can be equally busy, and one ticks while the other bursts. If I write down the waits between spikes, I can see the rhythm. The spread of the waits compared with their average tells me how irregular it is.",
    },
    name: {
      term: "Interspike interval",
      meaning: "The wait between one spike and the next, often called the ISI. A histogram of the ISIs is a neuron's rhythm in one picture. It is like the pauses in speech. But pauses carry a speaker's meaning on purpose. Whether a neuron's pauses carry a message is a question, not a given.",
      equation: {
        spoken: "The irregularity is the spread of the waits, divided by their average.",
        numbers: "Spread 90 ms ÷ average 100 ms = 0.9",
        parts: [{ show: "CV", means: "Short for coefficient of variation. It is 0 for a clock, and near 1 for spikes ruled by chance.", lab: "Irregularity" }, "=", { show: "σ", means: "The standard deviation of the waits." }, "÷", { show: "μ", means: "The average wait." }],
        code: "cv = np.std(waits) / np.mean(waits)",
      },
    },
    transfer: {
      prompt: "Neuron A has the waits 50, 50, 50 and 50. Neuron B has 10, 90, 10 and 90. Which sentence is true?",
      options: [
        no("B fires more often than A.", "bursts-mean-more", "What do the four waits add up to for each of them?"),
        yes("They fire equally often, and B is less regular.", "Which of the two has the larger CV?"),
        no("A carries more information, because it is steady.", "regular-is-better", "How surprised are you by A's next wait?"),
      ],
      hints: hints("How long do four waits take for each neuron?", "Add them up: 200 milliseconds both times.", "20 and 80 have the same sum as 50 and 50.", "Both take 200 milliseconds for four waits, so the rates match. The waits of B are less even."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "spikes holds spike times in milliseconds. Store the waits in waits, with np.diff. Then count them into bins of 50 milliseconds from 0 to 200, with np.histogram(waits, bins). Store the counts in counts.",
      starter: "import numpy as np\nspikes = np.array([12, 40, 95, 230, 260, 275, 390, 560, 600])\nbins = np.arange(0, 201, 50)\n",
      solution: "import numpy as np\nspikes = np.array([12, 40, 95, 230, 260, 275, 390, 560, 600])\nbins = np.arange(0, 201, 50)\nwaits = np.diff(spikes)\ncounts, edges = np.histogram(waits, bins)\nprint(waits, counts)\n",
      tests: [
        { name: "waits holds the gaps", code: "import numpy as np\nassert np.array_equal(waits, [28, 55, 135, 30, 15, 115, 170, 40])", ask: "Which tool gives each value minus the one before?" },
        { name: "counts holds the bars", code: "import numpy as np\nassert np.array_equal(counts, [4, 1, 2, 1])", ask: "np.histogram gives back two things: the counts and the edges. Did you give both a name?" },
      ],
      hints: hints("How many things does np.histogram give back?", "Two: how many values fell in each bin, and where the bins start and end.", "For scores: how_many, edges = np.histogram(scores, [0, 10, 20]).", "waits = np.diff(spikes), then counts, edges = np.histogram(waits, bins)"),
    }],
    clue: ["c1-waits", "The rhythm is in the waits, not in the count. Two neurons with one rate can fire in different ways."],
  }),
  lesson({
    id: "c01-3", title: "How could a cell make that rhythm?", minutes: 25, nmaSource: ["W1D1_T2"], needsLessons: ["A2", "E7", "C11"],
    question: "How could a cell make that rhythm?",
    scene: "You can now describe the rhythms: some neurons tick, and most stutter. But how does a cell do it? Your assistant shrugs. \"We described it, so we explained it. Done!\" You think of a bucket under a tap. It fills, it leaks, and when it's full, it tips over and starts again.",
    predict: {
      prompt: "The tap runs steadily, and the bucket leaks a little. What sort of rhythm does the tipping have?",
      options: [
        yes("Regular, like a clock.", "And what could make it irregular?"),
        no("Irregular, like most neurons.", "leak-makes-random", "Does anything here change from one filling to the next?"),
        no("It depends on how full the bucket was yesterday.", "hidden-memory", "What does the bucket look like right after it tips?"),
      ],
      hints: hints("What is different between the first filling and the second?", "After every tip, the bucket is empty, and the same water comes in.", "A dripping tap with steady pressure keeps a steady beat.", "This is a guess, so any answer lets you continue. In the lab, you will run the bucket yourself."),
    },
    lab: {
      lab: "leaky-bucket", goal: ["solved", 3],
      task: "Water flows in, some leaks out, and the leak grows with the level. Splashing adds small random pushes up and down, like the excitation and inhibition a neuron gets. Each dot is a tip.",
      hints: hints("Which control brings in chance?", "If the level would settle under the line, only a splash can tip the bucket.", "A ball resting under the edge of a shelf jumps over only when the shelf shakes.", "First: inflow 10. Second: leak 10. Third: inflow 9, leak 10, splashing 5."),
    },
    confront: { finding: "Steady inflow gave steady tipping. An inflow that was too weak for the leak gave none. With the level held under the line and random splashing, the tips came irregularly.", ask: "Which part of the bucket made the rhythm irregular?" },
    explain: {
      ask: "Explain the recipe: what do the inflow, the leak, the line and the splashing each do to the rhythm?",
      keyIdeas: ["The inflow drives the level up", "The leak pulls it back, more so when it's full", "Tipping at the line is like a spike", "Random pushes near the line make the rhythm irregular"],
      sample: "The inflow fills the bucket and the leak empties it. When the level reaches the line, it tips, which stands for a spike. If the inflow is steady, so is the beat. If the level hovers a little below the line, chance decides when it tips, and the beat gets irregular.",
    },
    name: {
      term: "Mechanistic model",
      meaning: "A model that says how something could be produced, step by step. NMA calls these \"how\" models. The bucket is a leaky integrate-and-fire neuron in disguise. But a real cell has no water and no tipping. And if a model makes the right rhythm, that shows it could work this way, not that it does.",
    },
    transfer: {
      prompt: "Someone's model neuron ticks like a clock. The real one stutters. Which change is worth trying first?",
      options: [
        no("A much stronger steady input.", "stronger-is-wilder", "What did more inflow do to the rhythm in the lab?"),
        yes("A weaker steady input, plus random pushes up and down.", "Where would its voltage spend most of its time?"),
        no("No model can stutter, so give up.", "chance-beats-models", "What did splashing do?"),
      ],
      hints: hints("What was the recipe for an irregular rhythm?", "Keep the level a little under the line, and let chance do the rest.", "Splashing in the bucket did it. For a neuron, it is a mix of excitation and inhibition.", "Weaker steady input, plus random pushes: the voltage hovers below the threshold and crosses it by chance."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "This is the bucket in Python, with steps of one millisecond. The line that updates the level is missing its leak. The leak takes away leak times level, divided by 1000.",
      starter: "import numpy as np\nrng = np.random.default_rng(0)\ninflow, leak, splash = 9, 10, 0.1\nlevel = 0\ntips = []\nfor t in range(2000):\n    level = level + inflow / 1000 - ___ + splash * rng.normal()\n    if level >= 1:\n        tips.append(t)\n        level = 0\nwaits = np.diff(tips)\nprint(len(tips), waits.std() / waits.mean())\n",
      solution: "import numpy as np\nrng = np.random.default_rng(0)\ninflow, leak, splash = 9, 10, 0.1\nlevel = 0\ntips = []\nfor t in range(2000):\n    level = level + inflow / 1000 - leak * level / 1000 + splash * rng.normal()\n    if level >= 1:\n        tips.append(t)\n        level = 0\nwaits = np.diff(tips)\nprint(len(tips), waits.std() / waits.mean())\n",
      notes: { "inflow, leak, splash = 9, 10, 0.1": "Three names at once.", "tips.append(t)": "Write down when it tipped.", "level = 0": "Start empty." },
      tests: [{ name: "The bucket leaks in proportion to its level", code: "import numpy as np\nr = np.random.default_rng(0)\nl, n = 0, []\nfor t in range(2000):\n    l = l + 0.009 - 0.01 * l + 0.1 * r.normal()\n    if l >= 1:\n        n.append(t)\n        l = 0\nassert n == tips", ask: "The leak grows with the level. What do you multiply?" }],
      hints: hints("When does a full bucket leak more than an empty one?", "The leak is a rate times the level. One step is a thousandth of a second.", "For a tank with drain and water: drain * water / 1000.", "The gap is leak * level / 1000"),
    }],
    clue: ["c1-bucket", "Input, a leak and a threshold can produce spikes. Random pushes near the threshold make them irregular."],
  }),
  lesson({
    id: "c01-4", title: "Why might irregular firing be useful?", minutes: 25, nmaSource: ["W1D1_T3"], needsLessons: ["D4", "B6"],
    question: "Why might irregular firing be useful?",
    scene: "Most neurons in the recording stutter. Your assistant is disappointed. \"All that noise! A good neuron would tick like a clock.\" But spikes cost energy, and the brain has had a very long time to save it. If stuttering is so wasteful, why is it everywhere?",
    predict: {
      prompt: "You read the waits of two neurons, one after another. Which one can tell you more?",
      options: [
        no("The regular one. It is clear and reliable.", "regular-is-better", "After ten waits of 100 milliseconds, what do you learn from the eleventh?"),
        yes("The irregular one. Each wait could be news.", "Does that prove there is news in it?"),
        no("They tell the same, if they fire equally often.", "count-is-all", "Which of the two can surprise you?"),
      ],
      hints: hints("When does a message tell you something?", "A message you could have guessed holds no news.", "\"The sun rose this morning\" tells you nothing. \"It snowed in July\" does.", "This is a guess, so any answer lets you continue. In the lab, you will build neurons that are easy and hard to guess."),
    },
    lab: {
      lab: "next-wait", goal: ["solved", 3],
      task: "Your neuron has four possible waits. Each slider sets how many cards lie on that wait, and its next wait is drawn from those cards. The first number tells you how much room for news there is.",
      hints: hints("When could you win every bet on the next wait?", "One possible wait: no surprise. Four equal ones: the most surprise.", "A coin holds 1 bit. A coin with two heads holds 0.", "First: only 100 ms keeps cards. Second: all sliders at 4. Third: 4, 3, 2 and 1."),
    },
    confront: { finding: "One certain wait gave 0 bits, and four equal waits gave 2. With the average fixed at 100 milliseconds, many short waits and a few long ones still gave 1.85 bits.", ask: "Does your view of the noisy neuron change?" },
    explain: {
      ask: "Why does a predictable neuron have no room for a message? And why can't we say that irregular neurons do carry one?",
      keyIdeas: ["If you know what comes next, it tells you nothing new", "More possible waits leave more room for news", "Room for a message is not a message", "The irregularity could also be plain noise"],
      sample: "If the neuron always waits 100 milliseconds, I learn nothing by listening. If it can choose between many waits, its choice could mean something. But an empty letter box has room too. We don't know yet how much of the irregular rhythm is message and how much is noise.",
    },
    name: {
      term: "Entropy",
      meaning: "How hard something is to predict, measured in [[bit]]s. One bit is the answer to one fair yes-or-no question. It is like twenty questions: more possibilities need more questions. But that game has a secret. A neuron with high entropy may have none.",
      equation: {
        spoken: "For each possible wait, multiply its chance by the logarithm of its chance. Add them up, and flip the sign.",
        numbers: "Four equal chances: −4 × (0.25 × −2) = 2 bits",
        parts: [{ show: "H", means: "The entropy, in bits." }, "= −", { show: "Σ", means: "Add up over all possible waits." }, { show: "p", means: "The chance of one wait. The slider sets its share.", lab: "50 ms" }, "log₂", { show: "p", means: "The chance of one wait. The slider sets its share.", lab: "50 ms" }],
        code: "H = -np.sum(p * np.log2(p))",
      },
    },
    transfer: {
      prompt: "You could answer the question \"why do these neurons fire irregularly?\" in three ways. Which one is a \"why\" answer?",
      options: [
        no("Their waits have a histogram that falls off smoothly.", "what-is-why", "Does that say what it looks like, or what it is good for?"),
        no("Random pushes near the threshold decide when they fire.", "how-is-why", "Does that say how it happens, or what it is good for?"),
        yes("It leaves more room for information for the same energy.", "How could you test whether the room is used?"),
      ],
      hints: hints("Which answer speaks about a use?", "One describes, one gives a mechanism, and one gives a purpose.", "Why does a car have brakes? \"To stop safely\" is a why. \"Pads press on a disc\" is a how.", "The third one names what it could be good for. The first is a \"what\" and the second is a \"how\"."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Write entropy(p) for an array of chances. The logarithm of 0 doesn't exist, so first keep only the chances above 0. Then return minus the sum of p times np.log2(p).",
      starter: "import numpy as np\n",
      solution: "import numpy as np\n\ndef entropy(p):\n    p = p[p > 0]\n    return -np.sum(p * np.log2(p))\n",
      tests: [
        { name: "Four equal chances give 2 bits", code: "import numpy as np\nassert abs(entropy(np.array([0.25] * 4)) - 2) < 1e-9", ask: "Did you flip the sign of the sum?" },
        { name: "A sure thing gives 0 bits, even with zeros in the list", code: "import numpy as np\nassert abs(entropy(np.array([0.0, 1.0, 0.0]))) < 1e-9", ask: "Do you leave out the zeros before you take the logarithm?" },
      ],
      hints: hints("How do you keep only some values of an array?", "Use a mask: p[p > 0].", "To add up the squares of the positive values: x = x[x > 0], then np.sum(x ** 2).", "def entropy(p): p = p[p > 0], then return -np.sum(p * np.log2(p))"),
    }],
    clue: ["c1-room", "At a fixed average rate, less predictable spiking has room for more information. Room is not yet a message."],
  }),
];

export const c01 = {
  number: 1,
  lessons,
  board: {
    track: "1",
    title: "What can a spike tell us?",
    intro: "The first case report is due. The recording holds 734 neurons, and the team wants to know what you learned from their spikes alone. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x1-mean", text: "The average neuron is the typical neuron." },
      { id: "x1-fault", text: "An irregular neuron is a faulty one." },
      { id: "x1-explained", text: "A model that fits the data shows how the cell works." },
    ],
    blanks: [
      { id: "b1", prompt: "How loud is a typical neuron in this recording?", answer: "c1-tail", ask: "Which card knows that loud neurons pull a number up?" },
      { id: "b2", prompt: "Two of them fire equally often. Are they the same?", answer: "c1-waits", ask: "Which card looks at the silence between spikes?" },
      { id: "b3", prompt: "How could a cell make such a rhythm?", answer: "c1-bucket", ask: "Which card names the parts of a machine?" },
      { id: "b4", prompt: "What might such a rhythm be good for?", answer: "c1-room", ask: "Which card is about surprise?" },
    ],
    solved: "You described the spikes, built a machine that makes them, and asked what they are good for. Those are three kinds of model: what, how and why. Now write your first report page.",
  },
  report: project({
    id: "c01-report", title: "What, how or why?", minutes: 20, nmaSource: ["W1D1_T4"], figure: "c01",
    question: "Which kind of model answers which question?",
    beats: [
      { kind: "scene", text: "Every page of your Case Report holds one picture and a few sentences of your own. This picture shows the waits of one simulated neuron, and two model curves laid over them. Write for a friend who has never heard of a spike. There is no mark for this page. It is yours, and you can change it whenever you like." },
      { kind: "explain", ask: "What do you see in the picture of the waits, and what would you tell a friend about this neuron?", keyIdeas: ["Many short waits and a few long ones", "It fires irregularly", "Its rate alone would hide that"], sample: "This neuron mostly fires again after a short wait, but sometimes it stays silent for long. If I only told you how often it fires, you would miss that it stutters." },
      { kind: "explain", ask: "Is a curve that follows these waits a \"what\", a \"how\" or a \"why\" model? What would the other two add?", keyIdeas: ["A curve describes, so it is a \"what\" model", "A \"how\" model gives a mechanism, such as the leaky bucket", "A \"why\" model gives a use, such as room for information", "None of them is the best one. They answer different questions"], sample: "The curve only describes the waits, so it is a what model. The leaky bucket would tell me how a cell could make them. Entropy would tell me why it could be useful. I need all three for the whole story, and none of them proves that the cell really works that way." },
      { kind: "clue", clueId: "c1-page", text: "What models describe, how models give a mechanism, and why models give a use. I can tell them apart." },
    ],
  }),
  misconceptions: {
    "mean-is-middle": { belief: "Half of all values lie below the average.", tempting: "For evenly spread values, that is true.", counterexample: "67% of the neurons were quieter than the average neuron." },
    "most-near-mean": { belief: "Most values lie near the average.", tempting: "That is how a bell curve works.", counterexample: "The crowd was at 50 to 100 spikes a minute, and the average at 148." },
    "biggest-is-safest": { belief: "Reporting the largest value is the careful thing to do.", tempting: "Nobody can say you left it out.", counterexample: "Only three mice needed 60 days." },
    "count-is-all": { belief: "The number of spikes says all there is to say.", tempting: "It is the easiest thing to count.", counterexample: "Ten spikes made a clock in one neuron, and bursts in another." },
    "irregular-is-faulty": { belief: "A neuron that fires irregularly is broken.", tempting: "Broken machines stutter.", counterexample: "Most healthy neurons in the brain's outer layer fire irregularly." },
    "bursts-mean-more": { belief: "A bursting neuron fires more often.", tempting: "During a burst it does.", counterexample: "Both neurons needed 200 milliseconds for four waits." },
    "regular-is-better": { belief: "A regular neuron carries more information.", tempting: "It sounds reliable.", counterexample: "One certain wait had 0 bits of room for news." },
    "leak-makes-random": { belief: "A leak makes a rhythm irregular.", tempting: "Leaks feel messy.", counterexample: "With a leak and no splashing, all waits were equal." },
    "hidden-memory": { belief: "A model neuron remembers what happened before its last spike.", tempting: "Real things have a history.", counterexample: "After each tip, the bucket started again from empty." },
    "stronger-is-wilder": { belief: "Stronger input makes firing more irregular.", tempting: "More of everything sounds wilder.", counterexample: "More inflow gave a faster beat, and a perfectly even one." },
    "chance-beats-models": { belief: "A model can't deal with chance.", tempting: "Models are made of rules.", counterexample: "Random splashing was one of the rules." },
    "what-is-why": { belief: "Describing something explains why it is there.", tempting: "A good description feels like understanding.", counterexample: "A histogram of waits says nothing about what they are for." },
    "how-is-why": { belief: "Knowing how something works tells you what it is for.", tempting: "The two often come together.", counterexample: "The bucket made the rhythm, and didn't say what the rhythm was good for." },
  },
  words: {
    "skewed distribution": "A set of values with a long tail on one side. Its mean leans towards the tail.",
    "interspike interval": "The wait between one spike and the next, often called the ISI.",
    "coefficient of variation": "The spread divided by the average. For the waits between spikes, 0 means a clock and about 1 means chance.",
    CV: "Short for coefficient of variation: spread divided by average.",
    "σ": "The Greek letter sigma. It often stands for the standard deviation.",
    "mechanistic model": "A model that says how something could be produced, step by step. A \"how\" model.",
    entropy: "How hard something is to predict, measured in bits.",
    bit: "The answer to one fair yes-or-no question. It is the unit of information.",
    H: "In formulas, often entropy.",
    p: "In formulas, often a chance.",
  },
};
