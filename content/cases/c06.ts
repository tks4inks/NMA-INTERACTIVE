import { hints, lesson, no, project, yes } from "../build";

const F = "import numpy as np\n\ndef F(x):\n    return 1 / (1 + np.exp(-1.2 * (x - 2.8))) - 1 / (1 + np.exp(1.2 * 2.8))\n";

const lessons = [
  lesson({
    id: "c06-1", title: "Where does a self-exciting crowd settle?", minutes: 25, nmaSource: ["W2D5_T1"], needsLessons: ["B5", "E6", "G4"],
    question: "Where does a self-exciting crowd settle?",
    scene: "So far, one or two cells. Now take thousands that all excite each other. You no longer follow each spike. You only ask how active the whole crowd is, from 0 to 1. Your assistant steps back from the screen. \"Each one wakes the others, and they wake even more. This will never stop!\"",
    predict: {
      prompt: "A crowd of cells excites itself. Where will its activity end up?",
      options: [
        no("It grows without end.", "crowd-never-stops", "Can a cell fire a million times a second?"),
        yes("At a level where it gets as much as it needs to stay there.", "Could there be more than one such level?"),
        no("At zero. Everything calms down.", "rest-is-silence", "What if the crowd wakes itself as fast as it tires?"),
      ],
      hints: hints("What limits how loud a cell can get?", "Every cell has a top rate. So does the crowd.", "Applause in a hall: people clap because others clap. It gets loud, but not louder and louder for ever.", "This is a guess, so any answer lets you continue. In the lab, you will look for the levels at which it stays."),
    },
    lab: {
      lab: "wants-and-is", goal: ["solved", 3],
      task: "The curve shows the activity that the crowd wants, for each activity that it has now. On the dashed diagonal, the two are equal. Above it, the activity will rise. Below it, it will fall.",
      hints: hints("Where would the crowd stay put?", "Where the curve crosses the diagonal. A steeper S can cross it three times.", "A price settles where buyers want as much as sellers offer.", "First: a push of 2.5 and a guess of 0.38. Second: self-excitement 5, push 0.5. Third: push 1.5."),
    },
    confront: { finding: "Without self-excitement, there was one meeting place. With 5, there were three: at 0.04, 0.45 and 0.90. Even with a strong push, the activity stopped below 1.", ask: "How can one crowd with one input have three places to stay?" },
    explain: {
      ask: "What is special about the places where the curve crosses the diagonal? Why does the crowd not run away?",
      keyIdeas: ["There, what the crowd wants equals what it has", "So nothing pushes the activity up or down", "The cells still fire", "A cell's top rate puts a ceiling on it all"],
      sample: "At a crossing, the cells get the amount of input they need to keep firing as they do. So the level stays. It doesn't mean silence. And because each cell has a top speed, the curve flattens, and the activity can't grow for ever.",
    },
    name: {
      term: "Fixed point",
      meaning: "A state in which a system stays. Think of a room where the heater adds as much warmth as the window loses. The temperature stands still, though heat keeps flowing. But a room has one such temperature. This crowd can have several.",
      equation: {
        spoken: "The change is: what the crowd wants, minus what it has, divided by its time constant.",
        numbers: "Wants 0.6, has 0.4: it rises. Wants 0.4, has 0.4: it stays",
        parts: [{ show: "dr/dt", means: "How fast the activity changes. 0 at a fixed point." }, "= (−", { show: "r", means: "The activity now.", lab: "Your guess: activity now" }, "+ F(", { show: "w", means: "How much the crowd excites itself.", lab: "How much the crowd excites itself" }, "× r +", { show: "I", means: "The push from outside.", lab: "Push from outside" }, ")) ÷ τ"],
        code: "drdt = (-r + F(w * r + I)) / tau",
      },
    },
    transfer: {
      prompt: "A town has 1000 people. Each day, 50 move in and 50 move out. Is the town's size at a fixed point?",
      options: [
        no("No, because people keep moving.", "fixed-means-frozen", "What happens to the number of people?"),
        yes("Yes. The size stays, although people come and go.", "What would push it away from there?"),
        no("Only if nobody is there.", "rest-is-silence", "Is 1000 the same as zero?"),
      ],
      hints: hints("Which thing are you asking about: the people, or their number?", "50 in, 50 out. The number doesn't change.", "A fountain keeps its shape while the water runs.", "The size is at a fixed point. Fixed points can be full of life."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "F gives the crowd's answer to its input. For w = 5 and I = 0.5, work out change = −r + F(w * r + I) for all values in r. A fixed point lies wherever the sign flips. Store the places r[:-1][...] at which change[:-1] * change[1:] < 0 in fixed.",
      starter: `${F}\nr = np.linspace(0, 1, 1001)\nw, I = 5, 0.5\n`,
      solution: `${F}\nr = np.linspace(0, 1, 1001)\nw, I = 5, 0.5\nchange = -r + F(w * r + I)\nfixed = r[:-1][change[:-1] * change[1:] < 0]\nprint(fixed)\n`,
      tests: [
        { name: "There are three fixed points", code: "assert len(fixed) == 3", ask: "Does the input to F hold both the crowd's own part, w * r, and the push?" },
        { name: "They lie at about 0.04, 0.45 and 0.90", code: "assert np.allclose(fixed, [0.041, 0.447, 0.899], atol=0.003)", ask: "Do you subtract r itself from what the crowd wants?" },
      ],
      hints: hints("When does a list of numbers cross zero?", "When two neighbours have different signs, so their product is below 0.", "For temperatures t: day[:-1][t[:-1] * t[1:] < 0] gives the days before a change between frost and thaw.", "change = -r + F(w * r + I), and fixed = r[:-1][change[:-1] * change[1:] < 0]"),
    }],
    clue: ["c6-points", "A network can have several resting points. The cells fire there, and only the level stays the same."],
  }),
  lesson({
    id: "c06-2", title: "Which starting points lead where?", minutes: 20, nmaSource: ["W2D5_T1"], needsLessons: ["E6", "E8"],
    question: "Which starting points lead where?",
    scene: "The crowd has three places to stay: one quiet, one loud, and one in between. You run the simulation, and it ends up quiet. Your assistant runs the very same program, and it ends up loud. \"One of our computers is broken,\" they say. You look at the first line of both programs.",
    predict: {
      prompt: "Same cells, same links, same input. How can the end be different?",
      options: [
        no("It can't. Same rules, same end.", "rules-decide-alone", "Two balls lie on the two sides of a hill top. Do they roll to the same valley?"),
        yes("The two runs started at different levels.", "How different must the starts be?"),
        no("One of them had more noise.", "noise-explains-all", "Is there any noise in these programs?"),
      ],
      hints: hints("What does a rule of change need, besides the rule?", "A place to start from.", "Rain on a mountain ridge: one drop runs to one sea, and its neighbour to another.", "This is a guess, so any answer lets you continue. In the lab, you will drop the crowd at different levels."),
    },
    lab: {
      lab: "drop-the-ball", goal: ["solved", 3],
      task: "Choose the activity at the start, and see where it leads. The lower chart shows how fast the activity changes at each level. Above the zero line it rises, and below it falls.",
      hints: hints("On which side of the middle crossing do you start?", "To the right of it, the activity climbs. To the left, it falls.", "Put a marble on a hill top. A breath decides on which side it rolls down.", "First: 0.7. Second: 0.45. Third: 0.04."),
    },
    confront: { finding: "A start of 0.44 ended at 0.04. A start of 0.45 ended at 0.90. Nothing else had changed.", ask: "What do you need to know about a network, besides its wiring?" },
    explain: {
      ask: "Why do some resting points attract the activity, and why does the middle one send it away?",
      keyIdeas: ["Near a stable point, the push leads back to it", "Near an unstable one, the push leads away", "The unstable point is the border between the two", "So the start decides the end"],
      sample: "If I nudge the crowd a little away from the quiet point, it comes back. The same goes for the loud one. At the middle point, any nudge grows. So the middle works like the top of a hill, and the side on which I start decides in which valley I end.",
    },
    name: {
      term: "Attractor",
      meaning: "A stable resting point that draws in everything nearby. The starts that lead to it are its basin. Think of valleys and hill tops: a marble rolls into the nearest valley. But a marble has weight and can roll through. The activity of this crowd has no swing: it creeps to its place and stops.",
    },
    transfer: {
      prompt: "A crowd rests at its quiet point. A short, small nudge lifts it, though not past the middle point. What happens?",
      options: [
        no("It climbs to the loud point.", "any-nudge-tips", "On which side of the hill top is it?"),
        yes("It falls back to the quiet point.", "How large would the nudge have to be?"),
        no("It stays where the nudge left it.", "stays-where-put", "Is the speed of change zero there?"),
      ],
      hints: hints("Which side of the border is it on?", "Below the middle point, the activity falls.", "Push a marble up a slope, but not over the top.", "It comes back. Only a nudge past about 0.45 would tip it over."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Let the crowd run from two starts. In each small step, the activity r changes by dt times what the crowd wants minus what it has. Fill in the change.",
      starter: `${F}\ndef run(r):\n    dt = 0.05\n    for k in range(1000):\n        r = r + dt * (___)\n    return r\n\nprint(run(0.4), run(0.5))\n`,
      solution: `${F}\ndef run(r):\n    dt = 0.05\n    for k in range(1000):\n        r = r + dt * (-r + F(5 * r + 0.5))\n    return r\n\nprint(run(0.4), run(0.5))\n`,
      notes: { "for k in range(1000):": "A thousand small steps: long enough to settle.", "print(run(0.4), run(0.5))": "Two starts that lie close together." },
      tests: [
        { name: "A start of 0.4 ends up quiet", code: "assert abs(run(0.4) - 0.0415) < 0.002", ask: "Self-excitement is 5, and the push is 0.5. Are both inside F?" },
        { name: "A start of 0.5 ends up loud", code: "assert abs(run(0.5) - 0.8997) < 0.002", ask: "Is what the crowd has, r, subtracted?" },
      ],
      hints: hints("What does the crowd want, and what does it have?", "It wants F(5 * r + 0.5), and it has r.", "For a room that is warming up: temp = temp + dt * (-temp + goal).", "The gap is -r + F(5 * r + 0.5)"),
    }],
    clue: ["c6-start", "Where you start can decide where you finish. A tipping point lies between two resting points."],
  }),
  lesson({
    id: "c06-3", title: "What happens when brakes join in?", minutes: 25, nmaSource: ["W2D5_T2"], needsLessons: ["A3", "E9", "F10"],
    question: "What happens when brakes join in?",
    scene: "About one brain cell in five is a stop cell. It quietens the cells it talks to. \"A waste,\" says your assistant. \"The brain would be faster without brakes.\" You add a crowd of stop cells to your model. At first, the go crowd slams into its ceiling. Then you change one number, and it begins to swing.",
    predict: {
      prompt: "Go cells wake stop cells, and stop cells quieten go cells. What can such a pair do?",
      options: [
        no("Only one thing: switch the go cells off.", "brakes-only-stop", "Who keeps the stop cells awake, once the go cells are quiet?"),
        yes("Hold each other at a steady level, or swing up and down.", "What might decide between the two?"),
        no("Nothing. They cancel out.", "opposites-cancel", "What did the pair do in Case 4?"),
      ],
      hints: hints("Remember the go cell and the stop cell from Case 4?", "A plus link one way and a minus link the other way can make circles.", "A thermostat holds a room steady. A slow one makes it swing between too hot and too cold.", "This is a guess, so any answer lets you continue. In the lab, you will set the brakes."),
    },
    lab: {
      lab: "with-brakes", goal: ["solved", 3],
      task: "The solid line is the go crowd, and the dashed one is the stop crowd. The lower chart draws both together: each point is one moment. A closed loop there means a rhythm.",
      hints: hints("Are the stop cells awake?", "If the go cells hardly reach them, the brake can't work. Then see how hard the brake should be.", "Brakes that are too weak do nothing. Brakes that grab too hard and too late make a car jerk.", "First: wake the stop crowd with 6. Second: a brake of 3. Third: a brake of 0."),
    },
    confront: { finding: "With a brake of 3, both crowds settled, and the go crowd stayed active at about 0.85. With 4.5, they swung for ever. With 0, the go crowd hit its ceiling.", ask: "Would you still call the stop cells a waste?" },
    explain: {
      ask: "How can the same brakes make a network calm in one case and rhythmic in another?",
      keyIdeas: ["Go wakes stop, and stop quietens go", "The answer of the stop crowd comes late", "A gentle brake finds a balance", "A hard and late one overshoots, again and again"],
      sample: "If go gets loud, stop follows and turns it down. If the brake is gentle, they meet at a steady level. If it is hard and a little late, go falls too far, stop loses its input and falls asleep, and go rises again. That repeats, and you get a rhythm.",
    },
    name: {
      term: "Wilson-Cowan model",
      meaning: "Two crowds, of go cells and stop cells, that drive each other. A rhythm that keeps going is an [[oscillation]]. Think of a shower whose tap answers late: too hot, too cold, too hot. But there, somebody turns the tap. Here, the rhythm comes from the links alone.",
      equation: {
        spoken: "The go crowd answers its own excitement, minus the brake, plus the push.",
        numbers: "6.4 × 0.5 − 4.5 × 0.4 + 0.8 = 2.2 goes into F",
        parts: ["dE = −", { show: "E", means: "The go crowd now." }, "+ F(6.4 × E −", { show: "w_EI", means: "How hard the stop crowd brakes.", lab: "How hard the stop crowd brakes" }, "×", { show: "I", means: "The stop crowd now." }, "+", { show: "push", means: "Input from outside.", lab: "Push to the go crowd" }, ")"],
        code: "dE = -E + F(6.4 * E - w_EI * I + push)",
      },
    },
    transfer: {
      prompt: "A drug weakens stop cells all over the brain. What is the greatest danger?",
      options: [
        no("Everything falls silent.", "brakes-only-stop", "What did the go crowd do, when you cut the brake?"),
        yes("Runaway excitement, as in a seizure.", "What might a drug against seizures do, then?"),
        no("None. More activity means better thinking.", "more-is-better-thinking", "If all cells fire at their ceiling, what can they still say?"),
      ],
      hints: hints("What happened with a brake of 0?", "The go crowd rose to its ceiling and stayed there.", "A bicycle downhill without brakes.", "Seizures. Several drugs against epilepsy make inhibition stronger."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Simulate both crowds. The go crowd E is finished. Fill in the input of the stop crowd I: it gets 6 times E, minus 1.2 times itself.",
      starter: "import numpy as np\n\ndef F(x, gain, need):\n    return 1 / (1 + np.exp(-gain * (x - need))) - 1 / (1 + np.exp(gain * need))\n\nE, I = 0.25, 0.25\ntrace = []\nfor k in range(2000):\n    dE = -E + F(6.4 * E - 4.5 * I + 0.8, 1.2, 2.8)\n    dI = -I + F(___, 1.0, 4.0)\n    E = E + 0.1 * dE\n    I = I + 0.05 * dI\n    trace.append(E)\nprint(min(trace[-500:]), max(trace[-500:]))\n",
      solution: "import numpy as np\n\ndef F(x, gain, need):\n    return 1 / (1 + np.exp(-gain * (x - need))) - 1 / (1 + np.exp(gain * need))\n\nE, I = 0.25, 0.25\ntrace = []\nfor k in range(2000):\n    dE = -E + F(6.4 * E - 4.5 * I + 0.8, 1.2, 2.8)\n    dI = -I + F(6 * E - 1.2 * I, 1.0, 4.0)\n    E = E + 0.1 * dE\n    I = I + 0.05 * dI\n    trace.append(E)\nprint(min(trace[-500:]), max(trace[-500:]))\n",
      notes: { "I = I + 0.05 * dI": "Half the step of the go crowd, so the stop crowd is twice as slow. That is why it answers late.", "print(min(trace[-500:]), max(trace[-500:]))": "The lowest and the highest activity at the end. If they differ, the crowd swings." },
      tests: [
        { name: "The go crowd keeps swinging", code: "assert max(trace[-500:]) - min(trace[-500:]) > 0.5", ask: "Do the go cells wake the stop crowd, with a plus sign?" },
        { name: "The stop crowd gets the right input", code: "import numpy as np\ne, i = 0.25, 0.25\nfor k in range(2000):\n    de = -e + F(6.4 * e - 4.5 * i + 0.8, 1.2, 2.8)\n    di = -i + F(6 * e - 1.2 * i, 1.0, 4.0)\n    e, i = e + 0.1 * de, i + 0.05 * di\nassert abs(E - e) < 1e-6 and abs(I - i) < 1e-6", ask: "Is it 6 times E, minus 1.2 times I?" },
      ],
      hints: hints("Who wakes the stop cells, and who quietens them?", "Go cells wake them, with weight 6. They quieten themselves, with weight 1.2.", "The go crowd's line has the same shape: 6.4 * E - 4.5 * I + 0.8.", "The gap is 6 * E - 1.2 * I"),
    }],
    clue: ["c6-brakes", "Excitation and inhibition together can balance or oscillate. Without brakes, activity runs to its ceiling."],
  }),
];

