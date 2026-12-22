import { hints, lesson, no, yes } from "../../build";

export const lessons = [
  lesson({
    id: "prep-d6", title: "If this, then what?", minutes: 20, nmaSource: ["W0D5_T2"],
    question: "Does it matter which way round you ask?",
    scene: "You tested 100 neurons with two pictures: horizontal stripes and vertical stripes. Some answered to one, some to both, and some to neither. \"10% of the vertical fans also like horizontal,\" your assistant reads out. \"So 10% of the horizontal fans also like vertical. Same thing, the other way round.\"",
    predict: {
      prompt: "10% of the vertical fans also like horizontal. What share of the horizontal fans like vertical?",
      options: [
        no("10%, because it is the same group of neurons.", "if-works-backwards", "Most footballers have two legs. Are most people with two legs footballers?"),
        yes("You can't tell without knowing the size of each crowd.", "Which two crowds would you need to count?"),
        no("90%, because the rest must be the other way.", "the-rest-flips", "The other 90% of vertical fans don't like horizontal. Does that say anything about horizontal fans?"),
      ],
      hints: hints("Which crowd does each percentage look at?", "\"10% of the vertical fans\" starts with the vertical fans. The question starts with another crowd.", "Every owl is a bird. What share of birds are owls?", "This is a guess, so any answer lets you continue. In the lab, you will pick a crowd and count."),
    },
    lab: {
      lab: "two-questions", goal: ["solved", 3],
      task: "Here are all 100 neurons. First choose which crowd to look among. Then choose what to count inside it. Answer the three questions.",
      hints: hints("Which word in the question names the crowd?", "\"Among\" and \"of\" point at the crowd. The rest of the question says what to count.", "\"Of the owls, how many can fly?\" The crowd is owls, not birds.", "First: All 100, Horizontal. Second: Vertical fans, Horizontal. Third: Horizontal fans, Vertical."),
    },
    confront: { finding: "The same 3 neurons were 10% of the vertical fans, but 7.5% of the horizontal fans. The crowds had different sizes, 30 and 40.", ask: "Did turning the question round change the neurons, or the crowd?" },
    explain: {
      ask: "Why can't you turn an \"if\" question round and keep the answer?",
      keyIdeas: ["\"If\" shrinks the crowd you look at", "Turning it round picks a different crowd", "The overlap is the same, but it is divided by another number"],
      sample: "\"If it likes vertical\" means I only look at the 30 vertical fans. Turning it round means looking at 40 other neurons. The 3 that like both are shared between different numbers.",
    },
    name: {
      term: "Conditional probability",
      meaning: "The chance of one thing, given that another is true. The chance of both is the [[joint probability]]. The chance of one, whatever the other does, is a [[marginal probability]]. It is like asking one room at a party. But a guest is in one room, and a neuron can be in both crowds.",
      equation: {
        spoken: "The chance of A given B is the chance of both, divided by the chance of B.",
        numbers: "3 in 100 ÷ 30 in 100 = 10%",
        parts: [{ show: "P(A|B)", means: "The chance of A when B is true. Read the upright line as \"given\"." }, "=", { show: "P(A,B)", means: "The chance that both are true." }, "÷", { show: "P(B)", means: "The chance that B is true: how big the crowd is.", lab: "Look among" }],
        code: "a_given_b = both / b",
      },
    },
    transfer: {
      prompt: "A neuron fires on 90% of the trials with a face in view. You see it fire. Is there a 90% chance that a face is in view?",
      options: [
        no("Yes, that is what 90% means.", "if-works-backwards", "What if it also fires on most trials without a face?"),
        yes("Not necessarily. It depends on how often it fires without one.", "What would you measure next?"),
        no("No, it must be 10%.", "the-rest-flips", "Which trials does the 90% count?"),
      ],
      hints: hints("Which crowd did the 90% look at?", "The 90% is among face trials. Your question is among trials with a spike.", "Fire engines are nearly all red. Is a red vehicle nearly always a fire engine?", "The crowds differ. If the neuron fires at everything, a spike tells you nothing about faces."),
    },
    code: [
      {
        level: "fill",
        task: "Two masks say which of 10 neurons like each picture. Find the share of vertical fans that also like horizontal. The & sign keeps those that are True in both.",
        packages: ["numpy"],
        starter: "import numpy as np\nvertical = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 0]) == 1\nhorizontal = np.array([1, 0, 0, 0, 1, 1, 0, 0, 0, 0]) == 1\nboth = np.mean(vertical & horizontal)\nh_given_v = both / np.mean(___)\nprint(h_given_v)\n",
        solution: "import numpy as np\nvertical = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 0]) == 1\nhorizontal = np.array([1, 0, 0, 0, 1, 1, 0, 0, 0, 0]) == 1\nboth = np.mean(vertical & horizontal)\nh_given_v = both / np.mean(vertical)\nprint(h_given_v)\n",
        notes: { "both = np.mean(vertical & horizontal)": "The joint probability: the share that likes both.", "h_given_v = both / np.mean(___)": "Divides by the size of the crowd you look among." },
        tests: [{ name: "1 of the 4 vertical fans likes both", code: "assert abs(h_given_v - 0.25) < 1e-9", ask: "The question says \"of the vertical fans\". So which crowd do you divide by?" }],
        hints: hints("Which crowd does the question look among?", "It is the word after \"of the\".", "The share of tall people who play: both / np.mean(tall).", "The gap is vertical. 0.1 ÷ 0.4 = 0.25."),
      },
      {
        level: "write",
        task: "Write a function called given(a, b). It takes two masks and returns the share of b's crowd in which a is True as well.",
        packages: ["numpy"],
        starter: "import numpy as np\n",
        solution: "import numpy as np\n\ndef given(a, b):\n    return np.mean(a & b) / np.mean(b)\n",
        tests: [
          { name: "It works one way", code: "import numpy as np\na = np.array([True, True, False, False])\nb = np.array([True, True, True, True])\nassert given(a, b) == 0.5", ask: "Among everyone in b, how many are in a?" },
          { name: "And gives another answer the other way", code: "import numpy as np\na = np.array([True, True, False, False])\nb = np.array([True, True, True, True])\nassert given(b, a) == 1", ask: "Do you divide by the second crowd, whichever that is?" },
        ],
        hints: hints("What did the last program divide by what?", "The share in both, divided by the share in b.", "For the share of rainy days that were cold: np.mean(cold & rainy) / np.mean(rainy).", "def given(a, b): then return np.mean(a & b) / np.mean(b)"),
      },
    ],
    clue: ["d-given", "The chance of A given B is not the chance of B given A. \"Given\" chooses the crowd."],
  }),
  lesson({
    id: "prep-d7", title: "Where next?", minutes: 20, nmaSource: ["W0D5_T2"],
    question: "How long does a restless mouse remember where it began?",
    scene: "Every minute, you note what a mouse is doing: resting or running. If it rests, it usually keeps resting. If it runs, it usually keeps running. One mouse started asleep, the other at full speed. \"In an hour, the sleepy one will still be the sleepy one,\" says your assistant.",
    predict: {
      prompt: "Both mice follow the same rules, but began differently. After an hour, how do their chances of resting compare?",
      options: [
        no("The one that began resting is still more likely to rest.", "start-lasts-forever", "Each minute, the next move depends only on now. How would the mouse remember an hour ago?"),
        yes("They are about the same.", "What would decide how fast they become the same?"),
        no("Both end up at exactly 50%.", "chance-means-half", "If it leaves rest rarely and leaves running often, where does it spend more time?"),
      ],
      hints: hints("What does the next minute depend on?", "Only on what the mouse is doing now. Follow that for many minutes.", "Two drops of ink fall in different corners of a tank. Come back tomorrow, and can you tell which was which?", "This is a guess, so any answer lets you continue. In the lab, you will step both mice forward."),
    },
    lab: {
      lab: "next-state", goal: ["solved", 3],
      task: "One line began resting, the other running. Set how strongly the mouse sticks to each state. Then step forwards and meet the three requests.",
      hints: hints("If it stays running 80% of the time, how often does it stop to rest?", "The first request sets both rules. The second only needs more steps. The third needs equal rules and patience.", "With 60 and 60, both lines meet at 50% within a few steps.", "First: 90 and 80. Second: 14 steps or more. Third: 80 and 80, with 30 steps."),
    },
    confront: { finding: "The two lines met. After about 14 steps, you couldn't tell which mouse had begun where. They settled at resting two thirds of the time, because leaving rest was half as likely as leaving running.", ask: "What would you tell your assistant about the sleepy mouse?" },
    explain: {
      ask: "Why does the start stop mattering?",
      keyIdeas: ["The next step depends only on the present", "Each step mixes in a little chance", "After many steps, only the rules matter", "The long-run share comes from how often each state is left"],
      sample: "Every step, the mouse only looks at where it is now. Bit by bit, chance washes the start away. What is left depends on how sticky each state is.",
    },
    name: {
      term: "Markov chain",
      meaning: "A chain of states in which the next one depends only on the present one. The rules sit in a [[transition matrix]], with a row for each state now and a column for each state next. A board game with dice is similar. But in some games you keep cards, and a Markov chain keeps nothing.",
      equation: {
        spoken: "The chance of resting next: resting now times staying, plus running now times switching.",
        numbers: "50% × 0.9 + 50% × 0.2 = 55%",
        parts: [{ show: "p", low: "next", means: "The chance of resting at the next step." }, "=", { show: "p", low: "now", means: "The chance of resting now." }, "×", { show: "a", means: "The chance of staying at rest.", lab: "Stay resting" }, "+ (1 − p) × (1 −", { show: "b", means: "The chance of staying in a run.", lab: "Stay running" }, ")"],
        code: "p = p * a + (1 - p) * (1 - b)",
      },
    },
    transfer: {
      prompt: "A channel in a neuron's wall opens and closes. It leaves \"closed\" rarely, and leaves \"open\" quickly. Where does it spend most of its time?",
      options: [
        yes("Closed", "What would make it spend equal time in each?"),
        no("Open", "leaving-means-staying", "If you leave a room quickly, do you spend long there?"),
        no("Half and half, since it keeps switching", "chance-means-half", "In the lab, did 90 and 80 settle at half?"),
      ],
      hints: hints("Which state is harder to leave?", "Time piles up in the state that is left rarely.", "You leave your bed once a day, and leave your doorstep after a few seconds. Where are you more often?", "It is stuck in \"closed\" for long stretches and hurries out of \"open\". So it is mostly closed."),
    },
    code: [
      {
        level: "fill",
        task: "Step the mouse forward 20 times. p is the chance that it is resting. It stays resting with chance 0.9, and goes from running to resting with chance 0.2.",
        starter: "p = 0\nfor step in range(20):\n    p = p * 0.9 + (1 - p) * ___\nprint(p)\n",
        solution: "p = 0\nfor step in range(20):\n    p = p * 0.9 + (1 - p) * 0.2\nprint(p)\n",
        notes: { "p = 0": "It begins running, so it is certainly not resting.", "for step in range(20):": "Repeats the indented line 20 times.", "p = p * 0.9 + (1 - p) * ___": "Resting and staying, plus running and stopping." },
        tests: [{ name: "It settles near two thirds", code: "assert abs(p - 0.6661) < 0.001", ask: "What is the chance of going from running to resting?" }],
        hints: hints("1 - p is the chance of running. What must happen next for it to rest?", "The number is in the task: from running to resting.", "For a light that goes from off to on with chance 0.3, that part is (1 - p) * 0.3.", "The gap is 0.2. p climbs to about 0.67."),
      },
      {
        level: "write",
        task: "The same rules fit in a table. rules has a row for resting now and a row for running now. now @ rules moves one step forward. The @ sign is new: it blends the rows of the table, by the chances in now. Use a loop to take 50 steps, and leave the result in now.",
        packages: ["numpy"],
        starter: "import numpy as np\nrules = np.array([[0.9, 0.1], [0.2, 0.8]])\nnow = np.array([0, 1])\n",
        solution: "import numpy as np\nrules = np.array([[0.9, 0.1], [0.2, 0.8]])\nnow = np.array([0, 1])\nfor step in range(50):\n    now = now @ rules\nprint(now)\n",
        tests: [
          { name: "It settles at two thirds and one third", code: "import numpy as np\nassert np.allclose(now, [2/3, 1/3], atol=1e-4)", ask: "Do you store the result back in now on each turn?" },
          { name: "It uses a loop", code: 'assert "for " in source', ask: "How do you repeat a line 50 times?" },
        ],
        hints: hints("Which line would you repeat?", "A for line, then one indented line that updates now.", "To double something 5 times: for i in range(5): then x = x * 2.", "for step in range(50): then, indented, now = now @ rules"),
      },
    ],
    clue: ["d-next", "In a Markov chain, only the present shapes the next step. In time, the start is forgotten."],
  }),
  lesson({
    id: "prep-d8", title: "Which story fits?", minutes: 20, nmaSource: ["W0D5_T2"],
    question: "How do you work backwards from data to what made it?",
    scene: "A sound came from behind a curtain. Eight people pointed at where they heard it: 3, 5, 6, 7, 8, 9, 10 and 12 degrees. Nobody wrote down where the speaker was. \"Then it is lost,\" sighs your assistant. \"Or we ask who feels most confident.\"",
    predict: {
      prompt: "You only have the eight guesses. What is the best way to work out where the sound was?",
      options: [
        no("There is no way. The answer is not in the data.", "data-cant-speak", "Would 8 degrees surprise you as an answer? Would 80?"),
        no("Pick the guess from the most confident person.", "confidence-is-evidence", "Does feeling sure make a guess closer?"),
        yes("Try many places, and ask which makes these guesses least surprising.", "How could you put a number on \"least surprising\"?"),
      ],
      hints: hints("If the speaker had been at 50 degrees, would you expect these guesses?", "Turn it round: suppose a place, then ask how well it explains the data.", "Muddy footprints of size 45: a small child or a tall adult? You compare stories, not certainties.", "This is a guess, so any answer lets you continue. In the lab, you will give every story a score."),
    },
    lab: {
      lab: "best-story", goal: ["solved", 2],
      task: "The curve is a story: \"the sound was here, and people miss by this much\". The score says how well it explains the eight dots. Scores are negative, and closer to 0 is better. Find the best.",
      hints: hints("Which way does the score climb?", "Change one slider at a time. Move in small steps, and turn back when the score drops.", "Tuning a radio: turn slowly, and stop where both directions sound worse.", "First: Centre 7.5. Then Standard deviation 2.75."),
    },
    confront: { finding: "The score peaked at 7.5 degrees, with a spread of 2.75. Those are the mean of the eight guesses, and very nearly their standard deviation.", ask: "Was the answer in the data after all?" },
    explain: {
      ask: "What does it mean to say that one story fits the data best?",
      keyIdeas: ["Suppose a story, then ask how likely it makes the data", "Give each story a score and compare", "The best story is the one with the highest score", "The best of these stories can still be false"],
      sample: "For each story, I ask how surprising these eight guesses would be. The least surprising one wins. That doesn't prove it. It only beats the other stories I tried.",
    },
    name: {
      term: "Likelihood",
      meaning: "How probable the data would be, if a certain story were true. Choosing the story that makes it largest is called [[maximum likelihood]]. It is like a detective who asks which suspect best explains the clues. But if the real culprit isn't on the list, the best suspect is still innocent.",
      equation: {
        spoken: "Take the log of the density at each data point, and add them all up. That is the score.",
        numbers: "Two points with densities 0.2 and 0.1: log 0.2 + log 0.1 = −1.6 − 2.3 = −3.9",
        parts: [{ show: "score", means: "The log-likelihood. Higher means the story explains the data better." }, "=", { show: "Σ", means: "Add up over all the data points." }, "log", { show: "p", means: "The height of the story's curve at one data point.", lab: "Centre" }, "(x)"],
        code: "score = np.sum(np.log(bell(x, mu, sd)))",
      },
    },
    transfer: {
      prompt: "A coin lands heads 9 times in 10. Story A says it is fair. Story B says heads comes up 90% of the time. Which has the higher likelihood?",
      options: [
        no("A, because most coins are fair.", "likelihood-is-belief", "Is that about how well A explains these ten tosses, or about what you knew before?"),
        yes("B, because it makes 9 heads far less surprising.", "So must you now believe B? What else matters?"),
        no("They tie, because both could happen.", "possible-means-equal", "How often would a fair coin give 9 heads or more?"),
      ],
      hints: hints("Which story would lead you to expect 9 heads?", "Likelihood only asks how well a story explains the data.", "Wet grass is likely after rain and unlikely after a dry night. Rain has the higher likelihood.", "A fair coin gives exactly 9 heads about once in 100 sets. Coin B does it about 39 times in 100. So B."),
    },
    code: [
      {
        level: "fill",
        task: "SciPy knows the bell curve as norm.pdf(x, mean, sd). Score the story \"centre 8, spread 3\". Fill in the tool that adds up all the logs.",
        packages: ["numpy", "scipy"],
        starter: "import numpy as np\nfrom scipy.stats import norm\nx = np.array([3, 5, 6, 7, 8, 9, 10, 12])\nheights = norm.pdf(x, 8, 3)\nscore = np.___(np.log(heights))\nprint(score)\n",
        solution: "import numpy as np\nfrom scipy.stats import norm\nx = np.array([3, 5, 6, 7, 8, 9, 10, 12])\nheights = norm.pdf(x, 8, 3)\nscore = np.sum(np.log(heights))\nprint(score)\n",
        notes: { "heights = norm.pdf(x, 8, 3)": "The height of the curve at each of the eight guesses.", "score = np.___(np.log(heights))": "Takes the log of each height, then combines them into one number." },
        tests: [{ name: "The score is about -19.6", code: "assert abs(score - norm.logpdf(x, 8, 3).sum()) < 1e-6", ask: "Which NumPy tool adds up a whole array?" }],
        hints: hints("What does the big Σ on the last page mean?", "np.mean averages. Which one adds?", "np.sum(np.array([1, 2, 3])) is 6.", "The gap is sum."),
      },
      {
        level: "write",
        task: "Search for the best centre by trying many. centres holds the ones to try. Go through them in a loop, add each score to the list scores, and then store the winner in best. The spread stays at 3. np.argmax(scores) gives the index of the largest score.",
        packages: ["numpy", "scipy"],
        starter: "import numpy as np\nfrom scipy.stats import norm\nx = np.array([3, 5, 6, 7, 8, 9, 10, 12])\ncentres = np.arange(0, 15, 0.5)\nscores = []\n",
        solution: "import numpy as np\nfrom scipy.stats import norm\nx = np.array([3, 5, 6, 7, 8, 9, 10, 12])\ncentres = np.arange(0, 15, 0.5)\nscores = []\nfor centre in centres:\n    scores.append(np.sum(np.log(norm.pdf(x, centre, 3))))\nbest = centres[np.argmax(scores)]\nprint(best)\n",
        tests: [
          { name: "There is a score for every centre", code: "assert len(scores) == len(centres)", ask: "Does the loop add one score on each turn?" },
          { name: "The best centre is 7.5", code: "assert best == 7.5", ask: "argmax gives an index. How do you get from the index to the centre?" },
        ],
        hints: hints("What happens for each centre?", "Work out its score and append it. After the loop, use argmax to pick from centres.", "To find the cheapest shop: for each, append its price. Then shops[np.argmin(prices)].", "for centre in centres: then scores.append(np.sum(np.log(norm.pdf(x, centre, 3)))). After the loop, best = centres[np.argmax(scores)]"),
      },
    ],
    clue: ["d-story", "Likelihood scores how well a story explains the data. The best score wins, but it proves nothing."],
  }),
  lesson({
    id: "prep-d9", title: "Changing your mind", minutes: 25, nmaSource: ["W0D5_T2"],
    question: "The alarm says spike. Should you believe it?",
    scene: "You built an alarm that listens for spikes. It catches 90% of them. In quiet moments, it goes off by mistake only 10% of the time. This neuron spikes in 5 of every 100 moments. The alarm rings. \"90% sure!\" cheers your assistant.",
    predict: {
      prompt: "The alarm rings. What is the chance that there really was a spike?",
      options: [
        no("90%, because it catches 90% of spikes.", "if-works-backwards", "The 90% looks among spikes. Which crowd does your question look among?"),
        yes("Much lower, because quiet moments are so common.", "How many false alarms come from 95 quiet moments?"),
        no("Exactly 50%, because it is either right or wrong.", "chance-means-half", "Either it will snow in the desert tomorrow or it won't. Is that 50%?"),
      ],
      hints: hints("How many rings come from spikes, and how many from quiet moments?", "Imagine 1000 moments. Count each kind of ring.", "A smoke detector that burnt toast sets off: most of its alarms are toast, because toast is common.", "This is a guess, so any answer lets you continue. In the lab, you will count the alarms."),
    },
    lab: {
      lab: "spike-alarm", goal: ["solved", 2],
      task: "The bars count the rings in 1000 moments: those set off by a real spike, and those set off by nothing. Meet the two requests.",
      hints: hints("Which crowd is much bigger: moments with a spike, or without?", "First bring the false alarms down one at a time. Then put them back and make spikes more common.", "If 1 in 1000 people has an illness, even a good test mostly rings for the healthy.", "First: False alarms 4%. Then False alarms 10%, and Moments with a spike 11 in 100."),
    },
    confront: { finding: "When it rang, a spike was there only 32% of the time. In 1000 moments, 45 rings were real and 95 were false. The same alarm became believable on a busier neuron.", ask: "What was missing from your assistant's 90%?" },
    explain: {
      ask: "What three things do you need to know before you believe an alarm?",
      keyIdeas: ["How common the thing is beforehand", "How often the alarm catches it", "How often it rings for nothing", "Then compare real rings with all rings"],
      sample: "I need to know how common spikes are, how many it catches, and how often it cries wolf. Then I count: of all the rings, how many were real? That share is what I should believe.",
    },
    name: {
      term: "Bayes' rule",
      meaning: "A rule for changing a belief when evidence arrives. The belief before is the [[prior]], and the belief after is the [[posterior]]. It is like adjusting a map as you walk. But you can throw a map away, and here the prior always has a say.",
      equation: {
        spoken: "The chance of a spike given a ring is the chance of a spike with a ring, divided by the chance of any ring.",
        numbers: "0.05 × 0.9 ÷ (0.05 × 0.9 + 0.95 × 0.1) = 0.045 ÷ 0.14 = 32%",
        parts: [{ show: "P(spike|ring)", means: "The posterior: the belief after a ring." }, "=", { show: "P(spike)", means: "The prior: how common spikes are.", lab: "Moments with a spike" }, "×", { show: "P(ring|spike)", means: "The likelihood: how often a spike rings the bell.", lab: "Spikes caught" }, "÷", { show: "P(ring)", means: "All rings together." }],
        code: "posterior = prior * hit / (prior * hit + (1 - prior) * false_alarm)",
      },
    },
    transfer: {
      prompt: "The alarm rings, and your belief in a spike rises from 5% to 32%. A second, separate alarm rings as well. What now?",
      options: [
        no("It stays at 32%, because you already used Bayes' rule.", "beliefs-are-final", "Is a second ring new evidence?"),
        yes("Use 32% as the new prior, and update again.", "Will it end above or below 50%?"),
        no("Add them: 32% plus 32% is 64%.", "beliefs-add", "What would four rings give? Can a chance pass 100%?"),
      ],
      hints: hints("What did you believe before the second ring?", "Yesterday's posterior is today's prior.", "One friend says the shop is shut, and then another. Each one shifts you from where you were.", "Start from 32%: 0.32 × 0.9 = 0.288 and 0.68 × 0.1 = 0.068. That gives 0.288 ÷ 0.356 = 81%."),
    },
    code: [
      {
        level: "arrange",
        task: "Count your way to the answer, in 1000 moments. First the spikes, then the real rings, then the false ones, then the share that is real.",
        starter: "",
        solution: "spikes = 1000 * 0.05\nreal = spikes * 0.9\nfalse = (1000 - spikes) * 0.1\nbelieve = real / (real + false)\nprint(believe)\n",
        tests: [{ name: "The answer is about 0.32", code: "assert abs(believe - 0.3214) < 0.001", ask: "Which line needs both kinds of ring to be counted already?" }],
        hints: hints("What do you need to know first?", "Every other line uses spikes, directly or not.", "For a bill: price, then tax, then total, then print.", "spikes, real, false, believe, print. Real and false can swap places."),
      },
      {
        level: "write",
        task: "Write a function called update(prior, hit, false_alarm) that returns the posterior. Then start from 0.05, update it twice for two rings, and store the result in belief. Use a hit rate of 0.9 and a false alarm rate of 0.1.",
        starter: "",
        solution: "def update(prior, hit, false_alarm):\n    real = prior * hit\n    false = (1 - prior) * false_alarm\n    return real / (real + false)\n\nbelief = update(0.05, 0.9, 0.1)\nbelief = update(belief, 0.9, 0.1)\nprint(belief)\n",
        tests: [
          { name: "One ring takes 5% to 32%", code: "assert abs(update(0.05, 0.9, 0.1) - 0.32142857) < 1e-6", ask: "Do you divide the real rings by all the rings?" },
          { name: "A useless alarm changes nothing", code: "assert abs(update(0.3, 0.5, 0.5) - 0.3) < 1e-9", ask: "If it rings as often for nothing as for spikes, should your belief move?" },
          { name: "Two rings take it to 81%", code: "assert abs(belief - 0.81) < 0.001", ask: "Did the second update start from the first one's result?" },
        ],
        hints: hints("How did the last program do it, without the 1000?", "real is prior * hit. false is (1 - prior) * false_alarm. Return real over their sum.", "def share(a, b): then return a / (a + b).", "Write the function with those three lines. Then belief = update(0.05, 0.9, 0.1), and belief = update(belief, 0.9, 0.1)."),
      },
    ],
    clue: ["d-bayes", "What you believe after evidence depends on how common the thing was before. That is Bayes' rule."],
  }),
];
