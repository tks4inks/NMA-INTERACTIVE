import { hints, lesson, no, yes } from "../../build";

/** Track G, how a machine learns. */
export const lessons = [
  lesson({
    id: "prep-g1", title: "A guess with knobs", minutes: 20,
    question: "How can a machine learn from being wrong?",
    scene: "A cell reacts to a light and to a touch on the paw. In four trials, it gave 2 extra spikes, 1 fewer, 1 extra and 3 extra. You want a machine that guesses those numbers. \"Easy,\" says your assistant. \"Write down the four answers, and let it read them out. Then it's never wrong.\"",
    predict: {
      prompt: "The team tries a fifth, new mix of light and touch. How well would the machine that reads out four answers do?",
      options: [
        no("Very well. It was right four times out of four.", "stored-is-learned", "Which of its four answers would it read out for a mix it has never seen?"),
        yes("It has no answer. It never learned how light and touch work.", "What would it need to know instead?"),
        no("No machine can guess for a mix it has not seen.", "new-means-unknowable", "If one lamp adds 2 spikes, what do you expect from two lamps?"),
      ],
      hints: hints("What does the machine do with a question that isn't on its list?", "Think about what stays the same from trial to trial: the pull of the light, and the pull of the touch.", "Someone who memorised 3 × 4 = 12 can't use that for 3 × 5. Someone who knows how to multiply can.", "This is a guess, so any answer lets you continue. In the lab, you will build a machine with two knobs."),
    },
    lab: {
      lab: "two-weights", goal: ["solved", 3],
      task: "Each large dot is what the cell did. Each small dot is your guess: light times its weight, plus touch times its weight. The words below say how much light and touch there was. Turn the two knobs.",
      hints: hints("Which trial tells you about one knob alone?", "Trial one has light only. Trial two has touch only.", "If 1 unit of sugar adds 5 points and 1 unit of salt takes 2 away, the weights are 5 and −2.", "First: light 2. Second: touch −1. Third: light 2.6 and touch −2."),
    },
    confront: { finding: "Two weights, 2 and −1, explained all four trials. For 3 units of light and 1 of touch, they already have an answer: 5. On the noisy day, no weights reached an error of 0.", ask: "What did the weights learn that a list of answers doesn't hold?" },
    explain: {
      ask: "Say how the machine makes a guess, and how it finds out that the guess is off. What changes when it learns?",
      keyIdeas: ["Inputs times weights, added up, give the guess", "The error compares the guess with what happened", "Learning changes the weights", "The inputs and the true answers stay as they are"],
      sample: "It multiplies each input by its weight and adds them up. That is its guess. Then it compares the guess with the truth. The gap is the error. Learning means turning the weights until the error is small.",
    },
    name: {
      term: "Weight",
      meaning: "A number that says how much one input counts. The guess is called a [[prediction]], and the usual score is the [[mean squared error]]: square every miss, then take the average. Weights are like knobs on a sound desk. But a desk needs a listener. Here, the error does the listening.",
      equation: {
        spoken: "The prediction is the first input times its weight, plus the second input times its weight.",
        numbers: "2 × 2 + 1 × −1 = 3 extra spikes",
        parts: [{ show: "w", low: "1", means: "The weight for the light.", lab: "Weight for the light" }, { show: "x", low: "1", means: "How much light there was." }, "+", { show: "w", low: "2", means: "The weight for the touch.", lab: "Weight for the touch" }, { show: "x", low: "2", means: "How much touch there was." }],
        code: "prediction = w[0] * x[0] + w[1] * x[1]",
      },
    },
    machine: {
      lead: "This is the whole machine. You will meet the same six boxes again in every machine learning case. Only a part of them will change.",
      parts: { inputs: "Light and touch", weights: "2 and −1", total: "Weighted sum", rule: "Nothing. The total is the answer", prediction: "Extra spikes", error: "Average squared miss" },
      changed: ["inputs", "weights", "total", "prediction", "error"],
      words: [
        { word: "Input", life: "What you know before you decide, such as the clouds in the morning.", here: "How much light and how much touch the cell got.", without: "The machine would say the same thing every time." },
        { word: "Weight", life: "How much you trust one friend's film tips over another's.", here: "2 for the light and −1 for the touch.", without: "Every input would count the same, whether it matters or not." },
        { word: "Prediction", life: "\"I think it will rain.\"", here: "The number of extra spikes the machine expects.", without: "There would be nothing to compare with the truth." },
        { word: "Mean squared error", life: "How far your darts land from the middle, on average, with bad throws counting more.", here: "The average of the four squared misses.", without: "The machine could not tell a better setting from a worse one." },
      ],
    },
    transfer: {
      prompt: "A machine predicts how sleepy a mouse is from hours awake (weight 3) and minutes of running (weight −2). It learns from new data, and its error falls. What has changed inside it?",
      options: [
        no("The hours and minutes it was given.", "inputs-are-tuned", "Can a machine change how long the mouse was awake?"),
        yes("The two weights.", "What told them which way to change?"),
        no("It now holds a list of all the answers.", "stored-is-learned", "How many numbers does this machine hold in all?"),
      ],
      hints: hints("Which numbers belong to the machine, and which belong to the world?", "The data comes from outside. The knobs are inside.", "On a sound desk, the music comes in as it is. You turn the knobs.", "Learning changes the weights, and nothing else."),
    },
    code: [
      {
        level: "fill",
        task: "Predict all four trials at once, with a matrix of inputs and a vector of weights. Then work out the mean squared error. Fill in the second part.",
        packages: ["numpy"],
        starter: "import numpy as np\n\nX = np.array([[1, 0], [0, 1], [1, 1], [2, 1]])\ny = np.array([2, -1, 1, 3])\nw = np.array([1.5, -1])\n\nprediction = X @ w\nerror = np.mean((prediction - ___) ** 2)\nprint(prediction, error)\n",
        solution: "import numpy as np\n\nX = np.array([[1, 0], [0, 1], [1, 1], [2, 1]])\ny = np.array([2, -1, 1, 3])\nw = np.array([1.5, -1])\n\nprediction = X @ w\nerror = np.mean((prediction - y) ** 2)\nprint(prediction, error)\n",
        notes: { "X = np.array([[1, 0], [0, 1], [1, 1], [2, 1]])": "One row for each trial: light, then touch.", "prediction = X @ w": "The dot product of every row with the weights, from Track F." },
        tests: [{ name: "The error is the mean of the squared misses", code: "assert abs(error - 0.375) < 1e-9", ask: "A miss is the guess minus what?" }],
        hints: hints("What do you compare a prediction with?", "The true answers are stored under a short name, two lines above the weights.", "For guesses g and truths t: np.mean((g - t) ** 2).", "The gap is y."),
      },
      {
        level: "write",
        task: "Write a function called mse that takes X, y and w. It returns the mean squared error of the predictions X @ w.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef mse(X, y, w):\n    return np.mean((X @ w - y) ** 2)\n",
        tests: [
          { name: "Perfect weights give an error of 0", code: "import numpy as np\nX = np.array([[1, 0], [0, 1], [1, 1]])\nassert mse(X, np.array([2, -1, 1]), np.array([2, -1])) == 0", ask: "Do you subtract the true answers from the predictions?" },
          { name: "Misses of 1 and 3 give an error of 5", code: "import numpy as np\nassert abs(mse(np.array([[1], [1]]), np.array([1, 3]), np.array([0])) - 5) < 1e-9", ask: "Do you square each miss before you take the mean?" },
        ],
        hints: hints("What are the three steps, from weights to error?", "Predict, subtract, square and average.", "For a one-number machine: return np.mean((w * x - y) ** 2).", "def mse(X, y, w): and then return np.mean((X @ w - y) ** 2)"),
      },
    ],
    clue: ["g-knobs", "A learning machine is a guess with knobs. The error says how far off it is, and learning turns the knobs."],
  }),
  lesson({
    id: "prep-g2", title: "Downhill in fog", minutes: 25,
    question: "How do you find the lowest point when you can only see where you stand?",
    scene: "Turning two knobs by hand was fine. Some machines have millions. You can't try every setting, and you can't see the whole valley of errors. You only know how steep it is where you are. \"Then take giant steps,\" says your assistant. \"Bigger steps, faster learning!\"",
    predict: {
      prompt: "You walk downhill in steps that depend on the slope. What happens as you make the step size larger and larger?",
      options: [
        no("You always reach the bottom sooner.", "bigger-steps-better", "What if one step carries you right across the valley?"),
        yes("It gets faster at first. Then the steps jump over the bottom.", "Where would you land after jumping over?"),
        no("Nothing. The bottom stays where it is.", "path-does-not-matter", "The bottom stays. But will you get there?"),
      ],
      hints: hints("Picture a narrow valley and someone with very long legs. Where do they land?", "The size of a step matters as much as its direction.", "If you turn a shower tap too far each time, the water goes from icy to boiling and back.", "This is a guess, so any answer lets you continue. In the lab, you will walk down one valley with different step sizes."),
    },
    lab: {
      lab: "fog-descent", goal: ["solved", 3],
      task: "The machine has one weight, and the best value is 3. It starts at 0. Each step moves the weight against the slope, by the step size times the slope. Choose the step size and the number of steps.",
      hints: hints("Where is the slope steep, and where is it flat?", "With a small step size you need many steps. With a large one you overshoot.", "A golf ball near the hole needs a tap, not a full swing.", "First: 20 steps at 0.1. Second: step size 0.5. Third: step size 1.1."),
    },
    confront: { finding: "At 0.1, it took 16 steps or more. At 0.5, one step was enough. At 1.1, every step landed further away, and the error exploded.", ask: "What was wrong with \"bigger steps, faster learning\"?" },
    explain: {
      ask: "How does the machine know which way to go, and how far? Why do the steps get shorter by themselves?",
      keyIdeas: ["The slope says which way is up, so go the other way", "A step is the step size times the slope", "Near the bottom the slope is small, so the steps are small", "Too large a step size jumps over the bottom"],
      sample: "It feels the slope of the error where it stands and goes the opposite way. The step is the slope times a step size. Close to the bottom the slope is nearly flat, so the steps shrink. If the step size is too big, it leaps over the valley.",
    },
    name: {
      term: "Gradient descent",
      meaning: "Walking downhill on the error, one step at a time. The [[gradient]] is the list of slopes, one for each weight. The step size is called the [[learning rate]]. It is like walking downhill in fog, feeling the ground. But a walker could end in a small dip. This simple error has only one valley.",
      equation: {
        spoken: "The new weight is the old weight, minus the learning rate times the slope of the error.",
        numbers: "0 − 0.1 × (−6) = 0.6",
        parts: [{ show: "w", means: "The weight now. Each step replaces it by a new one." }, "−", { show: "η", means: "The Greek letter eta: the learning rate.", lab: "Step size" }, "×", { show: "dE/dw", means: "The slope of the error at this weight." }],
        code: "w = w - rate * slope",
      },
    },
    machine: {
      lead: "The machine is the same as before. What is new is the way back: the error now tells each weight how to change.",
      parts: { inputs: "Light and touch", weights: "Changed a little at each step", total: "Weighted sum", rule: "Nothing. The total is the answer", prediction: "Extra spikes", error: "Its slope steers the weights" },
      changed: ["weights", "error"],
      words: [
        { word: "Gradient", life: "How the ground tilts under your feet, in every direction.", here: "One slope for each weight: how the error changes if you nudge it.", without: "You would have to try settings at random." },
        { word: "Learning rate", life: "How far you turn the shower tap when the water is too cold.", here: "The step size: 0.1, 0.5 or 1.1.", without: "You would know which way to go, and not how far." },
      ],
    },
    transfer: {
      prompt: "A machine is learning. Its error goes 4, 9, 20, 45. What would you try first?",
      options: [
        no("Let it run for longer.", "more-steps-fix-it", "Which way has the error been going?"),
        yes("A smaller learning rate.", "What would the error do if you made it far too small?"),
        no("A larger learning rate, to get past this.", "bigger-steps-better", "What did step size 1.1 do in the lab?"),
      ],
      hints: hints("Is the machine getting closer to the bottom?", "A growing error means that each step lands higher up the other side.", "At 1.1 in the lab, the error went from 9 to 13 to 19.", "The steps are too big. Make the learning rate smaller."),
    },
    code: [
      {
        level: "arrange",
        task: "Put these lines in order, so that a weight walks down to the best value, 3. The slope of the error is 2 × (w − 3).",
        starter: "",
        solution: "w = 0\nrate = 0.1\nfor step in range(50):\n    slope = 2 * (w - 3)\n    w = w - rate * slope\nprint(round(w, 3))\n",
        tests: [{ name: "The weight ends at 3", code: "assert abs(w - 3) < 0.001", ask: "Do you measure the slope before every step?" }],
        hints: hints("What has to exist before the loop starts?", "Set w and rate first. Inside the loop: measure, then step.", "Walking: look at the ground, take a step, look again.", "w = 0, rate = 0.1, the for line, then slope, then w = w - rate * slope, and print last."),
      },
      {
        level: "write",
        task: "Now both weights at once. The gradient is 2 * X.T @ (X @ w - y) / len(y). Write a function learn(X, y, rate, steps). It starts from w = np.zeros(X.shape[1]), takes that many steps, and returns w.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef learn(X, y, rate, steps):\n    w = np.zeros(X.shape[1])\n    for step in range(steps):\n        gradient = 2 * X.T @ (X @ w - y) / len(y)\n        w = w - rate * gradient\n    return w\n",
        tests: [
          { name: "It finds the weights 2 and -1 from lesson G1", code: "import numpy as np\nX = np.array([[1, 0], [0, 1], [1, 1], [2, 1]])\nassert np.allclose(learn(X, np.array([2, -1, 1, 3]), 0.1, 2000), [2, -1], atol=0.01)", ask: "Do you go against the gradient, with a minus sign?" },
          { name: "One step from zero is right", code: "import numpy as np\nassert np.allclose(learn(np.array([[1.0], [1.0]]), np.array([1.0, 3.0]), 0.1, 1), [0.4])", ask: "Do you take exactly as many steps as asked, and return w after the loop?" },
        ],
        hints: hints("What happens once, and what repeats?", "The zeros come once. The gradient and the step repeat.", "For one weight: for step in range(steps): w = w - rate * slope(w).", "Start with w = np.zeros(X.shape[1]). In the loop, work out gradient, then w = w - rate * gradient. After the loop, return w."),
      },
    ],
    clue: ["g-descent", "The slope of the error says which way to turn each weight. Steps that are too big jump over the best answer."],
  }),
  lesson({
    id: "prep-g3", title: "The practice exam problem", minutes: 25,
    question: "How do you know that a machine has learned, and not memorised?",
    scene: "Your assistant has fitted a curve to ten measurements of a cell: how fast it fires at ten levels of brightness. The curve goes through every point. \"Error zero!\" they say. \"This is the best model in the whole lab.\" The line between the points swings wildly up and down.",
    predict: {
      prompt: "The curve is exactly right on ten points. How will it do on new measurements of the same cell?",
      options: [
        no("As well as before. The error is 0.", "zero-error-is-best", "Were the ten measurements themselves perfect?"),
        yes("Worse than a smoother curve would.", "What did the curve learn besides the cell?"),
        no("We can't know until the end of time.", "new-means-unknowable", "Could you keep a few measurements aside, and look?"),
      ],
      hints: hints("Would the same cell give exactly the same counts tomorrow?", "Each count holds two things: what the cell does, and that day's noise.", "A pupil who learns last year's answers by heart gets full marks on last year's exam.", "This is a guess, so any answer lets you continue. In the lab, you will test the curve on points it never saw."),
    },
    lab: {
      lab: "practice-exam", goal: ["solved", 3],
      task: "The curve is fitted to the practice points only. Flexibility says how often it may bend. Twelve more points are kept hidden. The curve never learns from them, but you may look.",
      hints: hints("What happens to each error as you add flexibility?", "One error keeps falling. The other falls first, and then climbs.", "A tailor who follows every wrinkle makes a suit that fits only on that day.", "First: flexibility 9. Second: show the hidden points, flexibility 3. Third: flexibility 9 with 40 points."),
    },
    confront: { finding: "At flexibility 9, the practice error was 0 and the hidden error 118.6. At flexibility 3, they were 7 and 20.9. The model with the worse practice score knew the cell better.", ask: "What had the wild curve learned?" },
    explain: {
      ask: "Why do we keep some data hidden? What are the two ways you found to stop memorising?",
      keyIdeas: ["Hidden data shows how it does on something new", "A practice score can come from memorising the noise", "Use a less flexible model", "Or collect more data"],
      sample: "If I test the machine on what it practised, I can't tell learning from memorising. So I keep some data back. A simpler curve can't follow every bit of noise. And with many more points, it has too much to memorise.",
    },
    name: {
      term: "Overfitting",
      meaning: "Fitting the noise as well as the pattern. We learn from a [[training set]] and check on a [[test set]] that was kept apart. It is like a practice exam and the real one. But an exam is fair only if nobody saw it. If you keep changing your model until the test score looks good, the test set has become practice too.",
    },
    machine: {
      lead: "Same machine, with one new rule: there are now two errors. Only one of them may steer the weights.",
      parts: { inputs: "Brightness, bent in several ways", weights: "One for each bend", total: "Weighted sum", rule: "Nothing. The total is the answer", prediction: "Spikes a second", error: "One for training, one for testing" },
      changed: ["error"],
      words: [
        { word: "Training set", life: "The practice papers you learn from.", here: "The 10 or 40 points the curve was fitted to.", without: "There would be nothing to learn from." },
        { word: "Test set", life: "The real exam, with questions nobody has seen.", here: "The 12 hidden points.", without: "Memorising would look like learning." },
        { word: "Overfitting", life: "Learning the answers to one paper by heart.", here: "The curve at flexibility 9 with 10 points.", without: "If you don't know this word, you may trust a perfect score." },
      ],
    },
    transfer: {
      prompt: "A machine tells two kinds of cell apart. It is right for 100% of the training cells and 55% of the test cells. A coin would get 50%. What do you report?",
      options: [
        no("100%, because that is what it can do.", "zero-error-is-best", "Where did those cells come from?"),
        no("77.5%, the average of the two.", "average-both-scores", "Does a memorised mark say anything about new cells?"),
        yes("55%, hardly better than a coin. It has memorised.", "What would you try next?"),
      ],
      hints: hints("Which score tells you about new cells?", "Only the test cells were new to the machine.", "Full marks on the practice paper and a fail on the exam: the exam is the one that counts.", "Report the test score, 55%. The gap to 100% shows overfitting."),
    },
    code: [
      {
        level: "fill",
        task: "Split 20 trials into a training set and a test set. Shuffle first, so that the split is fair. Fill in the test part: everything from place 15 on.",
        packages: ["numpy"],
        starter: "import numpy as np\n\nrng = np.random.default_rng(1)\norder = rng.permutation(20)\ntrain = order[:15]\ntest = order[___]\nprint(len(train), len(test))\n",
        solution: "import numpy as np\n\nrng = np.random.default_rng(1)\norder = rng.permutation(20)\ntrain = order[:15]\ntest = order[15:]\nprint(len(train), len(test))\n",
        notes: { "order = rng.permutation(20)": "The numbers 0 to 19 in a random order.", "train = order[:15]": "The first 15 of them." },
        tests: [{ name: "Every trial is in one set, and none is in both", code: "assert len(test) == 5 and not set(train) & set(test)", ask: "Which slice starts at 15 and runs to the end?" }],
        hints: hints("Which slice says \"up to 15\"? How do you say \"from 15\"?", "The colon goes on the other side of the number.", "a[:3] is the first three, and a[3:] is the rest.", "The gap is 15:"),
      },
      {
        level: "write",
        task: "x and y are ready, and split into two. Fit a curve to the training part with np.polyfit(x_train, y_train, 9). Get its values with np.polyval(fit, x_test). Store the two mean squared errors in train_error and test_error.",
        packages: ["numpy"],
        starter: "import numpy as np\n\nrng = np.random.default_rng(3)\nx = np.linspace(-1, 1, 21)\ny = np.sin(3 * x) + rng.normal(0, 0.3, 21)\nx_train, y_train = x[::2], y[::2]\nx_test, y_test = x[1::2], y[1::2]\n",
        solution: "import numpy as np\n\nrng = np.random.default_rng(3)\nx = np.linspace(-1, 1, 21)\ny = np.sin(3 * x) + rng.normal(0, 0.3, 21)\nx_train, y_train = x[::2], y[::2]\nx_test, y_test = x[1::2], y[1::2]\n\nfit = np.polyfit(x_train, y_train, 9)\ntrain_error = np.mean((np.polyval(fit, x_train) - y_train) ** 2)\ntest_error = np.mean((np.polyval(fit, x_test) - y_test) ** 2)\nprint(train_error, test_error)\n",
        tests: [
          { name: "train_error is right", code: "import numpy as np\nassert abs(train_error - np.mean((np.polyval(np.polyfit(x_train, y_train, 9), x_train) - y_train) ** 2)) < 1e-6", ask: "Did you compare the curve at x_train with y_train?" },
          { name: "test_error is right, and larger", code: "import numpy as np\nassert abs(test_error - np.mean((np.polyval(np.polyfit(x_train, y_train, 9), x_test) - y_test) ** 2)) < 1e-6 and test_error > train_error", ask: "Did you fit to the training part only, and test on the rest?" },
        ],
        hints: hints("How many times do you fit, and how many times do you score?", "Fit once, on the training part. Score twice, with the same fit.", "For one set: np.mean((np.polyval(fit, x) - y) ** 2).", "fit = np.polyfit(x_train, y_train, 9). Then use np.polyval(fit, x_train) against y_train, and np.polyval(fit, x_test) against y_test."),
      },
    ],
    clue: ["g-test", "Judge a machine on data it has never seen. A perfect practice score can be memorised noise."],
  }),
  lesson({
    id: "prep-g4", title: "Two kinds of answer", minutes: 20,
    question: "How can a sum of numbers become a choice?",
    scene: "So far, the machine predicted a number. But the mouse gives another kind of answer: left or right. Your assistant feeds in the two pictures, and the total comes out as 3.7. \"Three point seven,\" they read. \"So the mouse went... three point seven times to the right?\"",
    predict: {
      prompt: "The machine adds up its evidence and gets 3.7 in favour of right. What should it say?",
      options: [
        no("\"3.7 rights.\"", "total-is-answer", "Can a mouse choose right more than once in one trial?"),
        no("\"370% right.\"", "total-is-answer", "What is the largest chance there can be?"),
        yes("\"Very probably right.\"", "And what should it say if the total is 0?"),
      ],
      hints: hints("What are the smallest and largest chances there can be?", "The total can be any number. A chance has to stay between 0 and 1.", "A judge hears strong evidence and says \"almost certainly\", never \"3.7\".", "This is a guess, so any answer lets you continue. In the lab, you will bend the total into a chance."),
    },
    lab: {
      lab: "total-to-chance", goal: ["solved", 3],
      task: "The dots are choices: right at the top, left at the bottom. The total is the difference between the pictures times the weight, plus a fixed push called the bias. The curve turns that total into a chance of right.",
      hints: hints("What does the curve do when the total is 0?", "The bias moves the curve sideways. The weight makes it steeper.", "Total 0 gives 50%, total 2 gives 88%, and total −2 gives 12%.", "First: bias 0. Second: weight 2. Third: bias −1."),
    },
    confront: { finding: "A total of 0 gave 50%, and a total of 4 gave 98%. However large the total, the chance never passed 100%.", ask: "How does your own first answer compare with that?" },
    explain: {
      ask: "What is the difference between predicting a number and choosing a category? What does the S-shaped curve do?",
      keyIdeas: ["Some answers are amounts, others are one of a few kinds", "The curve squashes any total into 0 to 1", "Total 0 is an even chance", "Above one half, say right. Below, say left"],
      sample: "Spikes per second are an amount. Left or right is a kind. For a kind, the machine first adds up the evidence, then squashes the total into a chance between 0 and 1. If the chance is over a half, it says right.",
    },
    name: {
      term: "Classification",
      meaning: "Predicting which kind something is. Predicting an amount is called [[regression]]. The S-shaped curve is the [[sigmoid]]. It works like a dimmer that goes from off to fully on, and no further. But a dimmer sets real light, and this only sets how sure the machine is.",
      equation: {
        spoken: "The chance is 1, divided by 1 plus e to the power of minus the total.",
        numbers: "Total 2: 1 ÷ (1 + 0.135) = 0.88",
        parts: ["1 ÷ (1 +", { show: "e", means: "The special number from Track B, about 2.718." }, { show: "−(w × x + b)", raised: true, means: "Minus the total: weight times input, plus bias.", lab: "Bias" }, ")"],
        code: "p = 1 / (1 + np.exp(-(w * x + b)))",
      },
    },
    machine: {
      lead: "One box is new. Between the total and the prediction there is now an output rule, which bends the total into a chance.",
      parts: { inputs: "How much stronger the right picture is", weights: "One weight, and a bias", total: "Any number", rule: "Squash into 0 to 1", prediction: "The chance of right", error: "High when it was sure and mistaken" },
      changed: ["rule", "prediction", "error"],
      words: [
        { word: "Bias", life: "A door that swings open a little by itself.", here: "The push towards one side when both pictures are equal.", without: "The machine could never learn that a mouse prefers one side." },
        { word: "Sigmoid", life: "A dimmer: off, on, and everything between, but never more than on.", here: "The curve that turns the total into a chance of right.", without: "The machine might claim a chance of 370%." },
        { word: "Classification", life: "Sorting post into two trays.", here: "Left or right.", without: "You might ask for an amount where there are only two answers." },
      ],
    },
    transfer: {
      prompt: "Which of these three needs classification?",
      options: [
        no("How many spikes will this cell fire in the next second?", "number-or-kind", "Is the answer an amount, or one of a few kinds?"),
        yes("Is the mouse asleep or awake, given its brain waves?", "What would a chance of 0.5 mean here?"),
        no("How many milliseconds will the mouse take to decide?", "number-or-kind", "Is the answer an amount, or one of a few kinds?"),
      ],
      hints: hints("What would the answer to each question look like?", "One of the answers is a word from a short list. The others are amounts.", "\"How hot is it?\" asks for an amount. \"Is it raining?\" asks for a kind.", "Asleep or awake is one of two kinds, so that is classification."),
    },
    code: [
      {
        level: "write",
        task: "Write the function sigmoid(z). It turns a total z into a chance: 1 divided by 1 plus np.exp(-z). It should work on a whole array.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))\n",
        tests: [
          { name: "A total of 0 gives one half", code: "assert sigmoid(0) == 0.5", ask: "Is the 1 + inside the bracket under the division?" },
          { name: "Large totals get close to 1, and negative ones to 0", code: "import numpy as np\nassert np.allclose(sigmoid(np.array([-10, 2, 10])), [0, 0.880797, 1], atol=1e-3)", ask: "Is there a minus sign in front of z?" },
        ],
        hints: hints("Which part goes below the line?", "All of 1 + np.exp(-z) is below the line, so it needs brackets.", "For 1 divided by 2 plus x: 1 / (2 + x).", "def sigmoid(z): and then return 1 / (1 + np.exp(-z))"),
      },
      {
        level: "write",
        task: "p holds the machine's chance of right in six trials, and right holds what the mouse did. Store in guess True where the chance is above one half. Then store in accuracy the share of trials where guess equals right.",
        packages: ["numpy"],
        starter: "import numpy as np\n\np = np.array([0.9, 0.2, 0.6, 0.4, 0.7, 0.1])\nright = np.array([True, False, False, False, True, True])\n",
        solution: "import numpy as np\n\np = np.array([0.9, 0.2, 0.6, 0.4, 0.7, 0.1])\nright = np.array([True, False, False, False, True, True])\nguess = p > 0.5\naccuracy = np.mean(guess == right)\nprint(accuracy)\n",
        tests: [
          { name: "guess is right for each trial", code: "import numpy as np\nassert np.array_equal(guess, [True, False, True, False, True, False])", ask: "Which comparison gives True above one half?" },
          { name: "accuracy is the share that agrees", code: "assert abs(accuracy - 4 / 6) < 1e-9", ask: "What does the mean of a list of True and False tell you?" },
        ],
        hints: hints("What does p > 0.5 give for a whole array?", "A mask, one True or False for each trial. Compare it with right.", "np.mean(a == b) is the share of places where a and b agree.", "guess = p > 0.5 and then accuracy = np.mean(guess == right)"),
      },
    ],
    clue: ["g-kinds", "Some answers are amounts, others are kinds. For a kind, squash the weighted total into a chance from 0 to 1."],
  }),
];
