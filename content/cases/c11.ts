import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c11-1", title: "Can one small stencil search a whole picture?", minutes: 20, nmaSource: ["W1D5_T2"], needsLessons: ["F2", "F8"],
    question: "Can one small stencil search a whole picture?",
    scene: "You want to show whole pictures to your network. One picture has 256 squares. \"So each unit needs 256 weights,\" says your assistant. \"If the house moves, it must learn everything again.\" You cut a small hole in a piece of card, and slide it across the picture. Hm.",
    predict: {
      prompt: "A unit has learned to spot an upright edge in one corner of a picture. How do you find such edges everywhere?",
      options: [
        no("Train a new unit for each place.", "one-unit-per-place", "What would all those units have to learn?"),
        yes("Slide the same small set of weights over the picture.", "What do you get, if you write down its answer at each place?"),
        no("Make the picture smaller, until only the corner is left.", "shrink-to-find", "What would you lose?"),
      ],
      hints: hints("Is an edge on the left another thing than an edge on the right?", "No. It is the same pattern at another place.", "One magnifying glass will do for the whole map. You move it.", "This is a guess, so any answer lets you continue. In the lab, you will move the stencil yourself."),
    },
    lab: {
      lab: "one-stencil", goal: ["solved", 3],
      task: "The house is made of squares, and the small frame is your stencil. It takes nine squares, multiplies each by a weight, and adds up. If the total is below 0, its answer is 0. Move it across the picture.",
      hints: hints("What does this stencil wait for?", "Empty squares under its left column, and dark ones under its right column.", "Feel along a wall with your hand: the edge is where nothing turns into something.", "First: across 3, down 9. Second: flat edges. Third: the moved house."),
    },
    confront: { finding: "Nine weights were enough for the whole picture. When the house moved, the answers moved along, and nobody had to learn anything again.", ask: "What did the stencil share between all the places?" },
    explain: {
      ask: "How does a small stencil search a large picture? What do you save?",
      keyIdeas: ["The same few weights are used at every place", "At each place, they make a weighted sum of a small patch", "The answers form a new picture, a map of where the pattern is", "Few weights to learn, and it works wherever the pattern is"],
      sample: "I put the stencil on one patch, multiply, and add up. Then I move on by one square and use the same weights. The answers make a map that shows where the edge is. I only need 9 weights instead of hundreds, and it doesn't matter where the house stands.",
    },
    name: {
      term: "Convolutional layer",
      meaning: "A layer in which all units share one small stencil, called a [[kernel]]. Each unit looks at its own patch. You did the same in Case 7, along time. It is like one stamp, pressed on every spot of a page. But a stamp leaves a mark, and the stencil asks a question.",
      equation: {
        spoken: "The answer is the sum of nine weights times the squares below them.",
        numbers: "Left column 0, right column 0.9: 3 × (−1 × 0) + 3 × (1 × 0.9) = 2.7",
        parts: [{ show: "answer", means: "How well the pattern fits here." }, "=", { show: "Σ", means: "Add up all nine products." }, { show: "stencil", means: "The nine weights.", lab: "Stencil" }, "×", { show: "patch", means: "The nine squares below it.", lab: "Across" }],
        code: "answer = np.sum(stencil * patch)",
      },
    },
    machine: {
      lead: "Still the same machine. Its inputs are now a small patch, and all units of the layer share their weights.",
      parts: { inputs: "Nine squares of the picture", weights: "Nine, the same everywhere", total: "Weighted sum", rule: "Negative totals become 0", prediction: "Is the pattern here?", error: "Trains the shared weights" },
      changed: ["inputs", "weights"],
      words: [{ word: "Convolution", life: "Running one finger along a whole line of text.", here: "The stencil visits 196 places, and gives an answer at each.", without: "Each unit would need 256 weights of its own." }],
    },
    transfer: {
      prompt: "Can the same trick work on a sound recording?",
      options: [
        no("No, it is made for photographs.", "convolution-only-photos", "What did you slide along the recording in Case 7?"),
        yes("Yes. A short pattern slides along time.", "What pattern would you look for in a bird song?"),
        no("Only if you turn the sound into a photograph.", "sound-needs-picture", "Is a list of numbers over time not enough?"),
      ],
      hints: hints("What does a stencil need to be able to slide?", "Neighbours: places next to each other, or moments one after the other.", "Looking for a word in a text also works letter by letter.", "Along a line, a stencil is a short list. That is what your smoothing window was."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Slide the stencil over the picture by hand. Use two loops over row and column, from 0 to 4. For each place, take the patch picture[row:row + 3, col:col + 3], and store np.sum(patch * stencil) in answers[row, col].",
      starter: "import numpy as np\npicture = np.zeros((7, 7))\npicture[1:6, 3:6] = 1\nstencil = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])\nanswers = np.zeros((5, 5))\n",
      solution: "import numpy as np\npicture = np.zeros((7, 7))\npicture[1:6, 3:6] = 1\nstencil = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]])\nanswers = np.zeros((5, 5))\nfor row in range(5):\n    for col in range(5):\n        patch = picture[row:row + 3, col:col + 3]\n        answers[row, col] = np.sum(patch * stencil)\nprint(answers)\n",
      tests: [
        { name: "The left edge gives 3, and the right edge −3", code: "assert answers[2, 1] == 3 and answers[2, 4] == -3", ask: "Does the patch move along with row and col?" },
        { name: "Every place has been visited", code: "import numpy as np\nassert np.array_equal(answers, np.array([[np.sum(picture[r:r+3, c:c+3] * stencil) for c in range(5)] for r in range(5)]))", ask: "How far does each loop go? Is the second loop inside the first?" },
      ],
      hints: hints("What do you do at one place?", "Cut out a patch of 3 by 3, multiply, add up, store.", "Along a line: for i in range(5): out[i] = np.sum(x[i:i + 3] * k).", "for row in range(5): for col in range(5): patch = picture[row:row + 3, col:col + 3], and answers[row, col] = np.sum(patch * stencil)"),
    }],
    clue: ["c11-stencil", "A convolution looks for the same pattern everywhere, with one small set of weights."],
  }),
  lesson({
    id: "c11-2", title: "What do the units prefer?", minutes: 20, nmaSource: ["W1D5_T2", "W1D5_T3"], needsLessons: ["A7", "D1"],
    question: "What do units and neurons prefer?",
    scene: "A network has been trained to say whether stripes lean left or right. You would like to know what its units care about. You can't ask them. But you have done this before, with a cell in the visual cortex: show it stripes at every angle, and listen.",
    predict: {
      prompt: "You show stripes at every angle to a trained unit. What will you find?",
      options: [
        no("It answers all of them alike. It is a machine.", "units-have-no-taste", "How would it tell left from right then?"),
        yes("Some units have a favourite angle, like cells in the visual cortex.", "Would all units have one?"),
        no("It answers only upright stripes.", "units-only-upright", "What would the network need, to know a lean to the left?"),
      ],
      hints: hints("What does a stripy stencil answer best?", "Stripes that lie as its own do.", "A key turns in the lock that has its shape.", "This is a guess, so any answer lets you continue. In the lab, you will test two units and two neurons."),
    },
    lab: {
      lab: "favourite-angle", goal: ["solved", 3],
      task: "You have two units from a network and two made-up neurons of a mouse. Turn the stripes, and watch how strongly each of them answers. 0 degrees is upright.",
      hints: hints("How would you find the favourite angle of one of them?", "Turn slowly from one end to the other, and watch for the highest response.", "Turn a radio dial until the station is loudest.", "First: unit 1 at −40. Second: neuron 1 at 30. Third: unit 2."),
    },
    confront: { finding: "Unit 1 liked −40 degrees best, and neuron 1 liked 30. Unit 2 answered every angle nearly the same.", ask: "Could you have told, from the curves alone, which one was made of silicon?" },
    explain: {
      ask: "What does a tuning curve tell you about a unit or a neuron? What does it leave open?",
      keyIdeas: ["It shows what something answers most", "You can measure it on a unit and on a neuron, in the same way", "A similar curve doesn't show that it was made in a similar way", "It tells you only about the things that you showed"],
      sample: "The curve shows which angle gets the strongest answer. I can draw one for a unit and one for a neuron, so I can compare them. But two things can have the same curve for different reasons. And I only tried stripes, so I don't know what faces or sounds would do.",
    },
    name: {
      term: "Orientation tuning",
      meaning: "Answering some tilts more than others. A curve of the answers against the tilt is a [[tuning curve]]. It is like asking guests about each dish on the menu. But guests know dishes that aren't on it. A tuning curve is silent about everything you didn't show. Such cells are found in the visual cortex of mice, cats and monkeys.",
    },
    transfer: {
      prompt: "A neuron answers strongly to stripes at 30 degrees. What may you say?",
      options: [
        no("Its job is to detect 30 degrees.", "tuning-is-job", "What else might it answer, that you haven't shown?"),
        yes("Of the angles I showed, it answers 30 degrees most.", "What would you show it next?"),
        no("It fires only at 30 degrees.", "tuning-is-exact", "What did the curve look like at 40 degrees?"),
      ],
      hints: hints("Which part of the claim did you measure?", "The answers to a few angles of stripes.", "If your friend eats a lot of your soup, you don't know that it's their favourite meal.", "Stay with what you showed: of these angles, 30 got the most."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "responses has one row for each of 18 angles, and one column for each of 5 units. Store the favourite angle of each unit in favourite. np.argmax with axis=0 gives the row of the largest value in each column.",
      starter: "import numpy as np\nrng = np.random.default_rng(18)\nangles = np.arange(-90, 90, 10)\nlikes = np.array([-60, -20, 0, 40, 70])\nresponses = np.exp(-(((angles[:, None] - likes) / 25) ** 2)) + 0.02 * rng.normal(size=(18, 5))\n",
      solution: "import numpy as np\nrng = np.random.default_rng(18)\nangles = np.arange(-90, 90, 10)\nlikes = np.array([-60, -20, 0, 40, 70])\nresponses = np.exp(-(((angles[:, None] - likes) / 25) ** 2)) + 0.02 * rng.normal(size=(18, 5))\nfavourite = angles[np.argmax(responses, axis=0)]\nprint(favourite)\n",
      tests: [{ name: "Each unit gets its favourite angle in degrees", code: "assert list(favourite) == [-60, -20, 0, 40, 70]", ask: "np.argmax gives row numbers. How do you turn row numbers into angles?" }],
      hints: hints("Which row holds the strongest answer of one unit?", "np.argmax finds it. Then look up which angle belongs to that row.", "For one list: angles[np.argmax(one_unit)].", "favourite = angles[np.argmax(responses, axis=0)]"),
    }],
    clue: ["c11-angle", "Units and neurons can both have favourite angles."],
  }),
  lesson({
    id: "c11-3", title: "How do you compare a brain with a machine?", minutes: 25, nmaSource: ["W1D5_T3"], needsLessons: ["D7", "F1"],
    question: "How do you compare a brain with a machine?",
    scene: "The mouse gave you 20,000 neurons. The network has 10 units in its last layer. \"Which neuron belongs to which unit?\" asks your assistant, pencil in hand. There is no answer. But you could ask both of them the same small question: how different do these two pictures look to you?",
    predict: {
      prompt: "A brain area has 20,000 neurons, and a layer has 10 units. How can you compare them?",
      options: [
        no("Pair each unit with one neuron.", "pair-units-neurons", "What about the other 19,990?"),
        yes("Compare which pictures each of them treats as similar.", "How large would that table be, for 13 pictures?"),
        no("Not at all, because the numbers differ.", "sizes-must-match", "Can two people of different height agree on music?"),
      ],
      hints: hints("What do both of them have in common?", "They have seen the same pictures.", "Two judges with different scales can still agree on which cakes taste alike.", "This is a guess, so any answer lets you continue. In the lab, you will compare two grids."),
    },
    lab: {
      lab: "compare-grids", goal: ["solved", 3],
      task: "Thirteen pictures of stripes, from a strong lean to the left to a strong lean to the right. Each grid has a row and a column for every picture. Dark means: these two look very different to me. The mouse is made up by a computer.",
      hints: hints("What do you see on the diagonal, and what far away from it?", "On the diagonal, each picture is compared with itself. That is always pale.", "Two maps of one city drawn by different people: compare the distances, not the ink.", "First: first layer. Second: last layer. Third: first layer, shuffled."),
    },
    confront: { finding: "The first layer matched the mouse with 0.92, the last layer with 0.78, and the raw picture with 0.64. After shuffling, the match was gone.", ask: "The network never saw a neuron. What does the match of 0.92 mean, then?" },
    explain: {
      ask: "How does the comparison work, and what may you conclude from a high match?",
      keyIdeas: ["For each system, ask how different any two pictures look to it", "That gives grids of the same size, whatever the number of units", "Then correlate the two grids", "A match says that both sort the pictures alike, and not that they work alike"],
      sample: "I make a table for the mouse and one for the machine. Each square says how different two pictures look to it. The tables have the same size, so I can correlate them. If they match, both treat the same pictures as similar. How they get there can still be different.",
    },
    name: {
      term: "Representational similarity",
      meaning: "Comparing two systems by what they treat as alike. Each grid is a [[dissimilarity matrix]]: 1 minus the correlation of the answers to two pictures. It is like comparing two people by which films they find similar. But friends can tell you why. Here, a match can have many reasons, such as the pictures themselves.",
      equation: {
        spoken: "The difference between two pictures is 1 minus the correlation of the answers to them.",
        numbers: "Correlation 0.9: difference 0.1. Correlation −1: difference 2",
        parts: [{ show: "difference", means: "0 for the same answers, up to 2 for opposite ones." }, "= 1 −", { show: "r", means: "The correlation of the answers to the two pictures.", lab: "Compare the mouse with" }],
        code: "grid = 1 - np.corrcoef(answers)",
      },
    },
    transfer: {
      prompt: "A network's first layer matches the visual cortex with 0.92. A newspaper writes: \"The mouse's brain is a neural network of this kind.\" What do you write back?",
      options: [
        no("Correct. 0.92 is nearly 1.", "match-is-mechanism", "Could two different machines give the same grid?"),
        yes("Both sort these stripes in a similar way. That doesn't show how the brain does it.", "Which experiment could tell more?"),
        no("The match is worthless, because the network was trained to copy the neurons.", "trained-to-copy", "What was the network trained to do?"),
      ],
      hints: hints("What exactly was compared?", "Two tables of differences between pictures. Not wires, and not steps.", "Two clocks show the same time. One has a spring, and one has a battery.", "Similar sorting is worth knowing. The way there stays open."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Build two grids and compare them. np.corrcoef(answers) correlates every row with every other. Fill in the grid of the machine. The last lines take only the squares above the diagonal, so that no pair counts twice.",
      starter: "import numpy as np\nrng = np.random.default_rng(19)\nangles = np.linspace(-60, 60, 13)\ndef answers_of(count, noise):\n    likes = np.linspace(-90, 90, count)\n    return np.exp(-(((angles[:, None] - likes) / 28) ** 2)) + noise * rng.normal(size=(13, count))\nmouse = answers_of(60, 0.2)\nmachine = answers_of(24, 0.1)\n\ngrid_mouse = 1 - np.corrcoef(mouse)\ngrid_machine = ___\nabove = np.triu_indices(13, k=1)\nmatch = np.corrcoef(grid_mouse[above], grid_machine[above])[0, 1]\nprint(match)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(19)\nangles = np.linspace(-60, 60, 13)\ndef answers_of(count, noise):\n    likes = np.linspace(-90, 90, count)\n    return np.exp(-(((angles[:, None] - likes) / 28) ** 2)) + noise * rng.normal(size=(13, count))\nmouse = answers_of(60, 0.2)\nmachine = answers_of(24, 0.1)\n\ngrid_mouse = 1 - np.corrcoef(mouse)\ngrid_machine = 1 - np.corrcoef(machine)\nabove = np.triu_indices(13, k=1)\nmatch = np.corrcoef(grid_mouse[above], grid_machine[above])[0, 1]\nprint(match)\n",
      notes: { "above = np.triu_indices(13, k=1)": "The places above the diagonal. On it, each picture meets itself, and the difference is always 0." },
      tests: [
        { name: "Both grids have 13 rows and 13 columns", code: "assert grid_mouse.shape == (13, 13) and grid_machine.shape == (13, 13)", ask: "Whose answers go into np.corrcoef this time?" },
        { name: "The two grids match well", code: "import numpy as np\nassert match > 0.8 and np.allclose(np.diag(grid_machine), 0)", ask: "Is it 1 minus the correlation?" },
      ],
      hints: hints("How was the grid of the mouse made?", "In the same way, with other answers.", "For a third system called fish: 1 - np.corrcoef(fish).", "The gap is 1 - np.corrcoef(machine)"),
    }],
    clue: ["c11-compare", "Two systems can be compared by what they treat as similar."],
  }),
];