const cold = [
  lesson({
    id: "c06-cold1", title: "Can a crowd remember?", minutes: 20, nmaSource: ["W2D5_T3"], needsLessons: ["B5", "E8"],
    question: "Can a crowd remember?",
    scene: "Somebody reads you a phone number, and you hold it in mind for ten seconds until you have dialled. The sound is long gone. No synapse has had time to change for good. \"So where is the number?\" asks your assistant, and looks under the table. You think of your crowd with its two resting points.",
    predict: {
      prompt: "A quiet crowd gets a short pulse of input, and then nothing. Could it stay loud?",
      options: [
        no("No. Without input, activity dies down.", "no-input-no-activity", "Who else gives input to these cells?"),
        yes("Yes, if the pulse lifts it past the tipping point.", "How would you switch it off again?"),
        no("Yes, after any pulse, however small.", "any-nudge-tips", "What happened to a nudge that stayed below the middle point?"),
      ],
      hints: hints("Which start leads to the loud point?", "Any start above 0.45. A pulse can lift the crowd there.", "One push makes a light switch flip, and then it stays.", "This is a guess, so any answer lets you continue. In the lab, you will give the pulse."),
    },
    lab: {
      lab: "hold-that-thought", goal: ["solved", 3],
      task: "The shaded time is the pulse. Before and after it, the crowd gets the same input as in the last lab. Choose the size and the length of the pulse, and see what is left of it.",
      hints: hints("How high is the activity when the pulse ends?", "If it is past 0.45, the crowd pulls itself up. If not, it sinks back.", "Push a cart up a hill. A hard shove or a long one gets it over the top.", "First: size 2, length 1. Second: size 1, length 3. Third: start loud, with size −3."),
    },
    confront: { finding: "A pulse of size 1 and length 1 was forgotten. Size 2 stuck, and so did size 1 with length 3. A pulse of −3 wiped the memory.", ask: "Where is the memory, while the pulse is gone?" },
    explain: {
      ask: "How can a network remember something, although no synapse has changed?",
      keyIdeas: ["The cells keep each other awake", "The memory is in the activity, not in the links", "Two stable points can store one yes or no", "A pulse sets it, and an opposite pulse wipes it"],
      sample: "While the crowd is loud, each cell gets enough input from the others to stay loud. So the state holds itself up after the pulse has gone. If something quietens them, the memory is lost, because it was only in the activity.",
    },
    name: {
      term: "Persistent activity",
      meaning: "Firing that goes on after its cause is gone. It is one idea of how [[working memory]] could work: holding something in mind for seconds. It is like a rumour that lives on while people pass it on. But a rumour changes on the way. And in real brains, activity during a delay often comes and goes. How much of memory lives in it, we don't know.",
    },
    transfer: {
      prompt: "During the ten seconds, a loud bang makes you forget the number. How would the crowd model explain that?",
      options: [
        no("The bang cut some synapses.", "memory-is-links", "Could you remember a new number a moment later?"),
        yes("The bang pushed the activity out of its resting point.", "Which kind of pulse did that in the lab?"),
        no("It can't explain it.", "models-explain-nothing", "What did a pulse of −3 do to the loud crowd?"),
      ],
      hints: hints("Where was the number stored, in this model?", "In the activity. So whatever upsets the activity upsets the memory.", "Shake a hand that balances a stick.", "A strong pulse moved the crowd to another resting point, and the memory went with it."),
    },
    clue: ["c6-hold", "A crowd can hold a memory in its activity. A pulse sets it, and an opposite pulse wipes it."],
  }),
];

