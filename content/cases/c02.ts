import { hints, lesson, no, project, yes } from "../build";

const LINE = "import numpy as np\nx = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9])\ny = np.array([5.5, 9.2, 6.8, 10.7, 10.1, 13.8, 13.7, 21.0, 20.2])\n";

const lessons = [
  lesson({
    id: "c02-1", title: "What makes one line better than another?", minutes: 25, nmaSource: ["W1D2_T1"], needsLessons: ["B4", "G1", "G2"],
    question: "What makes one line better than another?",
    scene: "A neuron near the eye fires more when the light is brighter. You have nine measurements, and you want one line that sums them up. Your assistant holds a ruler against the screen. \"This one looks nice,\" they say. You tilt it a little. \"So does this one.\" You need something better than \"nice\".",
    predict: {
      prompt: "How would you score a line, so that the best line gets the best score?",
      options: [
        no("Add up all the misses, above and below. The best line gets 0.", "misses-cancel", "What happens if you miss by 5 above and by 5 below?"),
        yes("Square every miss, and take the average.", "What does squaring do to a miss below the line?"),
        no("Count how many points the line hits exactly.", "hit-exactly", "How many points can a line hit, if they are noisy?"),
      ],
      hints: hints("Could a bad line get a good score?", "Misses above the line are positive, and misses below it are negative.", "A clock that is 6 hours fast one day and 6 hours slow the next is right on average.", "This is a guess, so any answer lets you continue. In the lab, you will try out two of these scores."),
    },
    lab: {
      lab: "square-misses", goal: ["solved", 3],
      task: "Each point has a square between it and your line. The bigger the miss, the bigger the square. Move the line, and watch both scores.",
      hints: hints("Which score can be fooled?", "The plain average lets misses cancel. The squares can't.", "Misses of 3 and −3 average to 0. Their squares average to 9.", "First: start height 12.5. Second: slope 1.9 and start 3. Third: slope 0.6 and start 7.5."),
    },
    confront: { finding: "A flat, useless line had an average miss of 0. Its squared misses gave it away. The best line had an average squared miss of 3.3, and one ruined point tilted it from 1.9 down to 0.6.", ask: "Which of the three scores would you trust now?" },
    explain: {
      ask: "Why do we square the misses? And what is the price of squaring?",
      keyIdeas: ["Squares can't cancel each other out", "Large misses count far more than small ones", "One bad point can pull the line away", "So look at the data as well as at the score"],
      sample: "If I square the misses, none of them is negative, so they can't hide each other. A line that is far off anywhere gets a bad score. The price is that one wild point shouts louder than all the others. So I always look at the picture too.",
    },
    name: {
      term: "Linear regression",
      meaning: "Finding the line with the smallest [[mean squared error]]. This recipe is called least squares. It is like tuning a guitar until the wobble is gone. But a guitar has a right note. Data only has a best line, which may still be poor.",
      equation: {
        spoken: "The error is the average of: what we measured, minus what the line says, squared.",
        numbers: "Misses 1 and −3: (1 + 9) ÷ 2 = 5",
        parts: [{ show: "MSE", means: "Short for mean squared error." }, "= mean of (", { show: "y", means: "What was measured." }, "− (", { show: "b", means: "Where the line starts.", lab: "Start height" }, "+", { show: "w", means: "The slope: extra spikes for each step of brightness.", lab: "Slope" }, "×", { show: "x", means: "The brightness." }, "))²"],
        code: "mse = np.mean((y - (b + w * x)) ** 2)",
      },
    },
    machine: {
      lead: "It is the machine from Track G, with one input and one weight. What is new is where it comes from: a real question about a cell.",
      parts: { inputs: "Brightness", weights: "The slope, plus a start height", total: "Slope × brightness + start", rule: "Nothing. The total is the answer", prediction: "Spikes", error: "Average squared miss" },
      changed: ["inputs", "weights"],
      words: [{ word: "Regression", life: "Guessing a child's height from their age.", here: "Guessing spikes from brightness.", without: "You would have nine separate numbers, and nothing to say about a tenth." }],
    },
    transfer: {
      prompt: "Line A misses by 2, 2, 2 and 2. Line B misses by 0, 0, 0 and 6. Which one has the lower mean squared error?",
      options: [
        no("Line B, because it hits three points.", "hit-exactly", "What is 6 squared?"),
        yes("Line A.", "When might you prefer line B all the same?"),
        no("They are the same.", "squares-are-sizes", "Did you square the misses, or only add them?"),
      ],
      hints: hints("What are the squares of the misses?", "A: 4, 4, 4, 4. B: 0, 0, 0, 36.", "Misses 1 and 1 give 1. Misses 0 and 2 give 2.", "A has 16 ÷ 4 = 4, and B has 36 ÷ 4 = 9. So A is lower."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "x and y hold the nine measurements. Write mse(w, b), which returns the mean squared error of the line b + w * x. Then try the slopes in slopes with b = 3, and store the best of them in best.",
      starter: `${LINE}slopes = np.arange(0, 3, 0.1)\n`,
      solution: `${LINE}slopes = np.arange(0, 3, 0.1)\n\ndef mse(w, b):\n    return np.mean((y - (b + w * x)) ** 2)\n\nerrors = [mse(w, 3) for w in slopes]\nbest = slopes[np.argmin(errors)]\nprint(best)\n`,
      tests: [
        { name: "mse scores a line", code: "import numpy as np\nassert abs(mse(2, 1) - np.mean((y - (1 + 2 * x)) ** 2)) < 1e-9", ask: "Do you compare y with b + w * x?" },
        { name: "best is the slope with the smallest error", code: "assert abs(best - 1.9) < 1e-6", ask: "np.argmin gives a place in the list. Did you use it to look up the slope?" },
      ],
      hints: hints("How do you find the place of the smallest number?", "np.argmin(errors). It gives the place, not the slope itself.", "For prices and shops: shops[np.argmin(prices)] is the cheapest shop.", "return np.mean((y - (b + w * x)) ** 2). Then errors = [mse(w, 3) for w in slopes], and best = slopes[np.argmin(errors)]."),
    }],
    clue: ["c2-squares", "A fit can be scored by its average squared miss. Plain misses cancel out, and squares don't."],
  }),
  lesson({
    id: "c02-2", title: "Which story makes this data least surprising?", minutes: 25, nmaSource: ["W1D2_T2"], needsLessons: ["D5", "D8"],
    question: "Which story makes this data least surprising?",
    scene: "\"Why squares?\" asks your assistant. \"Why not cubes, or the logarithm of my shoe size?\" It is a fair question. So you turn it round. Don't ask how far the line is from the data. Ask how surprised you would be by this data, if the line were true and the cell were a little noisy.",
    predict: {
      prompt: "You look for the line that makes the data least surprising. Will it be the line with the smallest squares?",
      options: [
        no("No. These are two different questions.", "recipes-disagree", "If a line is far from a point, is that point surprising?"),
        yes("Yes, if the noise follows a bell curve.", "What if the noise had a different shape?"),
        no("It depends on who is looking.", "likelihood-is-opinion", "Could two people calculate the same number?"),
      ],
      hints: hints("When would a point surprise you?", "Under a bell curve, a miss gets less likely the larger it is.", "In a town where most people are near 170 centimetres tall, 172 is no surprise and 230 is.", "This is a guess, so any answer lets you continue. In the lab, you will watch both numbers at once."),
    },
    lab: {
      lab: "bell-on-misses", goal: ["solved", 3],
      task: "The model says: spikes follow the line, plus noise from a bell curve. The dashed lines are one bell width away from it. The log-likelihood is higher when the data is less surprising.",
      hints: hints("Is −23 higher or lower than −27?", "Get the slope right first, then the width. Then test the rival with slope 0.", "Log-likelihoods are often below 0. The best one is the closest to the top.", "First: slope 1.9. Second: width 1.8. Third: slope 0, start 12, width 5."),
    },
    confront: { finding: "With a fixed width, slope 1.9 had both the smallest squares and the highest likelihood. The story in which brightness does nothing reached −27.5 at best, against −18.3 for the first story.", ask: "Did the two recipes agree the way you expected?" },
    explain: {
      ask: "What does it mean that one story makes the data more likely than another? What does it not mean?",
      keyIdeas: ["Likelihood: how probable the data is, if the story is true", "The best story makes the data least surprising", "Small squares and high likelihood go together for bell-shaped noise", "It isn't the chance that the story is true"],
      sample: "I pretend a story is true and ask how probable my data would be. A story that makes my data very improbable is a poor one. That is not the same as the chance that the story is true, because there may be other stories that I never tried.",
    },
    name: {
      term: "Maximum likelihood",
      meaning: "Choosing the settings that make the data most probable. Squares come from here: they are a bell curve after taking its logarithm. It is like asking which suspect fits the clues. But the real one may not be on your list.",
      equation: {
        spoken: "The log-likelihood falls with the squared misses, divided by twice the width squared.",
        numbers: "A miss of 2 at width 1: −(4 ÷ 2) = −2",
        parts: [{ show: "log L", means: "The log-likelihood: higher means less surprising." }, "= fixed part −", { show: "Σ", means: "Add up over all points." }, { show: "miss²", means: "How far the point is from the line, squared.", lab: "Slope" }, "÷ (2 ×", { show: "σ²", means: "The width of the bell, squared: how noisy the cell is.", lab: "Width of the bell" }, ")"],
        code: "logL = -np.sum(miss ** 2) / (2 * sigma ** 2) + fixed",
      },
    },
    transfer: {
      prompt: "A coin shows 9 heads in 10 tosses. The likelihood is higher for \"it shows heads 90% of the time\" than for \"it is fair\". What follows?",
      options: [
        no("The coin is not fair.", "likelihood-is-truth", "Can a fair coin show 9 heads?"),
        yes("The data fits the first story better. Fair is still possible.", "What would you want to know before you decide?"),
        no("There is a 90% chance that the first story is true.", "likelihood-is-truth", "Is that the chance of the data, or of the story?"),
      ],
      hints: hints("Likelihood is a chance of what?", "It is the chance of the data, if a story is true.", "If it's a dog, it almost surely has four legs. If it has four legs, is it surely a dog?", "The data fits one story better. A fair coin does this about once in a hundred times, so it isn't ruled out."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Write loglik(w, b, sigma) for the nine points. For each point, the log-likelihood is −miss² / (2σ²) − log(σ √(2π)). Return the sum over all points.",
      starter: LINE,
      solution: `${LINE}\ndef loglik(w, b, sigma):\n    miss = y - (b + w * x)\n    return np.sum(-miss ** 2 / (2 * sigma ** 2) - np.log(sigma * np.sqrt(2 * np.pi)))\n`,
      tests: [
        { name: "It gives −18.3 for the best story", code: "assert abs(loglik(1.9, 3, 1.8) + 18.2627) < 0.01", ask: "Is the second part inside the sum, so that it counts for each point?" },
        { name: "A flat line is far less likely", code: "assert loglik(0, 12, 5) < loglik(1.9, 3, 1.8) - 5", ask: "Do the misses change when w changes?" },
      ],
      hints: hints("Which three things do you need for one point?", "Its miss, the squared miss divided by 2σ², and the logarithm of σ√(2π).", "In Python, √(2π) is np.sqrt(2 * np.pi).", "miss = y - (b + w * x). Then return np.sum(-miss ** 2 / (2 * sigma ** 2) - np.log(sigma * np.sqrt(2 * np.pi)))."),
    }],
    clue: ["c2-likely", "Fitting can mean choosing the most likely explanation. With bell-shaped noise, that gives the least squares line."],
  }),
  lesson({
    id: "c02-3", title: "Would you get the same answer again?", minutes: 20, nmaSource: ["W1D2_T3"], needsLessons: ["D1", "C11"],
    question: "Would you get the same answer again?",
    scene: "You fitted a line to 15 trials of another cell, and the slope is 1.22. Your assistant types it into the report: \"Slope: 1.2165629.\" All those digits look impressive. But if you came back tomorrow and recorded 15 new trials, which digits would still be there?",
    predict: {
      prompt: "You can't record again. Can you still find out how much the slope would change?",
      options: [
        no("No. One dataset gives one answer.", "one-set-one-answer", "Which 15 trials you got was partly luck. Could you copy that luck?"),
        yes("Yes. Draw new sets out of the old one.", "Would it be fair to draw the same trial twice?"),
        no("No need. The slope was calculated exactly.", "digits-are-truth", "Are the 15 trials themselves exact?"),
      ],
      hints: hints("What was the luck in your 15 trials?", "Another day would have given other trials, from the same cell. Your own trials are the best picture of it that you have.", "Shake 15 names in a hat. Draw one, note it, put it back, and draw again.", "This is a guess, so any answer lets you continue. In the lab, you will draw from your own data 1000 times."),
    },
    lab: {
      lab: "draw-again", goal: ["solved", 3],
      task: "Each redraw picks 15 trials out of the 15, and any trial may come twice or not at all. The grey lines are the last 20 results. The histogram collects all the slopes.",
      hints: hints("Where do most of the slopes lie?", "For 95% in the middle, leave 2.5% out on each side.", "Of 1000 numbers in order, the middle 950 start at number 26.", "First: 1000 redraws. Second: marks at 0.65 and 1.75. Third: 90 points, marks at 1.05 and 1.4."),
    },
    confront: { finding: "The slopes of the redraws ran from about 0.65 to 1.75. With 90 trials, they ran from 1.07 to 1.39.", ask: "How many of your assistant's digits deserve a place in the report?" },
    explain: {
      ask: "How can you learn how unsure you are, without a new recording? Why does more data help?",
      keyIdeas: ["Draw new sets from your own data, putting each trial back", "Fit each set and collect the answers", "Their spread shows how unsure you are", "More data makes the spread smaller"],
      sample: "I treat my trials as a stand-in for the cell. I draw from them again and again, and fit each time. If the slope jumps about, I should say so. With more trials, one lucky trial matters less, so the answers stay closer together.",
    },
    name: {
      term: "Bootstrapping",
      meaning: "Redrawing your own data, with replacement, to see how much an answer varies. The range that holds the middle 95% is a [[confidence interval]]. The name comes from lifting yourself by your own bootstraps, which nobody can do. And the bootstrap can't do magic either: if your data is biased, so are all the redraws.",
    },
    transfer: {
      prompt: "The 95% confidence interval for a slope runs from 0.65 to 1.75. Which sentence is right?",
      options: [
        no("95% of the trials have a slope in that range.", "interval-holds-data", "Is this range about trials, or about the line fitted to all of them?"),
        yes("If we did this again and again, 95% of such intervals would hold the true slope.", "What would the interval look like with 1000 trials?"),
        no("The true slope is most likely 0.65 or 1.75.", "ends-are-likely", "Where did most of the redrawn slopes lie?"),
      ],
      hints: hints("What was in the histogram: trials or slopes?", "It is a statement about the method, repeated many times.", "A net that catches 95 of 100 fish: before each throw, trust it 95%.", "The interval is about the slope, and about how often this method captures the truth."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Bootstrap a slope. Repeat 1000 times: draw nine places with rng.integers(0, 9, 9), fit with np.polyfit(x[i], y[i], 1)[0], and add the slope to slopes. Then store the middle 95% in low and high, using np.percentile(slopes, [2.5, 97.5]).",
      starter: `${LINE}rng = np.random.default_rng(1)\nslopes = []\n`,
      solution: `${LINE}rng = np.random.default_rng(1)\nslopes = []\nfor k in range(1000):\n    i = rng.integers(0, 9, 9)\n    slopes.append(np.polyfit(x[i], y[i], 1)[0])\nlow, high = np.percentile(slopes, [2.5, 97.5])\nprint(low, high)\n`,
      tests: [
        { name: "slopes holds 1000 different fits", code: "assert len(slopes) == 1000 and len(set(slopes)) > 500", ask: "Do you draw new places in every round?" },
        { name: "low and high hold the middle 95%", code: "import numpy as np\nassert np.allclose([low, high], np.percentile(slopes, [2.5, 97.5])) and low < 1.85 < high", ask: "np.percentile gives two numbers here. Did you give both a name?" },
      ],
      hints: hints("What happens in each round?", "Draw places, fit a line to those points, keep the slope.", "For a bootstrapped mean: i = rng.integers(0, n, n), then means.append(np.mean(v[i])).", "In the loop: i = rng.integers(0, 9, 9) and slopes.append(np.polyfit(x[i], y[i], 1)[0]). After it: low, high = np.percentile(slopes, [2.5, 97.5])."),
    }],
    clue: ["c2-again", "Redrawing our own data shows how unsure we are. A range is more honest than one number with many digits."],
  }),
  lesson({
    id: "c02-4", title: "Can a model be too good?", minutes: 25, nmaSource: ["W1D2_T4", "W1D2_T5"], needsLessons: ["G3", "F5"],
    question: "Can a model be too good?",
    scene: "This cell's response goes up, then down again, so a line won't do. Your assistant tries a curve with nine bends. It is a perfect fit. \"Now let's do the same with yesterday's recording,\" you say. Same cell, same lamp. The new curve looks nothing like the old one.",
    predict: {
      prompt: "You record one cell on ten days, and fit a very flexible curve each day. What will the ten curves look like?",
      options: [
        no("Nearly the same. It is the same cell.", "same-cell-same-curve", "What else is in each day's data, apart from the cell?"),
        yes("Very different from each other.", "What does each curve follow, besides the cell?"),
        no("All equally wrong, in the same way.", "flexible-is-stiff", "Would a flexible curve miss the same thing every day?"),
      ],
      hints: hints("What changes from one day to the next?", "The cell stays the same. The noise doesn't.", "Ten people trace a drawing with a shaky pen. A ruler would hide the shaking, and a loose wire would show it.", "This is a guess, so any answer lets you continue. In the lab, you will see all ten curves at once."),
    },
    lab: {
      lab: "ten-recordings", goal: ["solved", 3],
      task: "Each grey curve is one day's best fit. The solid line is their average, and the dashed one is the cell's true rule, which only a simulation can show. Change how flexible the curves are.",
      hints: hints("Which number is large for stiff curves, and which for flexible ones?", "One says how far off the average curve is. The other says how much the days disagree.", "A stopped clock never wobbles, and it's off nearly all day.", "First: 0. Second: 3. Third: 4."),
    },
    confront: { finding: "At 0, the days agreed, and the curve was far off. At 9, it was right on average, and each single day was wild. The best total was at 4, and 3 came close.", ask: "On any one day, which of the two mistakes would you notice?" },
    explain: {
      ask: "What are the two ways in which a model can be mistaken? Why does fixing one often make the other worse?",
      keyIdeas: ["Too stiff: off in the same way every time", "Too flexible: a different answer every time", "More flexibility trades the first for the second", "The best model sits in between"],
      sample: "A stiff model can't follow the cell, so it is off in the same way each day. A flexible one follows the noise too, so it says something else each day. When I loosen a stiff model, it gets closer on average and starts to wobble. I want the point where both are small.",
    },
    name: {
      term: "Bias-variance trade-off",
      meaning: "Bias here means being off in the same way every time. Variance means a different answer every time. Think of darts: a tight group beside the middle, or darts all over the board. But a player sees the board. In a real lab, the true rule is hidden.",
      equation: {
        spoken: "The error on new data is the bias squared, plus the variance, plus noise that no model can remove.",
        numbers: "At flexibility 4: 0.1 + 6.9 = 7.0, plus the noise",
        parts: [{ show: "error", means: "The average squared miss on new data." }, "=", { show: "bias²", means: "How far off the average curve is, squared.", lab: "Flexibility" }, "+", { show: "variance", means: "How much the curves differ from day to day.", lab: "Flexibility" }, "+ noise"],
        code: "total = bias ** 2 + variance + noise",
      },
    },
    transfer: {
      prompt: "A model scores nearly the same, and rather badly, on training data and on test data. What would you try?",
      options: [
        yes("A more flexible model.", "And if it were perfect in training and bad in the test?"),
        no("More data for the same model.", "data-fixes-stiffness", "Can a flat line learn to bend, if you give it more points?"),
        no("A simpler model.", "simpler-is-safer", "Is the model following the noise, or missing the pattern?"),
      ],
      hints: hints("Is this model too stiff, or too flexible?", "Bad on both sets means that it can't even follow the training data.", "A flat line does equally badly everywhere.", "It is too stiff. Make it more flexible."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Curves are lines in disguise. Give the machine the inputs 1, x, x² and x³, and ordinary least squares finds the best curve. Fill in the matrix with one column for each power from 0 to order.",
      starter: "import numpy as np\nrng = np.random.default_rng(2)\nx = np.linspace(-2, 2, 15)\ny = x ** 2 - x - 2 + rng.normal(0, 0.5, 15)\norder = 2\n\nX = np.column_stack([x ** k for k in ___])\nw = np.linalg.lstsq(X, y, rcond=None)[0]\nprint(X.shape, w)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(2)\nx = np.linspace(-2, 2, 15)\ny = x ** 2 - x - 2 + rng.normal(0, 0.5, 15)\norder = 2\n\nX = np.column_stack([x ** k for k in range(order + 1)])\nw = np.linalg.lstsq(X, y, rcond=None)[0]\nprint(X.shape, w)\n",
      notes: { "w = np.linalg.lstsq(X, y, rcond=None)[0]": "Least squares: the weights with the smallest squared error.", "y = x ** 2 - x - 2 + rng.normal(0, 0.5, 15)": "The hidden rule, plus noise. Its weights are −2, −1 and 1." },
      tests: [
        { name: "X has one column for each power, from 0", code: "import numpy as np\nassert X.shape == (15, 3) and np.allclose(X[:, 0], 1)", ask: "range(3) gives 0, 1, 2. How do you write that with order?" },
        { name: "The weights are close to −2, −1 and 1", code: "import numpy as np\nassert np.allclose(w, [-2, -1, 1], atol=0.4)", ask: "Do the powers run from 0 up to order?" },
      ],
      hints: hints("Which powers do you need for order 2?", "0, 1 and 2. That is one more than order.", "range(6) gives the powers 0 to 5, for order 5.", "The gap is range(order + 1)"),
    }],
    clue: ["c2-memorise", "A model can memorise noise. Too stiff is always off, and too flexible gives a new answer every day."],
  }),
  lesson({
    id: "c02-5", title: "How do you test fairly with little data?", minutes: 25, nmaSource: ["W1D2_T6"], needsLessons: ["G3"],
    question: "How do you test fairly with little data?",
    scene: "You have 25 trials of one cell, and no more. If you hide some of them for a test, you have less to learn from. If you hide none, you can't test. \"I'll hide five,\" says your assistant, and they tell you that a straight line is best. You hide five others. Now a curve is best.",
    predict: {
      prompt: "Two different test sets named two different winners. What now?",
      options: [
        no("Take the test set with the lower error.", "pick-the-lucky-test", "Is a test set easier because the model is better?"),
        yes("Let every trial be a test trial once, and average.", "How many times would you have to fit?"),
        no("Test on all the data, and hide nothing.", "test-on-practice", "What did a perfect practice score mean in lesson G3?"),
      ],
      hints: hints("Why did the two tests disagree?", "Five trials are few, so luck decides a lot. How could you spread the luck?", "In a small class, each pupil gives one talk while the others listen. Everybody gets a turn.", "This is a guess, so any answer lets you continue. In the lab, you will hide each slice in turn."),
    },
    lab: {
      lab: "take-turns", goal: ["solved", 3],
      task: "The 25 trials are cut into five slices. The curve learns from four of them, and the hidden slice, marked with large dots, is its test. Find the best flexibility.",
      hints: hints("Does the winner depend on the slice?", "Go through the settings for slice 1, then for slice 4. Then switch to the average.", "One judge may like you by luck. The average of five judges says more.", "First: 1. Second: slice 4, flexibility 4. Third: the average, flexibility 3."),
    },
    confront: { finding: "Slice 1 chose a straight line, and slice 4 chose flexibility 4. On average over all five, 3 won, with an error of 30.7. The straight line had 72.6.", ask: "What would have gone into the report, if you had tested on slice 1 only?" },
    explain: {
      ask: "Why is taking turns fairer than one test? What must never happen in any of the turns?",
      keyIdeas: ["Every trial is a test trial once", "The luck of one slice is averaged out", "The model never learns from the slice it is tested on", "It costs more fitting, and no more data"],
      sample: "One small test set can be lucky or unlucky. If each slice takes a turn, the luck evens out, and all my data helps. But in each turn, the hidden slice must stay hidden while the model learns. If not, I test on practice again.",
    },
    name: {
      term: "Cross-validation",
      meaning: "Testing by taking turns: cut the data into slices, hide one, learn from the rest, and average the test errors. With five slices, it is called five-fold. It is like tasting a soup from five spots in the pot. But a soup can be stirred. Trials recorded one after another can share a drift, so slices of them are not always independent.",
    },
    transfer: {
      prompt: "You compare 200 models by cross-validation and report the lowest error you saw. Is that number an honest guess for new data?",
      options: [
        no("Yes, because every model was tested on hidden data.", "best-of-many-is-fair", "If 200 people guess a coin's next ten tosses, how good will the best one look?"),
        yes("It is too rosy. Check the winner on data nobody has used.", "Where would that data have to come from?"),
        no("No, cross-validation is never honest.", "cv-is-useless", "What did it get right in the lab?"),
      ],
      hints: hints("Could the winner have been lucky?", "Among many models, the best score is partly luck.", "The best of 200 darts thrown blindly lands close to the middle.", "Picking the best of 200 uses up the test. Keep a last test set that no choice has touched."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Write cv(order) for the data x and y. For each i in slices: learn from all the other places with np.polyfit, and work out the mean squared error on x[i] and y[i]. Return the mean of the five errors. np.delete(x, i) gives x without the places i.",
      starter: "import numpy as np\nrng = np.random.default_rng(5)\nx = np.linspace(-1, 1, 25)\ny = np.sin(3 * x) + rng.normal(0, 0.3, 25)\nslices = np.array_split(rng.permutation(25), 5)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(5)\nx = np.linspace(-1, 1, 25)\ny = np.sin(3 * x) + rng.normal(0, 0.3, 25)\nslices = np.array_split(rng.permutation(25), 5)\n\ndef cv(order):\n    errors = []\n    for i in slices:\n        fit = np.polyfit(np.delete(x, i), np.delete(y, i), order)\n        errors.append(np.mean((np.polyval(fit, x[i]) - y[i]) ** 2))\n    return np.mean(errors)\n\nprint([cv(k) for k in range(8)])\n",
      tests: [
        { name: "Each slice is hidden from its own fit", code: "import numpy as np\ne = [np.mean((np.polyval(np.polyfit(np.delete(x, i), np.delete(y, i), 3), x[i]) - y[i]) ** 2) for i in slices]\nassert abs(cv(3) - np.mean(e)) < 1e-9", ask: "Do you fit on np.delete(x, i), and test on x[i]?" },
        { name: "A bent curve beats a flat line", code: "assert cv(3) < cv(0)", ask: "Does order reach np.polyfit?" },
      ],
      hints: hints("What are the three steps in each turn?", "Fit without the slice, predict the slice, keep the error.", "For the mean of the other values: np.mean(np.delete(v, i)).", "In the loop: fit = np.polyfit(np.delete(x, i), np.delete(y, i), order), then errors.append(np.mean((np.polyval(fit, x[i]) - y[i]) ** 2)). After the loop: return np.mean(errors)."),
    }],
    clue: ["c2-turns", "Cross-validation tests on data the model has not seen, and lets every trial take a turn."],
  }),
];