const cold = [
  lesson({
    id: "c11-cold1", title: "How far is it from 355 to 5?", minutes: 15, nmaSource: ["W1D5_T4"], needsLessons: ["D1"],
    question: "How far is it from 355 to 5?",
    scene: "Your decoder reads the direction in which stripes drift, from 0 to 359 degrees. It does well nearly everywhere. But the list of its largest misses looks odd: they are all close to straight up. \"The network is afraid of heights,\" says your assistant.",
    predict: {
      prompt: "The truth is 355 degrees, and the decoder says 5. How large is its miss?",
      options: [
        no("350 degrees.", "angles-on-a-line", "Draw both on a compass. How far apart are they?"),
        yes("10 degrees.", "What would a squared error on the plain numbers say?"),
        no("There is no way to tell.", "circles-unmeasurable", "How would you turn a compass needle from one to the other?"),
      ],
      hints: hints("Where are 355 and 5 on a compass?", "Both are nearly at the top, on either side of 0.", "From five to midnight to five past midnight, ten minutes pass.", "This is a guess, so any answer lets you continue. In the lab, you will turn two arrows."),
    },
    lab: {
      lab: "round-the-clock", goal: ["solved", 3],
      task: "One arrow is the truth, and the other is the decoder's guess. 0 degrees points up. Watch what your ruler makes of the distance.",
      hints: hints("Where do the numbers jump?", "From 359 back to 0, at the top.", "New Year's Eve and New Year's Day lie a night apart, and at both ends of the calendar.", "First: 355 and 5. Second: round the circle. Third: 270 and 90."),
    },
    confront: { finding: "The two arrows nearly touched, and the ruler said 350 degrees. Round the circle, it was 10.", ask: "What would a network learn, if it were punished with the first ruler?" },
    explain: {
      ask: "Why does a plain squared error fail for directions? How do you fix it?",
      keyIdeas: ["Directions go round, and numbers don't", "Near the jump, a tiny miss counts as a huge one", "Training then bends the network away from the jump", "Measure round the circle, or let the network choose between slices"],
      sample: "On a circle, 359 and 1 are neighbours. A plain ruler doesn't know that, so it punishes a good guess very hard. The network then avoids the top. I can measure the short way round. Or I cut the circle into slices like a cake, and let the network say which slice it is.",
    },
    name: {
      term: "Circular quantity",
      meaning: "Something that comes back to its start, such as a direction, an hour or a season. The error must know that. It is like a clock: from 23 to 1 is two hours. But a clock goes one way only, and a direction can turn both ways. So take the shorter way.",
    },
    transfer: {
      prompt: "A mouse falls asleep at 23:00 on one day, and at 1:00 on the next. What is the average time?",
      options: [
        no("12:00 noon.", "angles-on-a-line", "Would you find the mouse asleep at noon?"),
        yes("Midnight.", "How would you explain that to a spreadsheet?"),
        no("There is none.", "circles-unmeasurable", "What lies in the middle between the two on a clock?"),
      ],
      hints: hints("Where do the two times lie on a clock with 24 hours?", "One hour before the top, and one hour after it.", "The average of the directions 350 and 10 is straight up, not straight down.", "The middle of the short way is midnight."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Write circle_miss(a, b). It returns the short way between two directions in degrees. Take d = np.abs(a − b) % 360, and return the smaller one of d and 360 − d, using np.minimum.",
      starter: "import numpy as np\n",
      solution: "import numpy as np\n\ndef circle_miss(a, b):\n    d = np.abs(a - b) % 360\n    return np.minimum(d, 360 - d)\n\nprint(circle_miss(355, 5))\n",
      tests: [
        { name: "From 355 to 5, it is 10 degrees", code: "assert circle_miss(355, 5) == 10 and circle_miss(5, 355) == 10", ask: "What are the two ways round, and which one is shorter?" },
        { name: "It also works for whole lists", code: "import numpy as np\nassert list(circle_miss(np.array([0, 90, 200]), np.array([180, 60, 170]))) == [180, 30, 30]", ask: "np.minimum compares lists place by place. Did you use min instead?" },
      ],
      hints: hints("There are two ways from one arrow to the other. How long are they?", "d, and the rest of the circle: 360 − d.", "For hours: np.minimum(d, 24 - d).", "d = np.abs(a - b) % 360, and return np.minimum(d, 360 - d)"),
    }],
    clue: ["c11-circle", "Directions go round in a circle. An error that doesn't know that punishes good guesses."],
  }),
];

