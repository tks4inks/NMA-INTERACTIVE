import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c09-1", title: "Which side should you photograph?", minutes: 20, nmaSource: ["W1D4_T1"], needsLessons: ["F1", "F3", "F8"],
    question: "Which side should you photograph?",
    scene: "You recorded 300 neurons. To draw one moment, you would need a chart with 300 axes, and your screen has two. \"Then we draw neuron 1 and neuron 2,\" says your assistant, \"and forget the rest.\" You look at the shadow of your cup on the wall. It shows the handle, or it doesn't. It depends on the lamp.",
    predict: {
      prompt: "A cloud of points in space throws a flat shadow. What decides how much the shadow tells you?",
      options: [
        no("Nothing. A shadow always loses the same amount.", "all-views-equal", "What does the shadow of a coin look like, from the side and from the front?"),
        yes("The side from which you look.", "How would you find the best side, without trying them all?"),
        no("The number of points.", "count-decides-view", "Would more points help, if you look at a pancake edge on?"),
      ],
      hints: hints("From which side do you photograph a bicycle?", "From the side, not from the front. From the front, it is a thin line.", "The shadow of a pencil can be a long line or a small dot.", "This is a guess, so any answer lets you continue. In the lab, you will turn the cloud yourself."),
    },
    lab: {
      lab: "best-shadow", goal: ["solved", 3],
      task: "This cloud has three dimensions, as if you had recorded three neurons. You see only its flat shadow. Turn the cloud, and watch how much of its variation the shadow keeps. The colours mark two groups.",
      hints: hints("What shape could the cloud have?", "It is flat, like a pancake that lies tilted in space. Look at it from above.", "To see what is on a tray, hold it flat under your eyes, not edge on.", "First: round −55. Second: round 35 and tip −35. Third: round 25 and tip 60."),
    },
    confront: { finding: "The poorest shadow kept 23% of the variation, and the best one 99%. One shadow kept over 60%, and still hid the two groups completely.", ask: "What would you have reported, if you had seen only one shadow?" },
    explain: {
      ask: "How can two numbers replace three without losing much? When does it go wrong?",
      keyIdeas: ["The three neurons don't vary independently", "So the cloud is nearly flat", "A shadow from the right side keeps nearly all of it", "A shadow can keep much, and still hide what you need"],
      sample: "The cloud looks three-dimensional, but it is a tilted pancake. If I look straight at the flat side, I see almost everything. From another side, points that lie far apart fall on top of each other. And how much I keep doesn't tell me whether I kept the interesting part.",
    },
    name: {
      term: "Projection",
      meaning: "The shadow of data on fewer dimensions. Each new number is a dot product: how far a point lies along a chosen direction. It works like a lamp and a wall. But a lamp needs three dimensions, and the sums work with 300. Nobody can picture that. The rules for three stay true all the same.",
    },
    transfer: {
      prompt: "Two neurons are drawn against each other, and left and right trials overlap completely. Can the choice still be read from the whole recording?",
      options: [
        no("No. The picture shows that they are the same.", "one-view-is-all", "What did the shadow show from the poor side?"),
        yes("Yes. Another direction may pull them apart.", "How could you search for such a direction?"),
        no("Only with more trials.", "count-decides-view", "Would more points help you from the poor side?"),
      ],
      hints: hints("Did the groups in the lab exist while you couldn't see them?", "Yes. They lay behind each other.", "Two people in a queue look like one from the front.", "Overlap in one view says nothing about the others."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "X holds 500 moments of 3 neurons. direction is an arrow of length 1. Project the data onto it, and store the result in shadow. Then store the share of the total variance that it keeps in kept: the variance of shadow, divided by the sum of the variances of the three columns.",
      starter: "import numpy as np\nrng = np.random.default_rng(14)\nhidden = rng.normal(size=500)\nX = np.outer(hidden, [2, 1, 2]) + 0.3 * rng.normal(size=(500, 3))\ndirection = np.array([2, 1, 2]) / 3\n",
      solution: "import numpy as np\nrng = np.random.default_rng(14)\nhidden = rng.normal(size=500)\nX = np.outer(hidden, [2, 1, 2]) + 0.3 * rng.normal(size=(500, 3))\ndirection = np.array([2, 1, 2]) / 3\nshadow = X @ direction\nkept = np.var(shadow) / np.sum(np.var(X, axis=0))\nprint(kept)\n",
      tests: [
        { name: "There is one number for each moment", code: "assert shadow.shape == (500,)", ask: "Which sign multiplies a table by an arrow?" },
        { name: "One direction keeps nearly everything", code: "import numpy as np\nassert abs(kept - np.var(X @ direction) / np.var(X, axis=0).sum()) < 1e-9", ask: "Is np.var(X, axis=0) added up over the three neurons?" },
      ],
      hints: hints("How far does each point lie along the arrow?", "That is a dot product for each row: X @ direction.", "For the share of one column: np.var(X[:, 0]) / np.sum(np.var(X, axis=0)).", "shadow = X @ direction, and kept = np.var(shadow) / np.sum(np.var(X, axis=0))"),
    }],
    clue: ["c9-side", "Some viewpoints keep more of the variation. But a good share of it can still hide what you need."],
  }),
  lesson({
    id: "c09-2", title: "Can the data choose the angle?", minutes: 25, nmaSource: ["W1D4_T2"], needsLessons: ["F3", "F9", "D1"],
    question: "Can the data choose the angle?",
    scene: "Turning a cloud by hand works for three neurons. You have 300. Your assistant offers to turn it round for a few thousand years. You look at the cloud of only two neurons, stretched like a cigar. If the data could speak, wouldn't it point along its own long side?",
    predict: {
      prompt: "Two neurons rise and fall together. You may keep only one number for each moment. Which one?",
      options: [
        no("The activity of the louder neuron.", "keep-one-neuron", "What about the news that the other one has?"),
        yes("The place along the long side of the cloud.", "How can you work out where the long side points?"),
        no("The difference between the two neurons.", "difference-tells-most", "If they rise and fall together, how much does their difference vary?"),
      ],
      hints: hints("In which direction do the points differ most?", "Along the cigar. Across it, they hardly differ.", "Describe where a house lies along a straight road: one number is enough.", "This is a guess, so any answer lets you continue. In the lab, you will turn an axis through the cloud."),
    },
    lab: {
      lab: "turn-the-axis", goal: ["solved", 3],
      task: "Each dot is one moment of two neurons. The line is your axis. The histogram shows where the dots land if you push each of them straight onto the axis. Turn it.",
      hints: hints("When is the histogram widest?", "When the axis lies along the cloud. It is narrowest at a right angle to that.", "Look along a loaf of bread, and then across it.", "First: 35 degrees. Second: 125. Third: the second data set, at 120."),
    },
    confront: { finding: "At 35 degrees, one number caught 91% of the spread of two neurons. In the second data set, the axis with the most spread hid the choice, and one with little spread showed it.", ask: "What does PCA look for: the spread, or the choice?" },
    explain: {
      ask: "How does the data choose its own axes? Why isn't the first one always the most interesting?",
      keyIdeas: ["The first axis lies along the greatest spread", "The next one stands at a right angle, and takes the most of the rest", "Each axis is a mix of all the neurons", "Large spread may come from something you don't care about"],
      sample: "I look for the direction in which the points differ most, and that is my first axis. Then I look for the next one at a right angle. That keeps as much of the spread as possible. But spread can come from running or waking, too. The choice may hide in a small direction.",
    },
    name: {
      term: "Principal component analysis",
      meaning: "Finding the directions of greatest spread, one by one. PCA for short. They are the [[eigenvector]]s of the [[covariance matrix]], which says how neurons vary together. It is like folding a map along its long side. But PCA doesn't know what matters to you.",
      equation: {
        spoken: "The covariance matrix is the flipped data times the data, divided by the number of moments.",
        numbers: "Two neurons, moments (1, 1) and (−1, −1): every entry is 1",
        parts: [{ show: "C", means: "How each pair of neurons varies together." }, "=", { show: "Xᵀ", means: "The centred data with rows and columns swapped." }, "@", { show: "X", means: "The data, with each neuron's mean taken away." }, "÷", { show: "N", means: "The number of moments." }],
        code: "C = X.T @ X / len(X)",
      },
    },
    machine: {
      lead: "Is this still the learning machine? Partly. It has weights and a total, but nobody tells it the right answer.",
      parts: { inputs: "The activity of the neurons", weights: "The direction of the axis", total: "The place along the axis", rule: "None", prediction: "The original activity, rebuilt", error: "What the rebuilt activity misses" },
      changed: ["weights", "prediction", "error"],
      words: [{ word: "Unsupervised learning", life: "Sorting your photos without any labels on them.", here: "The axis comes from the activity alone. Nobody mentions left or right.", without: "You could only look for things that somebody had already named." }],
    },
    transfer: {
      prompt: "The first component of a recording follows how fast the mouse is running. The choice doesn't show in it. What do you conclude?",
      options: [
        no("The choice isn't in this recording.", "big-is-meaningful", "Where was the choice in the second data set of the lab?"),
        yes("Running makes the largest changes. The choice may lie in another direction.", "How would you search for it?"),
        no("The first component is mistaken.", "pca-knows-question", "Did PCA know that you care about the choice?"),
      ],
      hints: hints("What does the first component promise?", "Only the greatest spread. Not the greatest interest.", "In a noisy café, the loudest sound is the coffee machine, not your friend.", "Look at the other components, or train a decoder on the choice."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Do a PCA by hand. Take the mean away, make the covariance matrix, and get its eigenvectors. np.linalg.eigh sorts them from small to large. Fill in the first step: the centred data.",
      starter: "import numpy as np\nrng = np.random.default_rng(15)\nhidden = rng.normal(size=(400, 1))\nX = 5 + hidden @ np.array([[3.0, 1.0, 2.0]]) + 0.5 * rng.normal(size=(400, 3))\n\ncentred = ___\nC = centred.T @ centred / len(X)\nvalues, vectors = np.linalg.eigh(C)\nfirst = vectors[:, -1]\nshare = values[-1] / values.sum()\nprint(np.round(first, 2), share)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(15)\nhidden = rng.normal(size=(400, 1))\nX = 5 + hidden @ np.array([[3.0, 1.0, 2.0]]) + 0.5 * rng.normal(size=(400, 3))\n\ncentred = X - X.mean(axis=0)\nC = centred.T @ centred / len(X)\nvalues, vectors = np.linalg.eigh(C)\nfirst = vectors[:, -1]\nshare = values[-1] / values.sum()\nprint(np.round(first, 2), share)\n",
      notes: { "first = vectors[:, -1]": "The last column belongs to the largest eigenvalue, so it is the direction of greatest spread.", "share = values[-1] / values.sum()": "Each eigenvalue is the spread along its direction." },
      tests: [
        { name: "Each neuron now has a mean of 0", code: "import numpy as np\nassert centred.shape == (400, 3) and np.allclose(centred.mean(axis=0), 0)", ask: "Do you take away one mean for each neuron, and not one for all?" },
        { name: "The first direction points along the hidden signal", code: "import numpy as np\nassert abs(abs(first @ np.array([3, 1, 2]) / np.sqrt(14)) - 1) < 0.01", ask: "Is the centred data still a table with 400 rows?" },
      ],
      hints: hints("Where must the middle of the cloud be, before you look for directions?", "At zero. So each column needs its own mean taken away.", "For one list: v - v.mean(). For a table with one mean per column, add axis=0.", "The gap is X - X.mean(axis=0)"),
    }],
    clue: ["c9-spread", "PCA finds the directions of greatest spread. Most spread doesn't have to mean most interesting."],
  }),
  lesson({
    id: "c09-3", title: "How little can you keep?", minutes: 20, nmaSource: ["W1D4_T3"], needsLessons: ["F2", "F8"],
    question: "How little can you keep?",
    scene: "The computer's memory is full. Hundreds of small pictures of handwritten digits, each with 144 squares. \"We'll have to delete half of them,\" says your assistant. You look at one. If a square is dark, the square beside it is nearly always dark as well. Do you really need all 144 numbers?",
    predict: {
      prompt: "Each picture has 144 numbers. How many could rebuild it, so that you can still read the digit?",
      options: [
        no("All 144. Each square counts.", "every-number-needed", "How much news is in a square that its neighbour has told you already?"),
        yes("Maybe 10 to 30.", "What would the pieces look like, from which you rebuild it?"),
        no("One: the digit itself.", "label-is-picture", "Could you redraw this very handwriting, if you know only that it's a 2?"),
      ],
      hints: hints("Are the 144 numbers independent?", "No. Neighbouring squares mostly agree, and the corners are always empty.", "A recipe with 6 ingredients describes a cake of a million crumbs.", "This is a guess, so any answer lets you continue. In the lab, you will rebuild a digit piece by piece."),
    },
    lab: {
      lab: "rebuild-digit", goal: ["solved", 3],
      task: "PCA has found 60 pieces that all these pictures share. A copy is the average picture, plus a bit of each piece. You decide how many pieces to use. The handwriting is made up by a computer.",
      hints: hints("When can you read it? And when does the number stop climbing fast?", "The first pieces bring the most. Each further one brings less.", "A portrait: a few lines give you the face, and a thousand more give you the wrinkles.", "First: 6 pieces. Second: 29. Third: 10 pieces, and another picture."),
    },
    confront: { finding: "Six pieces kept half of the variation, and 29 kept 90%. The other 115 numbers told you only the last tenth.", ask: "How many numbers does this handwriting really need?" },
    explain: {
      ask: "How can a few pieces stand in for a whole picture? What gets lost?",
      keyIdeas: ["The pieces are patterns that many pictures share", "Each picture is a mix of them", "The first few carry the most", "What is special about one picture gets lost first"],
      sample: "Most digits share the same few strokes, so I can store how much of each stroke is in a picture. A few numbers bring back the digit. The small quirks of one person's writing need many more pieces, so they go first.",
    },
    name: {
      term: "Intrinsic dimensionality",
      meaning: "How many numbers the data really needs. The share kept by the first pieces is the [[variance explained]]. A train on a track has a place on the map with two numbers, yet one is enough. But a track is exactly one line. For data, you must choose where to stop.",
      equation: {
        spoken: "The variance explained is the spread you keep, divided by the whole spread.",
        numbers: "Spreads 6, 3, 1: the first two keep 9 ÷ 10 = 90%",
        parts: [{ show: "kept", means: "The share of the variation that you keep.", lab: "Pieces used" }, "=", { show: "λ₁ + … + λ_K", means: "The spread along each piece that you keep." }, "÷", { show: "λ₁ + … + λ_N", means: "The spread along all of them." }],
        code: "kept = np.cumsum(values) / np.sum(values)",
      },
    },
    transfer: {
      prompt: "From 300 neurons, 8 components explain 90% of the variance. What does that suggest?",
      options: [
        no("292 neurons are useless.", "components-are-neurons", "Is a component one neuron, or a mix of all of them?"),
        yes("The neurons move together in a few shared patterns.", "What might such a pattern be?"),
        no("The brain has eight dimensions.", "model-is-brain", "Would the number be the same for another task, or a longer recording?"),
      ],
      hints: hints("What is a component made of?", "A weight for each of the 300 neurons. So all of them take part.", "An orchestra of 80 people may play only 4 tunes at a time.", "The activity follows a few shared patterns, in this task and in this recording."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "values holds the spread along each of 50 components, from large to small. Store the running share of the total in kept, using np.cumsum. Then store the smallest number of components that keeps 90% or more in needed.",
      starter: "import numpy as np\nvalues = 100 * 0.8 ** np.arange(50)\n",
      solution: "import numpy as np\nvalues = 100 * 0.8 ** np.arange(50)\nkept = np.cumsum(values) / np.sum(values)\nneeded = np.argmax(kept >= 0.9) + 1\nprint(needed)\n",
      tests: [
        { name: "kept climbs from 20% to 100%", code: "assert len(kept) == 50 and abs(kept[0] - 0.2) < 0.001 and abs(kept[-1] - 1) < 1e-9", ask: "Do you divide the running sum by the sum of all values?" },
        { name: "11 components are needed", code: "assert needed == 11", ask: "Python counts places from 0. How many components have you kept at place 0?" },
      ],
      hints: hints("Where is kept above 0.9 for the first time?", "np.argmax(kept >= 0.9) gives the first place where it is true. Place 0 means one component.", "np.cumsum([3, 2, 1]) gives 3, 5, 6.", "kept = np.cumsum(values) / np.sum(values), and needed = np.argmax(kept >= 0.9) + 1"),
    }],
    clue: ["c9-few", "A few components can keep most of a picture. What is special about one example gets lost first."],
  }),
  lesson({
    id: "c09-4", title: "Can you trust a pretty map?", minutes: 20, nmaSource: ["W1D4_T4"], needsLessons: ["F8"],
    question: "Can you trust a pretty map?",
    scene: "Your assistant found a new method, and the picture is stunning: islands of points, neatly apart, in every colour. \"Look! Seven new kinds of neuron!\" You ask for the settings. \"Oh, I tried a few until it looked good.\" You feel a slight chill.",
    predict: {
      prompt: "A method draws points with ten numbers each on a flat map, so that neighbours stay neighbours. What happens to large distances?",
      options: [
        no("They stay true as well.", "map-gaps-are-real", "Can you press an orange peel flat, without tearing it?"),
        yes("They can be squeezed or stretched.", "How would you notice that on the map?"),
        no("They vanish. All points end up together.", "map-collapses", "What keeps strangers apart on the map?"),
      ],
      hints: hints("What does the method promise, and what does it not mention?", "It promises that near neighbours stay near. It says nothing about the rest.", "On a map of the underground, the stops are in the right order, and the distances are not true.", "This is a guess, so any answer lets you continue. In the lab, you will change the settings of the map."),
    },
    lab: {
      lab: "pretty-map", goal: ["solved", 3],
      task: "Ninety points with ten numbers each. In the real data, group C is five times as far from A as B is. Compare the two maps, and change how many neighbours each point cares about.",
      hints: hints("Do the clumps stay, when you change a setting?", "Real groups survive different settings. Invented ones come and go.", "If a face in the clouds is gone once you tilt your head, it was never there.", "First: t-SNE with 20 neighbours. Second: 2 neighbours. Third: the mystery data, first with t-SNE and then with PCA."),
    },
    confront: { finding: "On the t-SNE map, the far group lay about as close as the near one. With 2 neighbours, true groups crumbled, and pure noise formed clumps.", ask: "What would you ask, before you believe in seven new kinds of neuron?" },
    explain: {
      ask: "What can you read from such a map, and what can't you?",
      keyIdeas: ["Near neighbours on the map are mostly near in the data", "The gaps between islands mean little", "The size of an island means little", "Try several settings, and check with another method"],
      sample: "If two points sit side by side, they are probably alike. But I can't say that one island is further away than another, because the map doesn't keep that. And with a poor setting, it invents islands out of noise. So I try several settings and look at the real distances.",
    },
    name: {
      term: "t-SNE",
      meaning: "A method that bends data onto a flat map, and tries to keep each point's neighbours. The number of neighbours it cares about is called [[perplexity]]. It is like seating guests at a wedding so that friends sit together. The distance between two tables then means nothing. But guests can tell you who their friends are. Here, the setting decides.",
    },
    transfer: {
      prompt: "On a t-SNE map, cluster A is twice as large as cluster B, and lies far from it. What may you conclude?",
      options: [
        no("A varies more than B.", "map-size-is-real", "Does the method promise anything about sizes?"),
        no("A and B are very different.", "map-gaps-are-real", "How far apart was the far group in the lab, on the map?"),
        yes("Not much. Check in the original data.", "Which two checks would you make first?"),
      ],
      hints: hints("What does t-SNE try to keep?", "Neighbours. Neither sizes nor gaps.", "At the wedding, a large table doesn't mean that its guests are tall.", "Neither the size nor the distance can be trusted. Measure both in the original data."),
    },
    code: [{
      level: "fill", packages: ["numpy", "scikit-learn"],
      task: "Draw a map of pure noise with a very low perplexity. X has no groups at all. Fill in the perplexity 2, and run it. The last lines count how many points have a neighbour that sits very close.",
      starter: "import numpy as np\nfrom sklearn.manifold import TSNE\nrng = np.random.default_rng(16)\nX = rng.normal(size=(60, 10))\n\nmap2 = TSNE(perplexity=___, random_state=0, init=\"random\").fit_transform(X)\ngaps = np.linalg.norm(map2[:, None] - map2[None], axis=2)\nnearest = np.sort(gaps, axis=1)[:, 1]\nclumped = np.mean(nearest < 0.1 * np.median(gaps))\nprint(clumped)\n",
      solution: "import numpy as np\nfrom sklearn.manifold import TSNE\nrng = np.random.default_rng(16)\nX = rng.normal(size=(60, 10))\n\nmap2 = TSNE(perplexity=2, random_state=0, init=\"random\").fit_transform(X)\ngaps = np.linalg.norm(map2[:, None] - map2[None], axis=2)\nnearest = np.sort(gaps, axis=1)[:, 1]\nclumped = np.mean(nearest < 0.1 * np.median(gaps))\nprint(clumped)\n",
      notes: { "gaps = np.linalg.norm(map2[:, None] - map2[None], axis=2)": "The distance on the map between every two points.", "nearest = np.sort(gaps, axis=1)[:, 1]": "Place 0 is the point itself, so place 1 is its nearest neighbour." },
      tests: [
        { name: "Every point has a place on the map", code: "assert map2.shape == (60, 2)", ask: "Is there a number in the gap?" },
        { name: "Most points sit in a clump, although there are no groups", code: "assert clumped > 0.5", ask: "Is the perplexity as low as the task says?" },
      ],
      hints: hints("How many neighbours should each point care about?", "Two. That is the perplexity.", "For fifty neighbours it would be perplexity=50.", "The gap is 2"),
    }],
    clue: ["c9-map", "A map's clusters and distances can mislead. Change the settings, and check in the original data."],
  }),
];

