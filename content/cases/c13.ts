import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c13-1", title: "When have you seen enough?", minutes: 20, nmaSource: ["W3D3_T1"], needsLessons: ["D3", "D4"],
    question: "When have you seen enough?",
    scene: "Back at the lake. This time, you can look into the water as often as you like. Each look shows a bit of movement, a little more on the side of the fish. Your assistant takes one look and runs off to the left. You take a hundred looks, and it gets dark. There must be something in between.",
    predict: {
      prompt: "You may look as often as you like before you decide. Is it always better to look once more?",
      options: [
        no("Yes. More evidence is always worth it.", "always-wait", "What else could you do in the time that it takes?"),
        yes("Not always. Each look costs time.", "How would you find the best moment to stop?"),
        no("No. The first look is the best one.", "first-look-best", "How often is a single noisy look mistaken?"),
      ],
      hints: hints("What do you gain with another look, and what do you lose?", "You gain some safety. You lose time for the next lake.", "In an exam, you could check question 1 for an hour. And the other nine?", "This is a guess, so any answer lets you continue. In the lab, you will choose how much evidence to ask for."),
    },
    lab: {
      lab: "seen-enough", goal: ["solved", 3],
      task: "Each line is one decision. With every look, the evidence moves a bit up or down. If it reaches a dashed line, you decide. The fish are really on the right, so an end at the top is a good decision.",
      hints: hints("What happens if the dashed lines are close together?", "You decide fast, and often badly. If they are far apart, it is the other way round.", "A jury that must agree takes longer than one that votes at once.", "First: evidence 3 in clear water. Second: murky, 5. Third: clear, 1."),
    },
    confront: { finding: "95% good decisions took about 7 looks, and in murky water you needed 20 for 90%. The most fish came with only 2 looks, and 82% good decisions.", ask: "So what was the best amount of evidence: the safest, or the fastest?" },
    explain: {
      ask: "How do speed and accuracy pull against each other? Who decides what is best?",
      keyIdeas: ["Evidence adds up, look by look", "A higher limit makes fewer mistakes, and takes longer", "Weak evidence needs more looks for the same safety", "The best limit depends on what time and mistakes cost"],
      sample: "Every look adds a bit of evidence. If I wait for a lot of it, chance can't fool me so easily, but I lose time. Where to stop depends on the costs. If the next lake is near, it can be smart to decide fast and be wrong now and then.",
    },
    name: {
      term: "Drift diffusion model",
      meaning: "A model of deciding: evidence drifts towards the truth, shakes with noise, and stops at a limit. You met it in Case 4. It is like a leaf in the wind, between two fences. But nothing in a leaf decides. The model fits many choices of people and animals. That doesn't prove that a brain does it so.",
      equation: {
        spoken: "The new evidence is the old evidence plus what this look says.",
        numbers: "1.2 + 0.5 − 0.3 = 1.4",
        parts: [{ show: "E", means: "The evidence so far.", lab: "Evidence you ask for" }, "+", { show: "drift", means: "What a look says on average.", lab: "The water" }, "+", { show: "noise", means: "The luck of this look." }],
        code: "E = E + drift + rng.normal()",
      },
    },
    transfer: {
      prompt: "Monkeys judge in which direction dots move. When the movement is faint, they answer more slowly, and make more mistakes. What does the model say?",
      options: [
        no("They get tired of faint movements.", "slow-means-lazy", "Would tired monkeys be slower only for faint ones?"),
        yes("Faint movement gives little evidence per look, so it takes longer to reach the limit.", "What would you change in the lab, to show that?"),
        no("They choose at random when it is faint.", "slow-means-random", "How fast could they be, if they were tossing a coin?"),
      ],
      hints: hints("What did murky water do?", "Each look said less. So the lines took longer to reach the limit.", "A faint voice on the phone: you ask again and again.", "Weak drift means long times and more mistakes. Both come from one cause."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Simulate one decision. Start with evidence at 0 and looks at 0. While the size of the evidence, abs(evidence), is below 3, add 0.5 + rng.normal() to it, and 1 to looks.",
      starter: "import numpy as np\nrng = np.random.default_rng(20)\nevidence = 0\nlooks = 0\n",
      solution: "import numpy as np\nrng = np.random.default_rng(20)\nevidence = 0\nlooks = 0\nwhile abs(evidence) < 3:\n    evidence = evidence + 0.5 + rng.normal()\n    looks = looks + 1\nprint(evidence, looks)\n",
      tests: [
        { name: "It stops once the evidence has reached the limit", code: "assert abs(evidence) >= 3 and looks > 0", ask: "Does the loop go on as long as the evidence is below 3?" },
        { name: "The steps are the right ones", code: "import numpy as np\nr = np.random.default_rng(20)\ne, n = 0, 0\nwhile abs(e) < 3:\n    e += 0.5 + r.normal()\n    n += 1\nassert abs(e - evidence) < 1e-9 and n == looks", ask: "Do you add 0.5 and one fresh random number at each look?" },
      ],
      hints: hints("How do you repeat something until a condition is met?", "With while, followed by the condition for going on.", "while water < 10: water = water + rng.random()", "while abs(evidence) < 3: evidence = evidence + 0.5 + rng.normal(), then looks = looks + 1"),
    }],
    clue: ["c13-wait", "Waiting buys accuracy and costs time. The best stopping point depends on both."],
  }),
  lesson({
    id: "c13-2", title: "Which hidden state are you in?", minutes: 20, nmaSource: ["W3D3_T2"], needsLessons: ["D4", "D6"],
    question: "Which hidden state are you in?",
    scene: "Is the mouse paying attention, or is it dreaming? You can't see it. You only have a noisy reading, moment by moment: high when it is awake inside, low when it isn't. A single low reading comes in. \"It's asleep!\" whispers your assistant. The next reading is high. \"It's awake!\"",
    predict: {
      prompt: "A state switches rarely, and each reading is noisy. How do you best guess the state right now?",
      options: [
        no("By the newest reading alone. The past is over.", "newest-only", "How likely is it that the state has changed in the last second?"),
        yes("By the newest reading, together with what you believed before.", "How much should the past count?"),
        no("By the average of all readings since the start.", "average-everything", "What if the state switched an hour ago?"),
      ],
      hints: hints("If it was awake a second ago, what is it now, most likely?", "Still awake. So yesterday's belief is worth something.", "The weather a minute ago says a lot about now. The weather last month doesn't.", "This is a guess, so any answer lets you continue. In the lab, you will choose how often you expect a switch."),
    },
    lab: {
      lab: "hidden-state", goal: ["solved", 3],
      task: "The pale line is the hidden state, and the dots are the readings. You could never see the line in real life. The lower chart is your belief. It uses each new reading, and your idea of how often the state switches.",
      hints: hints("If you expect no switches, how quickly do you change your mind?", "Slowly. If you expect many, you jump at every reading.", "In a calm town, you don't call the police at every noise.", "First: 4%. Second: change only the world. Third: 35%."),
    },
    confront: { finding: "In the calm world, remembering raised you from 75% to 87%. With the same memory in a restless world, you fell to 75%. Forgetting faster brought you back to 83%.", ask: "How much should you remember? What does it depend on?" },
    explain: {
      ask: "How do you follow something that you can't see, and that may change?",
      keyIdeas: ["Start with what you believed a moment ago", "Allow for a possible switch", "Then update with the new reading", "In a calm world, remember longer than in a restless one"],
      sample: "I take my belief from before and make it a bit less certain, because the state may have switched. Then I use the new reading, as with the fish. If the world is calm, my old belief counts a lot. If it is restless, I should forget quickly.",
    },
    name: {
      term: "Hidden Markov model",
      meaning: "A state that you can't see, which switches now and then, and shows itself only through noisy readings. \"Markov\" means: what comes next depends only on now. It is like guessing the weather from people's umbrellas, in a room without windows. But real weather has longer habits. Few things in nature forget as neatly as this model does.",
    },
    transfer: {
      prompt: "An ion channel is open or closed, and your device adds noise. The channel flips about once in 1,000 moments. One reading looks like \"closed\". What do you believe?",
      options: [
        no("It has closed.", "newest-only", "Which is more common: a flip, or an odd reading?"),
        yes("It is probably still open. Wait for a few more readings.", "How many low readings in a row would convince you?"),
        no("It can't be known.", "hidden-means-unknowable", "How often were you right in the lab?"),
      ],
      hints: hints("How often do flips happen here, compared with noise?", "Flips are rare, and noise is everywhere.", "One raindrop on your hand: rain, or a dripping tree?", "In a very calm world, one odd reading is most likely noise."),
    },
    code: [{
      level: "fill",
      task: "Do one step: from yesterday's belief to today's. First allow for a switch, then use the reading. Fill in the first part: the chance of state 1 before the reading comes in. It was 1 and stayed, or it was the other one and switched.",
      starter: "belief = 0.9\nswitch = 0.1\nfits_1 = 0.2\nfits_0 = 0.6\n\nbefore = ___\nafter = before * fits_1 / (before * fits_1 + (1 - before) * fits_0)\nprint(before, after)\n",
      solution: "belief = 0.9\nswitch = 0.1\nfits_1 = 0.2\nfits_0 = 0.6\n\nbefore = belief * (1 - switch) + (1 - belief) * switch\nafter = before * fits_1 / (before * fits_1 + (1 - before) * fits_0)\nprint(before, after)\n",
      notes: { "fits_1 = 0.2": "How well the new reading fits state 1. It fits the other state three times as well.", "after = before * fits_1 / (before * fits_1 + (1 - before) * fits_0)": "Bayes' rule, as on the dock." },
      tests: [
        { name: "Before the reading, the belief is 0.82", code: "assert abs(before - 0.82) < 1e-9", ask: "Which two ways lead to state 1 today?" },
        { name: "After it, the belief is about 0.60", code: "assert abs(after - 0.164 / 0.272) < 1e-9", ask: "Did you leave the second step as it was?" },
      ],
      hints: hints("How can the state be 1 today?", "It was 1 and didn't switch, or it was 0 and did.", "For sun today: sunny * stays + rainy * changes.", "The gap is belief * (1 - switch) + (1 - belief) * switch"),
    }],
    clue: ["c13-remember", "Remembering recent evidence helps when the world changes slowly."],
  }),
  lesson({
    id: "c13-3", title: "Where is Astrocat now?", minutes: 20, nmaSource: ["W3D3_T3"], needsLessons: ["D4", "E5"],
    question: "Where is Astrocat now?",
    scene: "Astrocat is on the move. The collar sends a reading every second, and each one is off by a good bit. Your assistant steers after every reading: left, right, left, right. The jetpack smokes. The cat is getting sick.",
    predict: {
      prompt: "Astrocat drifts slowly, and the collar is noisy. How do you follow it best?",
      options: [
        no("Always go to the newest reading.", "newest-is-truth", "Did the cat really jump that far in one second?"),
        yes("Predict where it should be, and correct a part of the way towards the reading.", "How large a part?"),
        no("Predict the whole path at the start, and ignore the collar.", "prediction-is-enough", "What if a push comes that you didn't foresee?"),
      ],
      hints: hints("What do you know, before the reading comes in?", "Where it was, and that it drifts slowly.", "In a tunnel, your phone guesses where the car is. After the tunnel, it corrects itself.", "This is a guess, so any answer lets you continue. In the lab, you will choose how far to move towards each reading."),
    },
    lab: {
      lab: "where-is-astrocat", goal: ["solved", 3],
      task: "The pale line is Astrocat's true path, and the dots are the readings. At each moment, your line predicts, and then moves some way towards the reading. You choose how far.",
      hints: hints("What does your line do at 100%, and what at 0%?", "At 100%, it hops from dot to dot. At 0%, it stays where it started.", "On a shaky video call, you follow the face, and not every flicker.", "First: 20%. Second: 0%. Third: good collar, 70%."),
    },
    confront: { finding: "The poor collar was off by 3, and your estimate by only 1.4. If you ignored the collar, you missed by 2.6. With a good collar, 70% was best instead of 20%.", ask: "What tells you how far to move towards a reading?" },
    explain: {
      ask: "How can an estimate be better than the device that it relies on?",
      keyIdeas: ["Predict where it should be by now", "Measure, and look at the surprise", "Correct by a part of the surprise", "Trust a reading more if the device is good, or if the cat moves wildly"],
      sample: "The device only knows this moment. I also know where the cat was, and how it moves. So I predict first, and then take the reading as a correction. If the collar is poor, I correct a little. If it is good, I correct a lot. That way, much of the noise cancels out.",
    },
    name: {
      term: "Kalman filter",
      meaning: "Predict, measure, correct, over and over. The share of the surprise that you believe is the [[gain]]. The filter works out the best gain from the noise. It is like a sailor who reckons a position and checks it by a star. But a sailor has common sense. The filter believes its model blindly.",
      equation: {
        spoken: "The new estimate is the prediction, plus the gain times the surprise.",
        numbers: "10 + 0.2 × (15 − 10) = 11",
        parts: [{ show: "prediction", means: "Where it should be by now." }, "+", { show: "K", means: "The gain, from 0 to 1.", lab: "How far to move towards a reading" }, "× (", { show: "reading", means: "What the collar says.", lab: "The collar" }, "−", { show: "prediction", means: "Where it should be by now." }, ")"],
        code: "estimate = prediction + K * (reading - prediction)",
      },
    },
    transfer: {
      prompt: "An electrode in the brain controls a cursor on a screen. Its readings suddenly get much noisier. What should the filter do?",
      options: [
        no("Follow the readings more closely, so as not to miss anything.", "more-noise-more-trust", "What would the cursor look like then?"),
        yes("Trust its prediction more, and each reading less.", "What if the noise is gone again tomorrow?"),
        no("Stay as it is. The gain is fixed for ever.", "gain-is-fixed", "Which gain was best with each of the two collars?"),
      ],
      hints: hints("Which collar in the lab does it resemble now?", "The poor one. There, 20% was better than 70%.", "If a friend starts to mumble, you guess more from what makes sense.", "Noisy device, small gain. So move less towards each reading."),
    },
    code: [{
      level: "write",
      task: "Write one step of the filter as a function step(estimate, reading, K). It predicts 0.96 * estimate, and returns the prediction plus K times the difference between reading and prediction.",
      starter: "",
      solution: "def step(estimate, reading, K):\n    prediction = 0.96 * estimate\n    return prediction + K * (reading - prediction)\n\nestimate = 0\nfor reading in [2, 5, 3, 6]:\n    estimate = step(estimate, reading, 0.2)\n    print(estimate)\n",
      tests: [
        { name: "With a gain of 1, it believes the reading", code: "assert abs(step(10, 3, 1) - 3) < 1e-9", ask: "What is left of the prediction, if you go all the way?" },
        { name: "With a gain of 0, only the prediction counts", code: "assert abs(step(10, 3, 0) - 9.6) < 1e-9", ask: "Does the prediction use 0.96?" },
        { name: "In between, it moves part of the way", code: "assert abs(step(10, 14.6, 0.2) - 10.6) < 1e-9", ask: "Is the surprise the reading minus the prediction?" },
      ],
      hints: hints("What are the three steps?", "Predict, find the surprise, and correct by a part of it.", "Halfway to a goal: x + 0.5 * (goal - x).", "def step(estimate, reading, K): prediction = 0.96 * estimate, then return prediction + K * (reading - prediction)"),
    }],
    clue: ["c13-astrocat", "Predict, measure, then correct, over and over."],
  }),
];