export const c11 = {
  number: 11,
  lessons,
  cold,
  board: {
    track: "11",
    title: "Does a machine see like a mouse?",
    intro: "Tomorrow, a newspaper prints your story about the mouse and the machine. Three questions are still open. The assistant has already suggested a few answers, and they are mistaken.",
    decoys: [
      { id: "x11-proof", text: "A high match proves that the brain works in the same way." },
      { id: "x11-copy", text: "The network was trained to copy the neurons." },
      { id: "x11-photo", text: "Convolution only works for photographs." },
    ],
    blanks: [
      { id: "b1", prompt: "How does the machine find an edge anywhere in the picture?", answer: "c11-stencil", ask: "Which card slides something around?" },
      { id: "b2", prompt: "What do its units have in common with cells in the visual cortex?", answer: "c11-angle", ask: "Which card talks about favourites?" },
      { id: "b3", prompt: "How can you compare 24 units with 20,000 neurons?", answer: "c11-compare", ask: "Which card doesn't need the numbers to be equal?" },
    ],
    solved: "The headline reads: \"Mouse and machine sort stripes alike. Why? Good question.\" It isn't loud, but it's true, and you wrote it. That closes Act III. You can now read a recording, and build machines that read it too.",
  },
  report: project({
    id: "c11-report", title: "One claim that holds, and one that doesn't", minutes: 20, nmaSource: [], figure: "c11",
    question: "What does the comparison support, and what doesn't it?",
    beats: [
      { kind: "scene", text: "Your page shows how well three parts of the machine match the mouse, each with its shuffled version beside it. The neurons are made up by a computer. Write one claim that these bars support, and one that they don't." },
      { kind: "explain", ask: "Which claim do the bars support?", keyIdeas: ["The first layer sorts the stripes most like the mouse", "All three match far better than their shuffled versions", "This holds for stripes, and nothing else was shown"], sample: "For these thirteen pictures of stripes, the first layer treats the same pairs as similar as the mouse does. The match is far higher than after shuffling, so it isn't an accident." },
      { kind: "explain", ask: "Which claim would go too far, and why?", keyIdeas: ["The brain doesn't have to work in the same way", "The network was built by us for one small task", "Other pictures could change the result"], sample: "I can't say that the mouse's brain is such a network. Two systems can sort pictures alike and still work in different ways. The network was trained to tell left from right, and the mouse has a life to live. With other pictures, the match might look different." },
      { kind: "clue", clueId: "c11-page", text: "I can say what a match between a brain and a machine shows, and where it ends." },
    ],
  }),
  misconceptions: {
    "one-unit-per-place": { belief: "Each place in a picture needs its own trained unit.", tempting: "Every place looks a bit different.", counterexample: "One stencil with 9 weights found all the edges, everywhere." },
    "shrink-to-find": { belief: "Make the picture smaller, and the pattern is easier to find.", tempting: "There is less to search.", counterexample: "What you cut away might contain the edge." },
    "convolution-only-photos": { belief: "Convolution is made for photographs.", tempting: "It is always shown with pictures.", counterexample: "Your smoothing window in Case 7 was one, along time." },
    "sound-needs-picture": { belief: "Sound must first become a picture.", tempting: "Many programs show it as one.", counterexample: "A short list can slide along a recording as it is." },
    "units-have-no-taste": { belief: "Units in a network answer everything alike.", tempting: "They are only numbers.", counterexample: "Unit 1 answered −40 degrees strongly, and 40 degrees hardly at all." },
    "units-only-upright": { belief: "Units like only upright stripes.", tempting: "Upright looks like the normal case.", counterexample: "Unit 1 had its favourite at −40 degrees." },
    "tuning-is-job": { belief: "A cell's favourite is its job.", tempting: "It answers so strongly.", counterexample: "You only showed stripes. Nobody knows what else it would answer." },
    "tuning-is-exact": { belief: "A tuned cell fires only at its favourite.", tempting: "That is the word \"favourite\".", counterexample: "Neuron 1 still answered with 0.86 at 40 degrees." },
    "pair-units-neurons": { belief: "To compare, each unit needs a partner neuron.", tempting: "That is how you compare two lists.", counterexample: "24 units and 60 neurons gave two grids of the same size." },
    "sizes-must-match": { belief: "Systems of different size can't be compared.", tempting: "Their numbers don't line up.", counterexample: "Both can answer the same question: how alike are these two pictures?" },
    "match-is-mechanism": { belief: "A high match shows that two systems work in the same way.", tempting: "0.92 is nearly 1.", counterexample: "Two clocks can show the same time, one with a spring and one with a battery." },
    "trained-to-copy": { belief: "The network was trained on the neurons.", tempting: "How else could it match them?", counterexample: "It was trained to say left or right. It never saw a neuron." },
    "angles-on-a-line": { belief: "355 and 5 degrees are 350 degrees apart.", tempting: "That is what subtraction says.", counterexample: "The two arrows nearly touch." },
    "circles-unmeasurable": { belief: "On a circle, distances make no sense.", tempting: "There are always two ways round.", counterexample: "Take the shorter way. The largest distance is then 180 degrees." },
  },
  words: {
    "convolutional layer": "A layer whose units all use the same small stencil, each on its own patch.",
    stencil: "A small table of weights that slides over a picture.",
    patch: "The small part of a picture that lies under a stencil.",
    answer: "What a unit gives back for one input.",
    "orientation tuning": "Answering some tilts more strongly than others.",
    "representational similarity": "Comparing two systems by which things each of them treats as alike.",
    "dissimilarity matrix": "A grid that says how different any two things look to a brain area or a machine.",
    difference: "How far apart two things are.",
    "circular quantity": "Something that comes back to its start, such as a direction or the time of day.",
  },
};