export const c06 = {
  number: 6,
  lessons,
  cold,
  board: {
    track: "6",
    title: "How does a crowd make up its mind?",
    intro: "Act 2 ends with a hearing. Three questions about crowds are on the table, and your assistant has brought some cards of their own. Those are mistaken.",
    decoys: [
      { id: "x6-more", text: "More excitation means more and more activity, for ever." },
      { id: "x6-silent", text: "At a fixed point, the neurons are silent." },
      { id: "x6-off", text: "Inhibition does nothing but switch cells off." },
    ],
    blanks: [
      { id: "b1", prompt: "Every cell wakes the others. Why does it ever settle?", answer: "c6-points", ask: "Which card names places to rest?" },
      { id: "b2", prompt: "Two equal networks ended in different states. How?", answer: "c6-start", ask: "Which card looks at the beginning?" },
      { id: "b3", prompt: "What are the stop cells good for?", answer: "c6-brakes", ask: "Which card has brakes in it?" },
    ],
    solved: "A crowd can rest at several levels, remember where it came from, and swing in rhythm. Act 2 is closed. From now on, you turn to recordings, and to what can be read from them.",
  },
  report: project({
    id: "c06-report", title: "A network that says left or right", minutes: 20, nmaSource: [], figure: "c06",
    question: "Could two resting points be two choices?",
    beats: [
      { kind: "scene", text: "Your page shows one crowd with two stable resting points, from many different starts. Read the loud one as \"right\" and the quiet one as \"left\". Whatever the start, the crowd ends at one of the two, and never in between. That looks a lot like a decision. How far can the comparison be trusted?" },
      { kind: "explain", ask: "What does the picture show? How could a crowd like this settle on left or right?", keyIdeas: ["Two stable resting points", "The start, or the evidence, decides which one it reaches", "The middle point is the tipping point"], sample: "All the lines end either at the top or at the bottom. If the evidence lifts the crowd past the tipping point, it climbs to right by itself. If not, it falls to left." },
      { kind: "explain", ask: "What speaks against taking this for the way the mouse decides?", keyIdeas: ["One crowd stands in for very many cells", "We chose the numbers so that it has two states", "Other models also end in one of two choices", "It must be tested against recordings"], sample: "I picked the weights so that this would happen, so it isn't surprising that it does. A mouse has millions of cells, and here is one number. I would believe it more if real activity also ended at two levels and tipped in the same way." },
      { kind: "clue", clueId: "c6-page", text: "Two resting points can act like two choices. That is a comparison to test, not a proof." },
    ],
  }),
  misconceptions: {
    "crowd-never-stops": { belief: "Cells that excite each other get louder for ever.", tempting: "Each one wakes the next.", counterexample: "Even with a strong push, the activity stopped below 1." },
    "rest-is-silence": { belief: "At a resting point, the cells are silent.", tempting: "Rest sounds like sleep.", counterexample: "The highest resting point was at 0.90, with the cells nearly at full speed." },
    "fixed-means-frozen": { belief: "At a fixed point, nothing happens.", tempting: "Fixed sounds frozen.", counterexample: "Fifty people move in and fifty move out, and the town keeps its size." },
    "rules-decide-alone": { belief: "The same rules always lead to the same end.", tempting: "The program is the same.", counterexample: "0.44 ended quiet, and 0.45 ended loud." },
    "noise-explains-all": { belief: "If two runs differ, it must be noise.", tempting: "It often is.", counterexample: "There was no noise in the lab. Only the start differed." },
    "any-nudge-tips": { belief: "Any nudge can tip a network over.", tempting: "It sounds delicate.", counterexample: "Below the tipping point, the activity fell back." },
    "stays-where-put": { belief: "Activity stays wherever you put it.", tempting: "Things on a table do.", counterexample: "It only stayed where the speed of change was zero." },
    "brakes-only-stop": { belief: "Inhibition only switches things off.", tempting: "That is what brakes are for.", counterexample: "With brakes, the pair found a balance, or made a rhythm." },
    "more-is-better-thinking": { belief: "More brain activity means better thinking.", tempting: "Active sounds good.", counterexample: "In a seizure, activity is extreme, and thinking stops." },
    "no-input-no-activity": { belief: "Without input from outside, activity dies down.", tempting: "A lamp needs a plug.", counterexample: "The crowd stayed loud long after the pulse." },
    "memory-is-links": { belief: "Every memory is a change in the synapses.", tempting: "Lasting ones probably are.", counterexample: "The crowd held its state with fixed links." },
    "models-explain-nothing": { belief: "A model this simple can't explain anything.", tempting: "It leaves out so much.", counterexample: "It did predict that a strong pulse wipes the memory." },
  },
  words: {
    "dr/dt": "How fast the activity r changes at this moment.",
    F: "A curve that turns input into activity. It is S-shaped, and it has a ceiling.",
    attractor: "A resting point that draws in every nearby state.",
    "Wilson-Cowan model": "A model of two crowds of cells, one that excites and one that inhibits.",
    oscillation: "A rhythm that goes up and down again and again.",
    w_EI: "How strongly the stop crowd brakes the go crowd.",
    "persistent activity": "Firing that goes on after its cause has gone.",
    "working memory": "Holding something in mind for a few seconds.",
  },
};