export const c09 = {
  number: 9,
  lessons,
  board: {
    track: "9",
    title: "Is there a simpler picture?",
    intro: "The museum wants one picture of 300 neurons for its wall. Four questions decide which one may hang there. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x9-pick", text: "PCA picks the most important neurons." },
      { id: "x9-most", text: "The direction with the most spread is the most meaningful one." },
      { id: "x9-gap", text: "The gaps between islands on a t-SNE map are real distances." },
    ],
    blanks: [
      { id: "b1", prompt: "Why does this view show more than that one?", answer: "c9-side", ask: "Which card compares viewpoints?" },
      { id: "b2", prompt: "Who chose the axes?", answer: "c9-spread", ask: "Which card names a method that goes by spread?" },
      { id: "b3", prompt: "How many numbers do you really need?", answer: "c9-few", ask: "Which card rebuilds something from pieces?" },
      { id: "b4", prompt: "Those islands are lovely. May we count them?", answer: "c9-map", ask: "Which card is careful with maps?" },
    ],
    solved: "The museum got a plain picture, with a note beside it that says what was left out. You can now turn hundreds of neurons into something that people can see.",
  },
  report: project({
    id: "c09-report", title: "Many neurons, one path", minutes: 20, nmaSource: [], figure: "c09",
    question: "What do thirty neurons do together, while the mouse decides?",
    beats: [
      { kind: "scene", text: "Your page draws thirty neurons as a single moving point. PCA found the two directions of greatest spread, and each line follows the point through one second. One line is the average of the left trials, and the other of the right trials. They start together, and then they part." },
      { kind: "explain", ask: "What do the two paths show, in your own words?", keyIdeas: ["Each point is the state of all neurons at one moment", "The paths begin at the same place", "They part when the choice builds up"], sample: "Each point on a line stands for all thirty neurons at one moment. At first, both kinds of trial look the same. Then the paths go different ways, so the neurons begin to say left or right." },
      { kind: "explain", ask: "What was lost by flattening it? What would you check?", keyIdeas: ["A small part of the variation is missing", "Single neurons and single trials can't be seen", "The axes are mixes, and not things in the brain", "Other directions may hold something important"], sample: "Two directions keep most of the variation, but not all of it. I can't see what one neuron did, or how much single trials differ. I would check the third and fourth directions, and test on new trials if the paths still part." },
      { kind: "clue", clueId: "c9-page", text: "I can draw many neurons as one path, and say what got lost on the way." },
    ],
  }),
  misconceptions: {
    "all-views-equal": { belief: "Every view of the data loses the same amount.", tempting: "Three dimensions become two each time.", counterexample: "One shadow kept 23%, and another 99%." },
    "count-decides-view": { belief: "More points make any view useful.", tempting: "More data usually helps.", counterexample: "A pancake seen edge on stays a line, however many points it has." },
    "one-view-is-all": { belief: "If two groups overlap in one picture, they are the same.", tempting: "You can see it with your own eyes.", counterexample: "The two groups were only behind each other." },
    "keep-one-neuron": { belief: "To simplify, keep the best neuron and drop the rest.", tempting: "It is easy to explain.", counterexample: "A mix of both neurons caught 91% of the spread." },
    "difference-tells-most": { belief: "The difference between two neurons tells you the most.", tempting: "Differences sound informative.", counterexample: "For neurons that move together, the difference hardly varied." },
    "big-is-meaningful": { belief: "The direction with the most variance means the most.", tempting: "It comes first in the list.", counterexample: "In the second data set, the choice lay in a direction with little spread." },
    "pca-knows-question": { belief: "PCA looks for what you are interested in.", tempting: "It feels like an answer.", counterexample: "It never got to see which trials were left or right." },
    "every-number-needed": { belief: "Every measured number is needed.", tempting: "Why else would you measure it?", counterexample: "29 numbers kept 90% of what 144 said." },
    "label-is-picture": { belief: "A label says as much as the picture.", tempting: "It's a 2, and that's that.", counterexample: "You couldn't redraw this handwriting from the label." },
    "components-are-neurons": { belief: "Each component is one important neuron.", tempting: "Both come in lists.", counterexample: "Each component has a weight for every neuron." },
    "model-is-brain": { belief: "A number from the analysis is a number in the brain.", tempting: "It came out of brain data.", counterexample: "Another task or a longer recording gives another number." },
    "map-gaps-are-real": { belief: "Distances on a pretty map are real distances.", tempting: "That is how maps work.", counterexample: "A group that was 5 times as far looked about as close as the other." },
    "map-collapses": { belief: "A flat map pushes everything into one heap.", tempting: "There is so little room.", counterexample: "The islands were far apart, and tidier than the data." },
    "map-size-is-real": { belief: "A large cluster on a t-SNE map varies more.", tempting: "It takes up more room.", counterexample: "The method spreads out tight groups, and squeezes loose ones." },
  },
  words: {
    projection: "The shadow of data on fewer dimensions.",
    "principal component analysis": "A way of finding the directions of greatest spread in data. PCA for short.",
    PCA: "Short for principal component analysis.",
    "covariance matrix": "A table that says how each pair of neurons varies together.",
    "Xᵀ": "The table X with its rows and columns swapped.",
    "unsupervised learning": "Finding patterns without being told the right answers.",
    "intrinsic dimensionality": "How many numbers data really needs, however many were measured.",
    "variance explained": "The share of the variation that a simpler picture keeps.",
    kept: "The share that is left after something has been simplified.",
    "λ₁ + … + λ_K": "The spreads along the first K components, added up.",
    "λ₁ + … + λ_N": "The spreads along all components, added up.",
    "t-SNE": "A method that bends data onto a flat map and tries to keep each point's neighbours.",
    perplexity: "In t-SNE, about how many neighbours each point cares about.",
  },
};