const cold = [
  lesson({
    id: "c13-cold1", title: "Can you steady a shaky gaze?", minutes: 20, nmaSource: ["W3D3_T4"], needsLessons: ["C8", "D2"],
    question: "Can you steady a shaky gaze?",
    scene: "A camera follows where somebody looks on a screen. The path trembles like a leaf. Now there are two numbers at each moment: across and up. \"Your filter can only do one,\" says your assistant. And there is a second problem. Eyes don't drift like cats. They rest, and then they leap.",
    predict: {
      prompt: "You smooth a gaze path with the filter from the last investigation. What happens when the eye leaps to a new place?",
      options: [
        no("The filter leaps along.", "filter-knows-leaps", "What does the filter expect from one moment to the next?"),
        yes("It lags behind, and creeps to the new place.", "How could you tell it about leaps?"),
        no("It breaks down.", "filter-breaks", "What did Astrocat's filter do with a surprising reading?"),
      ],
      hints: hints("How far does the filter go towards one reading?", "Only part of the way. For a long leap, it needs many steps.", "A heavy ship turns slowly, however fast you spin the wheel.", "This is a guess, so any answer lets you continue. In the lab, you will smooth and watch the leaps."),
    },
    lab: {
      lab: "steady-gaze", goal: ["solved", 3],
      task: "The pale dots are the readings of the tracker, and the dashed line is the true gaze. The solid line is your estimate. The gaze rests at four places, with leaps in between.",
      hints: hints("Where does your line go astray: at rest, or after a leap?", "With little trust, it is steady at rest and late after a leap.", "A door with a strong damper closes gently, and too slowly if you're in a hurry.", "First: 40%. Second: 10%. Third: the rule for leaps, and 20%."),
    },
    confront: { finding: "Without a rule for leaps, 0.64 was the best that you could do. With the rule, you could smooth harder and got to 0.49.", ask: "Was it a better number that helped, or a better idea of how eyes move?" },
    explain: {
      ask: "Why does the filter struggle with leaps? What does that tell you about models?",
      keyIdeas: ["The filter believes in small drifts", "A leap doesn't fit its model", "Smoothing more helps at rest, and hurts at leaps", "A better model of the movement beats a better setting"],
      sample: "The filter takes everything unexpected for noise, because it only knows slow drifts. At a leap, that is a mistake. I can't fix it by turning one knob. But I can tell the filter that leaps exist, and then it can be calm and quick at the right moments.",
    },
    name: {
      term: "Dynamics model",
      meaning: "The part of a filter that says how things move by themselves. For several numbers at once, a matrix does the job, as in Track F. It is like knowing a friend's habits, so that you know where to look. But a friend can surprise you, and the filter calls every surprise noise, unless you teach it better.",
    },
    transfer: {
      prompt: "A filter follows a mouse's running speed. It was tuned while the mouse walked calmly. Now the mouse starts and stops all the time. What do you check first?",
      options: [
        no("The camera. It must be broken.", "world-is-noise", "Does the camera also do badly while the mouse walks?"),
        yes("If the model of the movement still fits.", "How would you see that in the leftovers?"),
        no("Nothing. A filter adapts by itself.", "gain-is-fixed", "Who told the filter how the mouse moves?"),
      ],
      hints: hints("What has changed: the device, or the way of moving?", "The way of moving. The filter still expects calm walking.", "A timetable for weekdays is no good on Sunday.", "Look at the leftovers. If they are large after each start, the model doesn't fit."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Do one step of the filter with two numbers at once. D is a matrix that says how the state moves by itself. Fill in the prediction: D times the state.",
      starter: "import numpy as np\nD = np.array([[0.99, 0], [0, 0.99]])\nstate = np.array([4.0, 6.0])\nreading = np.array([5.0, 5.5])\nK = 0.2\n\nprediction = ___\nstate = prediction + K * (reading - prediction)\nprint(state)\n",
      solution: "import numpy as np\nD = np.array([[0.99, 0], [0, 0.99]])\nstate = np.array([4.0, 6.0])\nreading = np.array([5.0, 5.5])\nK = 0.2\n\nprediction = D @ state\nstate = prediction + K * (reading - prediction)\nprint(state)\n",
      notes: { "state = prediction + K * (reading - prediction)": "The same line as before. NumPy does it for both numbers." },
      tests: [{ name: "Both numbers moved a fifth of the way", code: "import numpy as np\nassert np.allclose(state, [4.168, 5.852])", ask: "Which sign multiplies a matrix by a vector?" }],
      hints: hints("How does a matrix act on a vector?", "With the sign @, from Track C.", "To turn a point: turned = R @ point.", "The gap is D @ state"),
    }],
    clue: ["c13-gaze", "A filter is only as good as its idea of how things move."],
  }),
  lesson({
    id: "c13-cold2", title: "Can you learn rules that nobody told you?", minutes: 25, nmaSource: ["W3D3_T5"], needsLessons: ["D4", "G1"],
    question: "Can you learn rules that nobody told you?",
    scene: "Some cells deep in the brain have two modes: calm and busy. You have the spike counts, and nothing else. To sort the moments, you need to know how fast each mode fires. To know that, you need to have sorted the moments. \"A hen and egg problem,\" says your assistant, and orders lunch.",
    predict: {
      prompt: "You know neither the modes nor which moment belongs to which. Can you still find out?",
      options: [
        no("No. You need one of them to get the other.", "circle-means-stuck", "What if you start with a rough guess?"),
        yes("Yes. Guess, sort, improve the guess, and sort again.", "What if your first guess is poor?"),
        no("Yes, by trying all ways to sort 200 moments.", "try-all-sortings", "How many ways are there, with two choices each?"),
      ],
      hints: hints("If you had rough numbers for both modes, what could you do?", "Sort the moments. And from the sorted moments, get better numbers.", "You tidy a drawer: rough heaps first, and then you see what each heap is for.", "This is a guess, so any answer lets you continue. In the lab, you will add one round after the other."),
    },
    lab: {
      lab: "learn-the-rules", goal: ["solved", 3],
      task: "The bars are spike counts. The two dashed lines are your current idea of how fast each mode fires. In each round, the computer sorts the moments by these ideas, and then works out better ones.",
      hints: hints("How do the dashed lines move from round to round?", "Fast at first, and then less and less.", "Two friends sort old photos by year, and correct each other as they go.", "First: 4 and 6, with 5 rounds. Second: 5 and 5. Third: 8 and 2."),
    },
    confront: { finding: "From 4 and 6, the computer found 2.5 and 8.6. Truly, it was 3 and 9. From 5 and 5, it found nothing. From 8 and 2, it found the same modes with swapped names.", ask: "What did the first guess decide, and what didn't it?" },
    explain: {
      ask: "How can guessing and sorting in turns lead to the answer?",
      keyIdeas: ["Start with a rough guess", "Sort each moment by how well it fits each mode", "Use the sorting to improve the guess", "Repeat until nothing changes. A poor start can get stuck"],
      sample: "With rough numbers, I can say how likely each moment is calm or busy. From that, I get better averages for both modes. Then I sort again. Each round fits the data at least as well as the last one. But if both guesses are the same, there is nothing to sort by.",
    },
    name: {
      term: "Expectation maximisation",
      meaning: "Taking turns: sort by your current idea, then improve the idea by the sorting. EM for short. It is like seating guests at two tables by taste, and then asking each table what it likes. But guests complain if they sit at the wrong table. EM doesn't. So start it from several places, and compare the results.",
    },
    transfer: {
      prompt: "EM finds two modes in a cell: 2.5 and 8.6 spikes. Has it proved that the cell has exactly two modes?",
      options: [
        no("Yes. It found them.", "found-means-real", "Who told it to look for two?"),
        yes("No. You asked for two, so it gave you two.", "How would you compare two modes with three?"),
        no("No. The method is mere guessing.", "em-is-guessing", "How close did it come to 3 and 9?"),
      ],
      hints: hints("Who decided on the number of modes?", "You did, before the first round.", "If you ask a child to sort sweets into two heaps, you get two heaps.", "Fit one, two and three modes, and compare them on hidden data, as in Case 2."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "One round of EM, without the memory for the past. busy holds the chance of the busy mode at each moment. Fill in the new rate of the busy mode: the mean count, weighted by busy.",
      starter: "import numpy as np\ncounts = np.array([2, 3, 9, 8, 1, 10, 3, 7])\nslow, fast = 4.0, 6.0\n\nfits_slow = np.exp(-slow) * slow ** counts\nfits_fast = np.exp(-fast) * fast ** counts\nbusy = fits_fast / (fits_slow + fits_fast)\n\nnew_slow = np.sum((1 - busy) * counts) / np.sum(1 - busy)\nnew_fast = ___\nprint(new_slow, new_fast)\n",
      solution: "import numpy as np\ncounts = np.array([2, 3, 9, 8, 1, 10, 3, 7])\nslow, fast = 4.0, 6.0\n\nfits_slow = np.exp(-slow) * slow ** counts\nfits_fast = np.exp(-fast) * fast ** counts\nbusy = fits_fast / (fits_slow + fits_fast)\n\nnew_slow = np.sum((1 - busy) * counts) / np.sum(1 - busy)\nnew_fast = np.sum(busy * counts) / np.sum(busy)\nprint(new_slow, new_fast)\n",
      notes: { "busy = fits_fast / (fits_slow + fits_fast)": "Bayes' rule: which mode explains this count better?" },
      tests: [{ name: "The two modes have moved apart", code: "import numpy as np\nassert abs(new_fast - np.sum(busy * counts) / np.sum(busy)) < 1e-9 and new_fast > 6 and new_slow < 4", ask: "What does the line above do for the calm mode?" }],
      hints: hints("How is the calm mode's new rate made?", "Each count gets a weight: how likely it is calm. Then the sum is divided by all weights.", "A mean of marks m with weights w: np.sum(w * m) / np.sum(w).", "The gap is np.sum(busy * counts) / np.sum(busy)"),
    }],
    clue: ["c13-rules", "By sorting and improving in turns, I can learn hidden modes. How many there are is my own question."],
  }),
];

