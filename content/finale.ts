import { ask, hints, no, project, yes } from "./build";

export const finale = project({
  id: "finale", title: "Left or right?", minutes: 90, nmaSource: [], figure: "finale",
  question: "Can you tell from its neurons which way the mouse will turn?",
  beats: [
    { kind: "scene", text: "This is the last page of your report, and it answers your own question from Case 3. You have a recording of 200 neurons: 100 trials to train on, and 400 sealed ones. If you would like a ready-made question, take one of these. How many neurons are enough? Does a curved model beat a straight one? Which trials fool the decoder? There is no answer that you are supposed to find." },
    { kind: "explain", recall: "3.R/e1", ask: "How would you word your question and your hypothesis today?", keyIdeas: ["It can be answered with this recording", "It names what I compare with what", "The hypothesis says what I expect, with a number if possible"], sample: "In Case 3, I asked whether 50 neurons can tell the choice. Now I know more, so I ask: do I need 50, or are 20 enough? My hypothesis: with 20 neurons, a decoder is at least as good on hidden trials as with 200." },
    { kind: "explain", recall: "3.R/e2", ask: "Which result would sink your hypothesis?", keyIdeas: ["A result that could really happen", "Written down before the test"], sample: "If 200 neurons do better than 20 on hidden trials, by more than luck could explain, I was mistaken. I write this down now, so that I can't talk my way out of it later." },
    {
      kind: "lab", lab: "first-look", goal: { metric: "solved", op: ">=", value: 3 },
      task: "Look at the 100 training trials before you build anything. The other 400 stay sealed. This recording was made by a computer, after the experiment of Steinmetz and colleagues.",
      hints: hints("What would you like to know about somebody else's data, before you trust it?", "How the choices are spread, what one neuron looks like, and how neurons differ.", "Before you cook with a stranger's spices, you open the jars and smell.", "First: the choices. Second: one neuron, number 3. Third: all neurons."),
    },
    { kind: "explain", ask: "Which three things did you notice in the data?", keyIdeas: ["Something about the choices", "Something about single neurons", "Something that could mislead a decoder, or me"], sample: "First, the mouse turned right on 58 of 100 trials, so a lazy guess is already better than a coin. Second, even the best neurons overlap a lot between left and right. Third, some neurons beyond the first few look special, and that may be chance, because I looked at 200 of them." },
    ask({
      prompt: "The mouse turns right on 57% of the hidden trials. Which score must your decoder beat?",
      options: [
        no("50%, like a coin.", "baseline-is-half", "What would somebody get who always says right?"),
        yes("57%, by always saying right.", "And by how much, so that luck can't explain it?"),
        no("100%. Otherwise it has failed.", "only-perfect-counts", "Is the mouse itself that predictable?"),
      ],
      hints: hints("What is the laziest guess that still does fairly well?", "Always name the more common side.", "In a desert, \"no rain tomorrow\" is right nearly every day, without any skill.", "Always saying right gets 57%. A decoder has to do better than that."),
    }),
    { kind: "explain", ask: "Which decoder will you use, with how many neurons, and why?", keyIdeas: ["Straight vote from Case 8: simple, and easy to read", "Components from Case 9: few numbers, but the largest pattern may not be the choice", "Small network from Case 10: can bend, and learns by heart more easily", "The reason fits my question"], sample: "I take the straight vote with 20 neurons. My question is about the number of neurons, so I want a simple decoder that I can read. With 100 trials, a network could learn too much by heart. Then I'll compare with 200 neurons, and nothing else." },
    {
      kind: "lab", lab: "final-test", goal: { metric: "tests", op: ">=", value: 1 },
      task: "Set your decoder and its neurons. The score on the training trials is there right away. When you are sure, open the hidden trials. Every look is counted, so make your choice first. Note down your result, and how far luck could move it.",
      hints: hints("Did you choose before you looked?", "Choose the decoder and the neurons that you named in the last step.", "An exam only counts if you haven't seen the questions before.", "Press \"Straight vote\", set 20 neurons, and press \"Open the hidden trials\". Any other choice is as good."),
    },
    { kind: "explain", ask: "What did your decoder get, and how sure can you be of it?", keyIdeas: ["My score on hidden trials, give or take", "The lazy guess, 57%", "How many times I opened the hidden trials", "Yes, no or can't tell: what it says about my hypothesis"], sample: "With 20 neurons, my decoder got 82%, give or take 4%. The lazy guess gets 57%. With 200 neurons, it got 75%. That is less, and more than luck would explain. I opened the hidden trials twice, as planned. So my hypothesis held up." },
    {
      kind: "lab", lab: "break-it", goal: { metric: "solved", op: ">=", value: 3 },
      task: "Set your decoder again, and now be your own worst critic. If the result is real, some of these attacks should destroy it, and others should only dent it. Before each one, say to yourself what you expect.",
      hints: hints("What should happen to the score, if the choices are shuffled?", "Nothing is left to learn, so it should fall to a guess.", "To test a chair, you sit on it, and then you wiggle.", "First: shuffle the choices. Second: take the best neurons away. Third: mistakes, by how sure it is."),
    },
    { kind: "explain", ask: "What survived your attacks, and what broke?", keyIdeas: ["With shuffled choices, the score falls to about a guess", "How much hangs on a few neurons", "On which trials it is mistaken, and whether it knows"], sample: "With shuffled choices, it was no better than a coin, so the score isn't an accident of my method. Without the 4 best neurons, it fell to about 76%, so a few cells matter, and none is everything. Most mistakes come when the decoder is unsure. Hard pictures were not harder for it." },
    {
      kind: "code", level: "fill", packages: ["numpy"],
      task: "Write your result the way a paper would. guesses and truth each hold 400 choices. Fill in the score: the share of trials where the two agree. The rest gives you the lazy guess, and how far luck could move the score.",
      starter: "import numpy as np\nrng = np.random.default_rng(42)\ntruth = (rng.random(400) < 0.57).astype(int)\nguesses = np.where(rng.random(400) < 0.8, truth, 1 - truth)\n\nscore = ___\nlazy = max(np.mean(truth), 1 - np.mean(truth))\nluck = 1.96 * np.sqrt(score * (1 - score) / len(truth))\nprint(f\"The decoder was right on {100 * score:.0f}% of 400 hidden trials, give or take {100 * luck:.0f}%.\")\nprint(f\"Always guessing the commoner side gets {100 * lazy:.0f}%.\")\n",
      solution: "import numpy as np\nrng = np.random.default_rng(42)\ntruth = (rng.random(400) < 0.57).astype(int)\nguesses = np.where(rng.random(400) < 0.8, truth, 1 - truth)\n\nscore = np.mean(guesses == truth)\nlazy = max(np.mean(truth), 1 - np.mean(truth))\nluck = 1.96 * np.sqrt(score * (1 - score) / len(truth))\nprint(f\"The decoder was right on {100 * score:.0f}% of 400 hidden trials, give or take {100 * luck:.0f}%.\")\nprint(f\"Always guessing the commoner side gets {100 * lazy:.0f}%.\")\n",
      notes: { "luck = 1.96 * np.sqrt(score * (1 - score) / len(truth))": "With many trials, a score stays within this distance about 95 times out of 100. The 1.96 comes from the bell curve." },
      tests: [
        { name: "The score is the share of trials where both agree", code: "import numpy as np\nassert abs(score - np.mean(guesses == truth)) < 1e-9 and 0.7 < score < 0.9", ask: "Which comparison gives True where two lists agree?" },
        { name: "Luck could move it by about 4%", code: "assert 0.03 < luck < 0.05", ask: "Is the score a share between 0 and 1?" },
      ],
      hints: hints("How do you compare two lists, place by place?", "guesses == truth gives True or False for each trial.", "The share of heads: np.mean(tosses == 1).", "The gap is np.mean(guesses == truth)"),
    },
    { kind: "explain", ask: "What is the answer to your question?", keyIdeas: ["One or two sentences that somebody at a bus stop could follow", "A number, and how sure I am of it", "It says so if the hypothesis failed, or if I can't tell"], sample: "From 20 neurons of this mouse, I can tell which way it will turn on about 8 of 10 trials. That is far better than always guessing the same side. More neurons didn't help, because 100 trials are too few to learn 200 votes." },
    { kind: "explain", ask: "What does your result not show?", keyIdeas: ["Whether these cells cause the choice", "Whether it holds for other mice, or for a real recording", "Which experiment would tell more"], sample: "It doesn't show that these neurons make the decision. They may only follow it. The data were made up by a computer, so a real mouse could surprise me. To learn more, I would switch the cells off on random trials, and see if the choice changes." },
    { kind: "clue", clueId: "finale-page", text: "I asked a question, tested it fairly, tried to break the answer, and said what it doesn't show." },
  ],
});

/** Mistaken answers that only the finale uses. */
export const finaleMisconceptions = {
  "baseline-is-half": { belief: "With two sides, guessing gets 50%.", tempting: "A coin does.", counterexample: "This mouse turns right on 57% of the hidden trials. Always saying right gets exactly that." },
  "only-perfect-counts": { belief: "A decoder that makes mistakes has failed.", tempting: "Science should be exact.", counterexample: "With equal pictures, the mouse itself goes left or right by chance. No decoder of the pictures could be perfect." },
};
