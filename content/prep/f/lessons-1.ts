import { hints, lesson, no, yes } from "../../build";

export const lessons = [
  lesson({
    id: "prep-f1", title: "A list is an arrow", minutes: 20, nmaSource: ["W0D3_T1"],
    question: "How do you draw what a whole group of neurons is doing?",
    scene: "Neuron A fires 4 spikes above normal, and neuron B fires 3 below. Your assistant writes \"4, −3\" and calls it two facts. \"Two neurons, two bars,\" they say. But the team keeps asking for one picture of the pair, so that they can compare one moment with the next.",
    predict: {
      prompt: "Two numbers describe two neurons at one moment. What single picture could hold both?",
      options: [
        no("None. Two numbers need two pictures.", "numbers-stay-apart", "How does a map show how far east and how far north a town is?"),
        yes("One arrow: one number goes sideways, the other goes up.", "What would the length of that arrow tell you?"),
        no("Their average, as one bar.", "mean-says-all", "Would 4 and −3 look any different from 1 and 0?"),
      ],
      hints: hints("How does a map place a town?", "Use one direction for each number.", "Three streets east and two north: that is one arrow on a map.", "This is a guess, so any answer lets you continue. In the lab, you will draw the arrow."),
    },
    lab: {
      lab: "one-arrow", goal: ["solved", 3],
      task: "Neuron A moves the tip of the arrow sideways. Neuron B moves it up and down. Zero means normal activity. Draw the three arrows.",
      hints: hints("Which way does \"below normal\" point?", "The length comes from squares: sideways squared plus up squared, and then the root.", "For 6 and 8: 36 + 64 = 100, and the root is 10. Divided by 10, you get 0.6 and 0.8.", "First: A 4, B −3. Second: A 3, B 4. Third: A 0.6, B 0.8."),
    },
    confront: { finding: "One arrow held both numbers. (4, −3) and (3, 4) had the same length and different directions. Dividing by the length kept only the direction.", ask: "Which question can the team now answer at a glance?" },
    explain: {
      ask: "What do the length and the direction of the arrow say about the two neurons?",
      keyIdeas: ["The length says how strong the activity is overall", "The direction says how it is shared between them", "Dividing by the length leaves the direction alone", "More neurons mean more directions"],
      sample: "A long arrow means that a lot is going on. The direction shows who does how much: mostly A, mostly B, or both. If I make every arrow length one, I can compare patterns without caring about strength.",
    },
    name: {
      term: "Vector",
      meaning: "A list of numbers in a fixed order, which you can also draw as an arrow. A [[unit vector]] has length 1. It is like directions to a place: how far east, how far north. But directions stop at three numbers. A vector for 100 neurons has 100, and nobody can draw it.",
      equation: {
        spoken: "Square every number, add the squares, and take the square root.",
        numbers: "√(4² + (−3)²) = √25 = 5",
        parts: [{ show: "‖v‖", means: "The length of the vector v." }, "= √(", { show: "v₁", means: "The first number of v.", lab: "Neuron A" }, "² +", { show: "v₂", means: "The second number of v.", lab: "Neuron B" }, "²)"],
        code: "length = np.sqrt(np.sum(v ** 2))",
      },
    },
    transfer: {
      prompt: "On Monday, two neurons fire (2, 1) above normal. On Tuesday, they fire (6, 3). What changed?",
      options: [
        no("The pattern: the neurons now share the work differently.", "length-is-direction", "How many times as active is A as B on each day?"),
        yes("Only the strength. The direction is the same.", "What would the two unit vectors look like?"),
        no("Nothing, since both are above normal.", "numbers-stay-apart", "Would the two arrows cover each other exactly?"),
      ],
      hints: hints("How do the two arrows lie on the map?", "Divide Tuesday by 3.", "A recipe for two and for six people has the same mix.", "(6, 3) is 3 times (2, 1). It is the same direction, three times as long."),
    },
    code: [
      {
        level: "run",
        task: "NumPy finds the length of a vector. Predict the length of (4, -3). Run the code, then change v to (6, 8) and run it again.",
        packages: ["numpy"],
        starter: "import numpy as np\nv = np.array([4, -3])\nlength = np.linalg.norm(v)\nunit = v / length\nprint(length)\nprint(unit)\n",
        solution: "import numpy as np\nv = np.array([6, 8])\nlength = np.linalg.norm(v)\nunit = v / length\nprint(length)\nprint(unit)\n",
        notes: { "v = np.array([4, -3])": "A vector is an array of numbers.", "length = np.linalg.norm(v)": "linalg is NumPy's toolbox for vectors and tables. norm is another word for length.", "unit = v / length": "The same direction, with length 1." },
        tests: [{ name: "The length is 10", code: "assert list(v) == [6, 8] and abs(length - 10) < 1e-9", ask: "Which line holds the vector?" }],
        hints: hints("Where are the two numbers?", "Change what is inside the square brackets.", "For one and two: np.array([1, 2]).", "Line 2 becomes v = np.array([6, 8]). The length is 10."),
      },
      {
        level: "write",
        task: "Write a function normalize that takes a vector and returns it with length 1, pointing the same way.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef normalize(v):\n    return v / np.linalg.norm(v)\n",
        tests: [
          { name: "(3, 4) becomes (0.6, 0.8)", code: "import numpy as np\nassert np.allclose(normalize(np.array([3, 4])), [0.6, 0.8])", ask: "What do you divide each number by?" },
          { name: "It works for five neurons too", code: "import numpy as np\nassert abs(np.linalg.norm(normalize(np.array([1, -2, 3, 0, 5]))) - 1) < 1e-9", ask: "Does your length use all the numbers?" },
        ],
        hints: hints("What did the line that made unit do?", "Divide the vector by its length.", "To make the largest value 1: v / v.max().", "def normalize(v): and then return v / np.linalg.norm(v)"),
      },
    ],
    clue: ["f-vector", "A list of numbers is also an arrow. Its length is the strength, and its direction is the pattern."],
  }),
  lesson({
    id: "prep-f2", title: "Mixing arrows", minutes: 20, nmaSource: ["W0D3_T1"],
    question: "How far can you get with two arrows?",
    scene: "Your electrodes can push a pair of neurons in only two ways. Button one pushes along (2, 1). Button two pushes along (−1, 2). The team wants the state (−4, 3). \"Impossible,\" says your assistant. \"Neither button points there.\" You wonder whether pressing them more than once, or backwards, would help.",
    predict: {
      prompt: "You may use any amount of two arrows, forwards or backwards. Which places can you reach?",
      options: [
        no("Only places on the two arrows.", "only-on-the-arrows", "What if you go along one, and then along the other?"),
        yes("Every place on the map, unless both arrows share a line.", "Why would sharing a line spoil it?"),
        no("Every place, whichever two arrows you have.", "two-is-always-enough", "What if the second arrow is the first one, only longer?"),
      ],
      hints: hints("What happens when you put one arrow at the tip of the other?", "Think of streets that cross, and of streets that run side by side.", "With steps east and steps north, you reach any corner of a town.", "This is a guess, so any answer lets you continue. In the lab, you will mix two arrows."),
    },
    lab: {
      lab: "mix-arrows", goal: ["solved", 3],
      task: "The sliders set how much of each arrow you use. The second one starts where the first ends. Reach the targets.",
      hints: hints("What does an amount below 0 do to an arrow?", "Get the sideways distance roughly right first. Then trade one arrow against the other.", "One of (2, 1) plus one of (−1, 2) is (1, 3).", "First: 2 and 1. Second: −1 and 2. Third: change the second arrow, then 2 and 1."),
    },
    confront: { finding: "Two arrows with their own directions reached both targets. Two arrows on one line could never leave that line.", ask: "What was wrong with \"neither button points there\"?" },
    explain: {
      ask: "When does a second arrow add nothing new?",
      keyIdeas: ["When it lies on the same line as the first", "Then it is the first one, stretched or turned round", "A useful arrow leaves the line of the others", "The number of useful arrows tells how many dimensions you can reach"],
      sample: "If the second arrow is a stretched copy of the first, I could have used more of the first instead. It only helps if it points off that line.",
    },
    name: {
      term: "Linear combination",
      meaning: "Some of this vector plus some of that one. All the places you can reach that way are the [[span]]. Vectors are [[linearly independent]] if none can be made from the others. It is like mixing paint from tubes. But paint can't be used backwards, and vectors can.",
      equation: {
        spoken: "An amount of the first vector, plus an amount of the second.",
        numbers: "2 × (2, 1) + 1 × (−1, 2) = (3, 4)",
        parts: [{ show: "z", means: "The place you reach." }, "=", { show: "a", means: "How much of the first.", lab: "Amount of the first" }, { show: "x", means: "The first vector." }, "+", { show: "b", means: "How much of the second.", lab: "Amount of the second" }, { show: "y", means: "The second vector." }],
        code: "z = a * x + b * y",
      },
    },
    transfer: {
      prompt: "Three electrodes push two neurons along (1, 0), (0, 1) and (2, 3). How many of them do you need to reach every state of the two neurons?",
      options: [
        no("All three, because each points somewhere else.", "more-arrows-more-reach", "Can you make (2, 3) from the other two?"),
        yes("Any two of them.", "Why would one not be enough?"),
        no("One, if you press it hard enough.", "only-on-the-arrows", "Does pressing harder ever leave the line of that arrow?"),
      ],
      hints: hints("Can one of them be made from the others?", "2 × (1, 0) + 3 × (0, 1) = ?", "With red and blue paint, a tube of purple adds nothing new.", "The third is a mix of the first two. And any two of these three have their own directions, so two are enough."),
    },
    code: [
      {
        level: "fill",
        task: "Mix two vectors with NumPy to reach (-4, 3). Fill in the amount of y.",
        packages: ["numpy"],
        starter: "import numpy as np\nx = np.array([2, 1])\ny = np.array([-1, 2])\nz = -1 * x + ___ * y\nprint(z)\n",
        solution: "import numpy as np\nx = np.array([2, 1])\ny = np.array([-1, 2])\nz = -1 * x + 2 * y\nprint(z)\n",
        notes: { "z = -1 * x + ___ * y": "NumPy multiplies every number of the vector, and then adds them place by place." },
        tests: [{ name: "z is (-4, 3)", code: "assert list(z) == [-4, 3]", ask: "After -1 * x you are at (-2, -1). What is still missing?" }],
        hints: hints("What did the second request in the lab need?", "-1 * x is (-2, -1). You still need (-2, 4).", "To add (−3, 6) you would take 3 of y.", "The gap is 2."),
      },
      {
        level: "write",
        task: "Write a function same_line(x, y) for two vectors of two numbers. It returns True if they lie on one line. That is so when x[0] * y[1] equals x[1] * y[0].",
        starter: "",
        solution: "def same_line(x, y):\n    return x[0] * y[1] == x[1] * y[0]\n",
        tests: [
          { name: "(2, 1) and (-4, -2) share a line", code: "assert same_line([2, 1], [-4, -2])", ask: "Did you multiply crosswise, the first of one with the second of the other?" },
          { name: "(2, 1) and (-1, 2) don't", code: "assert not same_line([2, 1], [-1, 2])", ask: "Do you return the answer to a question with ==?" },
        ],
        hints: hints("What does == give back?", "The whole test can go after return.", "To test if two numbers have equal squares: return a ** 2 == b ** 2.", "def same_line(x, y): and then return x[0] * y[1] == x[1] * y[0]"),
      },
    ],
    clue: ["f-span", "Amounts of vectors can be mixed. A vector that lies on the line of another adds nothing new."],
  }),
  lesson({
    id: "prep-f3", title: "Choosing your directions", minutes: 20, nmaSource: ["W0D3_T1"],
    question: "Can one state have two different descriptions?",
    scene: "Two teams recorded the same moment from the same two neurons. One lab book says (4, 2). The other says (3, −1). \"One of them has made a mistake,\" says your assistant. But both teams checked twice. The second team, it turns out, measures along two slanted directions.",
    predict: {
      prompt: "One lab says (4, 2) and the other says (3, −1), for the same moment. Can both be right?",
      options: [
        no("No, a state has only one pair of numbers.", "one-true-description", "Is 20 degrees Celsius a different temperature from 68 Fahrenheit?"),
        yes("Yes, if they measure along different directions.", "What would you need to know, to turn one into the other?"),
        no("Yes, because the neurons changed in between.", "description-moves-the-point", "It was the same moment. What else could differ?"),
      ],
      hints: hints("What does a pair of numbers mean without its directions?", "\"3 along this street, 1 back along that one\" depends on the streets.", "A sofa can be two metres from the door, or one metre from the window.", "This is a guess, so any answer lets you continue. In the lab, you will describe one point in two ways."),
    },
    lab: {
      lab: "new-directions", goal: ["solved", 3],
      task: "Reach the point with steps along two directions. Then change the directions, and describe the same point again. A step may go backwards.",
      hints: hints("Does the point move when you change the directions?", "The slanted directions are (1, 1) and (−1, 1).", "In slanted steps, (0, 2) is one of each.", "First: 4 and 2. Second: slanted, 3 and −1. Third: slanted, 2 and 2."),
    },
    confront: { finding: "The point stayed where it was. With the usual directions it was (4, 2), and with the slanted ones (3, −1).", ask: "What should every lab write next to its numbers?" },
    explain: {
      ask: "Why might a scientist choose other directions than one per neuron?",
      keyIdeas: ["The state stays the same, only its description changes", "Good directions can make a pattern simple", "For example: both together, and one against the other", "You must say which directions you use"],
      sample: "If two neurons mostly rise and fall together, one direction for \"together\" says nearly everything, and the other says little. The state is the same, but the description is shorter.",
    },
    name: {
      term: "Basis",
      meaning: "A set of directions that can describe every place, with none to spare. It must reach everywhere, and be independent. Changing the basis changes the numbers, not the place. It is like naming a town by its distance from two other towns. But distances can't be below zero, and steps can.",
    },
    transfer: {
      prompt: "Two eyes give two signals. You describe them by \"both together\" and \"left minus right\" instead of \"left\" and \"right\". What have you lost?",
      options: [
        yes("Nothing. Left and right can be worked out again.", "How would you get the left signal back?"),
        no("The left signal, because it no longer has its own number.", "one-true-description", "If the sum is 10 and the difference is 2, what are the two numbers?"),
        no("Half of it, because the signals are mixed up.", "description-moves-the-point", "How many numbers did you have before, and how many now?"),
      ],
      hints: hints("Two numbers before, and two after. Are the new directions independent?", "Add the sum and the difference, and see what you get.", "Total age 30, difference 4: the ages are 17 and 13.", "Two independent directions can describe everything. Left is half of the sum plus the difference. So nothing is lost."),
    },
    code: [
      {
        level: "run",
        task: "Turn slanted steps back into the usual description. Predict the result for 3 and -1. Then change the steps to 2 and 2.",
        packages: ["numpy"],
        starter: "import numpy as np\nu = np.array([1, 1])\nv = np.array([-1, 1])\na = 3\nb = -1\npoint = a * u + b * v\nprint(point)\n",
        solution: "import numpy as np\nu = np.array([1, 1])\nv = np.array([-1, 1])\na = 2\nb = 2\npoint = a * u + b * v\nprint(point)\n",
        notes: { "u = np.array([1, 1])": "The first slanted direction.", "point = a * u + b * v": "The usual description, built from slanted steps." },
        tests: [{ name: "The point is (0, 4)", code: "assert a == 2 and b == 2 and list(point) == [0, 4]", ask: "Did you change both a and b?" }],
        hints: hints("Which two lines hold the steps?", "Change the numbers after a = and b =.", "For one of each: a = 1 and b = 1 gives (0, 2).", "a = 2 and b = 2. The point is (0, 4)."),
      },
      {
        level: "write",
        task: "signals holds left and right. Store their mean in together, and left minus right, divided by 2, in against. Then rebuild the left signal from those two, and store it in left_again.",
        packages: ["numpy"],
        starter: "import numpy as np\nleft = np.array([4, 6, 9, 3])\nright = np.array([2, 6, 5, 7])\n",
        solution: "import numpy as np\nleft = np.array([4, 6, 9, 3])\nright = np.array([2, 6, 5, 7])\ntogether = (left + right) / 2\nagainst = (left - right) / 2\nleft_again = together + against\n",
        tests: [
          { name: "together and against are right", code: "import numpy as np\nassert np.allclose(together, (left + right) / 2) and np.allclose(against, (left - right) / 2)", ask: "Do both have brackets before the division?" },
          { name: "Nothing got lost", code: "import numpy as np\nassert np.allclose(left_again, left)", ask: "What do you get when you add the two new signals?" },
        ],
        hints: hints("What happens to right, when you add together and against?", "Half a sum plus half a difference leaves the left one.", "With 10 and 4: together is 7, against is 3, and 7 + 3 = 10.", "together = (left + right) / 2, against = (left - right) / 2, left_again = together + against"),
      },
    ],
    clue: ["f-basis", "The same state can have different numbers, if you choose other directions. The choice changes the description, not the state."],
  }),
  lesson({
    id: "prep-f4", title: "The weighted vote", minutes: 25, nmaSource: ["W0D3_T1"],
    question: "What makes a neuron say yes?",
    scene: "A neuron listens to two others. It trusts A a lot, and B a little. You try inputs of all kinds and find something odd. A strong input leaves the neuron cold, while a weaker one excites it. \"Then it must be broken,\" says your assistant. \"More input means more response.\"",
    predict: {
      prompt: "A neuron multiplies each input by a weight and adds the results. Which input of a fixed strength excites it most?",
      options: [
        no("Any input. Only the strength counts.", "strength-is-all", "What if all of it arrives through a link with a weight of zero?"),
        yes("One that points in the same direction as its weights.", "And which input would it not notice at all?"),
        no("One that is shared equally between A and B.", "equal-is-best", "Is it wise to spend half on an input that hardly counts?"),
      ],
      hints: hints("Where would you spend your effort, if A counts for a lot and B for a little?", "The weights are a pair of numbers too. So they can be drawn as an arrow.", "A jury in which one vote counts double: whom do you try to convince?", "This is a guess, so any answer lets you continue. In the lab, you will turn the input arrow."),
    },
    lab: {
      lab: "weighted-vote", goal: ["solved", 3],
      task: "One arrow shows the neuron's weights, and the other shows its input. The response is the weighted vote. Turn the input, and meet the three requests.",
      hints: hints("What angle lies between the two arrows when the response is highest?", "Same direction: most. Right angle: nothing. Opposite: least.", "Pushing a cart: a push along its path counts fully, and a push from the side counts for nothing.", "First: 30 degrees. Second: 120 or 300. Third: 90 degrees with strength 6."),
    },
    confront: { finding: "The response was highest when the input pointed along the weights, and 0 at a right angle, however strong the input was.", ask: "Was the odd neuron broken?" },
    explain: {
      ask: "What does a neuron's response tell you about its input, and what doesn't it tell you?",
      keyIdeas: ["It measures agreement between input and weights", "It mixes strength and direction", "At a right angle, even a strong input goes unnoticed", "Below 0 means that the input points against the weights"],
      sample: "A high response means that the input is strong, or fits the weights well, or both. From the response alone, I can't tell which. A response of zero may mean no input, or input at a right angle.",
    },
    name: {
      term: "Dot product",
      meaning: "Multiply two lists place by place, and add it all up. It is large when two vectors are long and agree. It is 0 when they are [[orthogonal]], at a right angle. Like a vote with unequal weights. But in most votes nobody can vote below zero, and here an input can count against.",
      equation: {
        spoken: "Each weight times its input, all added up.",
        numbers: "(2, 1) · (3, −1) = 6 − 1 = 5",
        parts: [{ show: "r", means: "The response of the neuron." }, "=", { show: "w₁", means: "The weight for input A." }, { show: "x₁", means: "Input A.", lab: "Direction" }, "+", { show: "w₂", means: "The weight for input B." }, { show: "x₂", means: "Input B.", lab: "Strength" }],
        code: "r = np.dot(w, x)",
      },
    },
    transfer: {
      prompt: "A neuron has the weights (1, −1). What does it respond to?",
      options: [
        no("Any strong light on both inputs.", "strength-is-all", "What is 5 × 1 plus 5 × −1?"),
        yes("A difference: more on the first input than on the second.", "Which input would make it respond below zero?"),
        no("Nothing, because its weights add up to 0.", "weights-cancel", "What is the response to (5, 0)?"),
      ],
      hints: hints("Try some inputs. What is the response to (5, 5)? And to (5, 0)?", "Both equal gives 0. Only a difference counts.", "A scale with two pans shows only which side is heavier.", "(5, 5) gives 0 and (5, 0) gives 5. So it responds to a difference. Cells in the eye do something like this to find edges."),
    },
    code: [
      {
        level: "arrange",
        task: "Put the lines in order. They work out the response step by step with a loop, and then check it against np.dot.",
        packages: ["numpy"], starter: "",
        solution: "import numpy as np\nw = np.array([2, 1, -1])\nx = np.array([3, 4, 5])\nr = 0\nfor i in range(3):\n    r = r + w[i] * x[i]\nprint(r, np.dot(w, x))\n",
        tests: [{ name: "r is 5, the same as np.dot", code: "assert r == 5 and np.dot(w, x) == 5", ask: "Where must r start, and what repeats?" }],
        hints: hints("What must exist before the loop can use it?", "NumPy, w, x, r = 0, the loop, and the print last.", "To add up a list: total = 0, then for v in list: total = total + v.", "import, w, x, r = 0, for i in range(3):, r = r + w[i] * x[i], print."),
      },
      {
        level: "write",
        task: "Write a function best_input(w, strength). It returns the input vector of that length which excites a neuron with weights w the most.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef best_input(w, strength):\n    return strength * w / np.linalg.norm(w)\n",
        tests: [
          { name: "It has the right length", code: "import numpy as np\nassert abs(np.linalg.norm(best_input(np.array([3, 4]), 2)) - 2) < 1e-9", ask: "Did you first make the weights length 1?" },
          { name: "It points along the weights", code: "import numpy as np\nassert np.allclose(best_input(np.array([3, 4]), 10), [6, 8])", ask: "Which direction gave the highest response in the lab?" },
        ],
        hints: hints("Which way should the input point?", "Make w length 1, then stretch it to the strength you want.", "An arrow of length 7 along v: 7 * v / np.linalg.norm(v).", "return strength * w / np.linalg.norm(w)"),
      },
    ],
    clue: ["f-dot", "A dot product measures agreement between input and weights. At a right angle it is 0, however strong the input."],
  }),
  lesson({
    id: "prep-f5", title: "Tables that move space", minutes: 25, nmaSource: ["W0D3_T2"],
    question: "What does a table of weights do to all its inputs at once?",
    scene: "One listening neuron needs a list of weights. Two listening neurons need two lists, stacked into a table. Your assistant looks at the four numbers and shrugs. \"It is a table,\" they say. \"You look things up in it.\" But every input that goes through it comes out somewhere else.",
    predict: {
      prompt: "You send every point of a picture through the same table of weights. What happens to the picture?",
      options: [
        no("It is scattered at random.", "tables-scramble", "If two points go through the same rule, can they end up in unrelated places?"),
        yes("It is stretched, turned, flipped or slanted as a whole.", "What would a table have to look like, to change nothing?"),
        no("Nothing. A table only stores numbers.", "table-is-storage", "What do the weights do to an input of (1, 0)?"),
      ],
      hints: hints("Do straight lines stay straight under one steady rule?", "Every point is a mix of (1, 0) and (0, 1). Follow those two.", "Print on a rubber sheet, and pull the sheet: the whole print changes together.", "This is a guess, so any answer lets you continue. In the lab, you will move a letter."),
    },
    lab: {
      lab: "move-space", goal: ["solved", 3],
      task: "The dashed letter goes in, and the solid one comes out. The two arrows show where (1, 0) and (0, 1) land. Set the four numbers of the table.",
      hints: hints("Where should each of the two arrows end?", "The left column is where (1, 0) lands. The right column is where (0, 1) lands.", "To stretch only upwards by 3: top left 1, bottom right 3, the rest 0.", "First: 2, 0, 0, 2. Second: −1, 0, 0, 1. Third: 0, −1, 1, 0."),
    },
    confront: { finding: "Four numbers were enough to double the letter, to mirror it and to turn it. Each column said where one of the two arrows lands.", ask: "What would you now say to \"you look things up in it\"?" },
    explain: {
      ask: "How can you read the columns of a table as a picture?",
      keyIdeas: ["The left column is where (1, 0) goes", "The right column is where (0, 1) goes", "Every other point is a mix of the two", "Each row is the weights of one listening neuron"],
      sample: "I look at the left column and draw it as an arrow: that is where right ends up. The right column is where up ends up. The rest of the picture follows, because every point is a mix of those two.",
    },
    name: {
      term: "Matrix",
      meaning: "A table of numbers that turns one vector into another. Each row is a dot product with the input. It moves the whole space at once: a [[linear transformation]]. It is like a photo printed on rubber. But rubber can be pulled into any shape, and a matrix always keeps lines straight and the middle in place.",
      equation: {
        spoken: "Each row of the table takes its dot product with the input.",
        numbers: "Rows (2, 0) and (1, 3), input (4, 1): 2×4 + 0×1 = 8, and 1×4 + 3×1 = 7",
        parts: [{ show: "y", means: "The output vector: one number per row." }, "=", { show: "W", means: "The matrix of weights.", lab: "Top left" }, { show: "x", means: "The input vector." }],
        code: "y = W @ x",
      },
    },
    transfer: {
      prompt: "Three neurons in the eye send signals to two neurons deeper in the brain. What shape is the matrix of weights?",
      options: [
        no("3 rows and 2 columns", "rows-are-inputs", "How many outputs do you get, if each row makes one?"),
        yes("2 rows and 3 columns", "What does one row hold?"),
        no("6 rows and 1 column", "table-is-storage", "How could one row then take a dot product with three inputs?"),
      ],
      hints: hints("What does one row do?", "One row for each listener. One column for each sender.", "Two cooks each score four dishes: 2 rows of 4 numbers.", "Two listeners make 2 rows. Each has three weights, so 3 columns."),
    },
    code: [
      {
        level: "fill",
        task: "In Python, @ sends a vector through a matrix. Fill in the second row, so that the second output is the sum of both inputs.",
        packages: ["numpy"],
        starter: "import numpy as np\nW = np.array([[2, 0],\n              [___, ___]])\nx = np.array([4, 1])\ny = W @ x\nprint(y)\n",
        solution: "import numpy as np\nW = np.array([[2, 0],\n              [1, 1]])\nx = np.array([4, 1])\ny = W @ x\nprint(y)\n",
        notes: { "W = np.array([[2, 0],": "The first row: twice the first input, and nothing of the second.", "y = W @ x": "Each row takes its dot product with x." },
        tests: [{ name: "y is (8, 5)", code: "assert list(y) == [8, 5]", ask: "Which two weights give \"one of each\"?" }],
        hints: hints("What are the weights of a plain sum?", "1 times the first plus 1 times the second.", "The first minus the second: [1, -1].", "Both gaps are 1."),
      },
      {
        level: "write",
        task: "Write a function respond(W, x) that does what @ does, for a table with any number of rows. Use np.dot for each row, collect the results in a list, and return them as an array. Don't use @.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef respond(W, x):\n    out = []\n    for row in W:\n        out.append(np.dot(row, x))\n    return np.array(out)\n",
        tests: [
          { name: "Two rows and three inputs", code: "import numpy as np\nW = np.array([[1, 0, 2], [0, -1, 1]])\nx = np.array([3, 4, 5])\nassert list(respond(W, x)) == [13, 1]", ask: "Does the loop go through the rows of W?" },
          { name: "Four rows give four outputs", code: "import numpy as np\nW = np.arange(8).reshape(4, 2)\nassert np.allclose(respond(W, np.array([1, 2])), [2, 8, 14, 20])", ask: "Does your function return one number per row?" },
          { name: "It doesn't use @", code: 'assert "@" not in source and "matmul" not in source', ask: "Can you build each output from np.dot?" },
        ],
        hints: hints("What does \"for row in W\" give you?", "One row at a time. Its dot product with x is one output.", "To collect row sums: for row in W: out.append(row.sum()).", "out = [], then for row in W: out.append(np.dot(row, x)), and return np.array(out)."),
      },
    ],
    clue: ["f-matrix", "A matrix moves the whole space at once. Its columns say where the arrows (1, 0) and (0, 1) land."],
  }),
];