export const c13 = {
  number: 13,
  lessons,
  cold,
  board: {
    track: "13",
    title: "What is happening behind the curtain?",
    intro: "The night shift in mission control takes over, and wants to know how to follow something unseen. Three of the cards belong in the handbook. The others were written by the assistant at 4 in the morning.",
    decoys: [
      { id: "x13-more", text: "More evidence is always worth the wait." },
      { id: "x13-reading", text: "The reading is the state." },
      { id: "x13-newest", text: "A filter should always trust the newest measurement." },
    ],
    blanks: [
      { id: "b1", prompt: "When may I stop looking, and decide?", answer: "c13-wait", ask: "Which card weighs time against mistakes?" },
      { id: "b2", prompt: "The state may have switched. How much of the past still counts?", answer: "c13-remember", ask: "Which card says when to remember?" },
      { id: "b3", prompt: "A new reading comes in every second. What do I do each time?", answer: "c13-astrocat", ask: "Which card has three steps?" },
    ],
    solved: "The night shift followed Astrocat home without a single jerk of the jetpack. You can now track what nobody can see: a choice in the making, a hidden state, a moving cat.",
  },
  report: project({
    id: "c13-report", title: "Your own speed and accuracy", minutes: 25, nmaSource: [], figure: "c13",
    question: "How fast do you decide, and how well?",
    beats: [
      { kind: "scene", text: "This time, the experiment is about you. You will decide ten times whether the fish are left or right. Look as often as you like, and then decide. At the end, you see your speed and accuracy beside the best that is possible." },
      { kind: "lab", lab: "your-own-speed", task: "Each bar is one look. Bars to the right speak for right, and bars to the left for left. Long bars say more than short ones. Note down your result for the next step.", goal: { metric: "rounds", op: ">=", value: 10 }, hints: hints("What do the bars add up to?", "Add them up in your head: more length on one side speaks for that side.", "Like a pair of scales: a few heavy stones count more than many crumbs.", "Take about five looks, decide for the side with more length, and do that ten times.") },
      { kind: "explain", ask: "How many looks did you take, how many decisions were good, and how does that compare with the model?", keyIdeas: ["My average number of looks", "My share of good decisions", "The best possible curve at the same number of looks", "Ten rounds are few, so luck plays a part"], sample: "I took about 5 looks and got 8 of 10 right. The best possible for 5 looks is about 87%. So I was close to it. But with ten rounds, one lucky guess is worth 10%, so I shouldn't read too much into that." },
      { kind: "explain", ask: "How did you decide when to stop? Does the model describe you well?", keyIdeas: ["The model stops at a fixed amount of evidence", "I may have used another rule", "A model that fits my numbers isn't proof that I did these sums"], sample: "I stopped when most bars pointed to one side. That is close to the model, which stops at a limit. But sometimes I got impatient, and the model never does. Even if it fits my numbers, that doesn't show that my brain adds up evidence." },
      { kind: "clue", clueId: "c13-page", text: "I have measured my own speed and accuracy, and compared them with a model." },
    ],
  }),
  misconceptions: {
    "always-wait": { belief: "More evidence is always worth the wait.", tempting: "Nobody likes mistakes.", counterexample: "The most fish came with 2 looks and 82% good decisions." },
    "first-look-best": { belief: "The first impression is the best one.", tempting: "Thinking for long feels muddled.", counterexample: "A single look is right in only 69% of cases." },
    "slow-means-lazy": { belief: "Whoever answers slowly is tired or lazy.", tempting: "That is how it feels in class.", counterexample: "In murky water, the same patient rule took three times as long." },
    "slow-means-random": { belief: "Mistakes on hard trials mean pure guessing.", tempting: "They look so helpless.", counterexample: "Guessing would be fast. They are slow, because they gather evidence." },
    "newest-only": { belief: "Only the newest reading counts.", tempting: "It is the freshest.", counterexample: "In the calm world, forgetting everything gave 75%, and remembering gave 87%." },
    "average-everything": { belief: "Average everything since the start.", tempting: "More data is better.", counterexample: "In the restless world, clinging to the past brought you down to 75% or less." },
    "hidden-means-unknowable": { belief: "What is hidden can't be known at all.", tempting: "You will never see it.", counterexample: "You were right about the hidden state in 87% of moments." },
    "newest-is-truth": { belief: "The reading is where the cat is.", tempting: "The device was expensive.", counterexample: "The collar was off by 3 on average." },
    "prediction-is-enough": { belief: "A good prediction needs no measurements.", tempting: "The rule is known, after all.", counterexample: "Without the collar, you missed by 2.6, and it would never get better." },
    "more-noise-more-trust": { belief: "If the readings get worse, follow them more closely.", tempting: "You don't want to miss anything.", counterexample: "With the poor collar, 20% was best. With the good one, 70%." },
    "gain-is-fixed": { belief: "One setting of a filter fits every situation.", tempting: "It worked so well yesterday.", counterexample: "The two collars needed different gains." },
    "filter-knows-leaps": { belief: "A filter follows any movement.", tempting: "It is called a tracker.", counterexample: "After each leap, it crept behind." },
    "filter-breaks": { belief: "Something unexpected breaks a filter.", tempting: "Its model is violated.", counterexample: "It takes it for noise, and goes on with a small correction." },
    "world-is-noise": { belief: "If a model misses, the device must be broken.", tempting: "The model worked before.", counterexample: "The gaze tracker was fine. The model didn't know about leaps." },
    "circle-means-stuck": { belief: "If two unknowns depend on each other, you can find neither.", tempting: "Like the hen and the egg.", counterexample: "A rough guess and a few rounds led from 4 and 6 to 2.5 and 8.6." },
    "try-all-sortings": { belief: "A computer can try all ways to sort the data.", tempting: "Computers are fast.", counterexample: "200 moments with 2 choices each have more sortings than there are atoms in the universe." },
    "found-means-real": { belief: "If a method finds two groups, there are two groups.", tempting: "It found them all by itself.", counterexample: "You told it to look for two. It would have found three as well." },
    "em-is-guessing": { belief: "A method that starts with a guess ends with a guess.", tempting: "Garbage in, garbage out.", counterexample: "Two very different starts led to the same two modes." },
  },
  words: {
    "drift diffusion model": "A model of deciding: noisy evidence adds up until it reaches a limit.",
    drift: "The steady part of a noisy movement.",
    noise: "The part of a measurement or a movement that comes from chance.",
    "hidden markov model": "A hidden state that switches now and then, seen only through noisy readings.",
    "kalman filter": "A way to follow something hidden: predict, measure, and correct by a part of the surprise.",
    reading: "What a device says at one moment.",
    "dynamics model": "The part of a filter that says how things move by themselves.",
    "expectation maximisation": "Learning hidden groups by taking turns: sort by your idea, then improve the idea. EM for short.",
    EM: "Short for expectation maximisation.",
  },
};