export const c02 = {
  number: 2,
  lessons,
  board: {
    track: "2",
    title: "How wrong is your model?",
    intro: "Your assistant wants to publish: \"Our model has zero error!\" Before it goes out, the report has to pass five questions. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x2-zero", text: "The goal of fitting is an error of zero." },
      { id: "x2-true", text: "The likelihood is the chance that the model is true." },
      { id: "x2-points", text: "A 95% confidence interval holds 95% of the data points." },
    ],
    blanks: [
      { id: "b1", prompt: "How was the line scored?", answer: "c2-squares", ask: "Which card explains why misses may not cancel?" },
      { id: "b2", prompt: "Why that score, and not another one?", answer: "c2-likely", ask: "Which card links the score to an explanation of the data?" },
      { id: "b3", prompt: "How sure are you of the slope?", answer: "c2-again", ask: "Which card gives a range?" },
      { id: "b4", prompt: "The error is zero. Why is that bad news?", answer: "c2-memorise", ask: "Which card talks about noise?" },
      { id: "b5", prompt: "You have only 25 trials. How did you test it?", answer: "c2-turns", ask: "Which card lets everybody have a turn?" },
    ],
    solved: "The paper is saved: a simpler curve, a range for its slope, and an honest test. Every machine learning case from here on leans on these five ideas.",
  },
  report: project({
    id: "c02-report", title: "How wrong is my model?", minutes: 20, nmaSource: [], figure: "c02",
    question: "What does your model say, and how far would you trust it?",
    beats: [
      { kind: "scene", text: "Your page shows one cell's response to light, with a straight line fitted to it. The shaded lines come from redrawing the data, so they show how unsure the line is. The score under the picture comes from cross-validation. Write for a friend who sees a line and thinks that lines are facts." },
      { kind: "explain", ask: "What does the line say about this cell, and how sure are you?", keyIdeas: ["More light, more spikes", "The slope has a range, not one value", "The lines spread out most at the two ends"], sample: "The cell fires more when the light gets brighter. For each step of brightness, I expect about two more spikes. It could be a bit more or less, as the bundle of lines shows." },
      { kind: "explain", ask: "How was the model tested, and what could still be wrong with it?", keyIdeas: ["It was scored on trials it had not learned from", "A line can't show that the response levels off", "Nine points are few", "A good score doesn't prove that the cell works like a line"], sample: "I hid some of the trials in turn, and the line predicted them quite well. But I only have nine points. In very bright light the cell may level off, and my line would never know." },
      { kind: "clue", clueId: "c2-page", text: "I can fit a line, say how sure I am, and test it on data it has not seen." },
    ],
  }),
  misconceptions: {
    "misses-cancel": { belief: "The best line has an average miss of 0.", tempting: "Zero sounds perfect.", counterexample: "A flat, useless line had an average miss of 0." },
    "hit-exactly": { belief: "A good line hits as many points as possible.", tempting: "A hit is a success you can see.", counterexample: "A line with three hits and one miss of 6 had more squared error than one that was always 2 off." },
    "squares-are-sizes": { belief: "Squaring doesn't change which line wins.", tempting: "Bigger is still bigger.", counterexample: "One miss of 6 counted more than four misses of 2." },
    "recipes-disagree": { belief: "Small squares and high likelihood are unrelated.", tempting: "They sound like different ideas.", counterexample: "With bell-shaped noise, slope 1.9 won on both." },
    "likelihood-is-opinion": { belief: "Likelihood is a matter of opinion.", tempting: "In daily speech, \"likely\" is a feeling.", counterexample: "Anyone who takes the same story and data gets −18.3." },
    "likelihood-is-truth": { belief: "Likelihood is the chance that the model is true.", tempting: "The two words sound alike.", counterexample: "It is the chance of the data, if the model were true." },
    "one-set-one-answer": { belief: "With one dataset, you can't know how unsure you are.", tempting: "You only have one answer.", counterexample: "A thousand redraws of 15 trials showed the spread." },
    "digits-are-truth": { belief: "Many digits mean a precise answer.", tempting: "The computer printed them.", counterexample: "The slope 1.2165629 could as well have been 0.7 or 1.7." },
    "interval-holds-data": { belief: "A 95% confidence interval holds 95% of the data.", tempting: "The number 95% invites it.", counterexample: "The histogram held slopes, not trials." },
    "ends-are-likely": { belief: "The ends of an interval are its most likely values.", tempting: "They are the two numbers you read.", counterexample: "Most redrawn slopes lay in the middle." },
    "same-cell-same-curve": { belief: "The same cell gives the same fit on every day.", tempting: "The cell hasn't changed.", counterexample: "Ten recordings of one cell gave ten different flexible curves." },
    "flexible-is-stiff": { belief: "All models are off in the same way.", tempting: "No model is perfect.", counterexample: "Stiff curves agreed with each other. Flexible ones didn't." },
    "data-fixes-stiffness": { belief: "More data fixes any model.", tempting: "It helped the flexible ones.", counterexample: "A flat line stays flat, however many points it gets." },
    "simpler-is-safer": { belief: "The simpler model is always the better choice.", tempting: "Simple models don't memorise.", counterexample: "At flexibility 0, the curve was off by far." },
    "pick-the-lucky-test": { belief: "The test set with the lowest error is the best one.", tempting: "Low errors look good.", counterexample: "Slice 1 was an easy slice, and it chose a line for a cell that bends." },
    "test-on-practice": { belief: "Testing on all the data is the most thorough test.", tempting: "It uses everything you have.", counterexample: "A curve can memorise every point it has seen." },
    "best-of-many-is-fair": { belief: "The best score of many models is an honest score.", tempting: "Each of them was tested fairly.", counterexample: "With many tries, the best one is partly lucky." },
    "cv-is-useless": { belief: "If a test isn't perfect, it is worthless.", tempting: "It is easier than weighing it up.", counterexample: "Cross-validation found flexibility 3, close to the true rule." },
  },
  words: {
    "linear regression": "Finding the line that fits the data with the smallest squared error.",
    MSE: "Short for mean squared error.",
    b: "In formulas, often a start height or a bias.",
    "log L": "The logarithm of the likelihood.",
    "miss²": "How far off a prediction was, squared.",
    "σ²": "The width of the noise, squared. Also called the variance.",
    bootstrapping: "Drawing again from your own data, with replacement, to see how much an answer varies.",
    "confidence interval": "A range made by a method that captures the true value a set share of the time, often 95%.",
    "bias-variance trade-off": "Stiff models are off in the same way each time, and flexible ones give a new answer each time. Less of one often means more of the other.",
    error: "How far a prediction is from what happened.",
    "bias²": "How far off a model is on average, squared.",
    "cross-validation": "Testing by taking turns: each slice of the data is hidden once while the model learns from the rest.",
  },
};
