import { ask, hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c03-1", title: "Is this a question or a topic?", minutes: 20, nmaSource: ["W2D1_T1"], needsLessons: ["A5"],
    question: "Is this a question or a topic?",
    scene: "You sit in a train at the station. The train beside you pulls out, and for a moment you are sure that you are the one moving. Your assistant is thrilled. \"Our next project! How does the brain perceive motion?\" They have already ordered a scanner. You wonder what the scanner should look for.",
    predict: {
      prompt: "Which of these could you answer with an experiment next week?",
      options: [
        no("How does the brain perceive motion?", "bigger-is-better", "What would you measure on Monday morning?"),
        yes("Do people feel the illusion more often, the longer the train fills their view?", "Which result would prove it mistaken?"),
        no("Why is the train illusion so interesting?", "interest-is-question", "Could two people settle that by looking at data?"),
      ],
      hints: hints("Which one tells you what to do, and what to count?", "Look for something you can change, and something you can measure.", "\"How does cooking work?\" is a topic. \"Do potatoes boil faster with a lid?\" is a question.", "This is a guess, so any answer lets you continue. In the lab, you will repair a vague question."),
    },
    lab: {
      lab: "mend-question", goal: ["solved", 3],
      task: "Your assistant's claim is too vague to test. Swap its parts, one at a time. The three words under it tell you what an experiment would need.",
      hints: hints("Could you ever find out that the claim is mistaken?", "First a thing to change, then a thing to count, then a condition and a result that would sink it.", "\"Tea is good for you, somehow\" can't fail. \"Two cups a day lower blood pressure\" can.", "First: seeing the next train move. Second: key presses. Third: the length of the view, and presses equally often with a short view."),
    },
    confront: { finding: "The vague claim could not be changed, counted or proved wrong. With three swaps, it became a claim that one short experiment could sink.", ask: "Is a claim that can be sunk weaker, or stronger?" },
    explain: {
      ask: "What turns a topic into a question that science can answer? Why should you say in advance what would prove you wrong?",
      keyIdeas: ["Something you can change", "Something you can measure", "A prediction that could turn out false", "Saying it in advance stops you from explaining away any result"],
      sample: "A topic is an area, like motion. A question names what I change and what I count. And I should know beforehand which result would sink my idea. If I decide that afterwards, I can always find an excuse, and then the experiment tells me nothing.",
    },
    name: {
      term: "Testable hypothesis",
      meaning: "A claim that says what should happen, and so what should not. In daily life, a hypothesis is a hunch. In science, it sticks its neck out. It is like a bet with a referee. But a bet you win doesn't prove your reason was right. The next test may still sink it.",
    },
    transfer: {
      prompt: "\"Tired mice make worse decisions.\" What does this claim need most, before you can test it?",
      options: [
        no("More mice.", "more-data-first", "What would you do with them on the first day?"),
        yes("What counts as tired, and what counts as worse.", "How would you measure each of the two?"),
        no("A bigger question, about sleep in all animals.", "bigger-is-better", "Would that be easier to test, or harder?"),
      ],
      hints: hints("Could two labs test this claim and mean different things?", "Two of its words have no number behind them yet.", "\"Big dogs bark a lot\" needs a size in kilos, and barks per hour.", "Say how tiredness and bad decisions are measured. For example: hours awake, and the share of mistakes."),
    },
    clue: ["c3-question", "A good question says what would prove it wrong. It names what to change and what to measure."],
  }),
  lesson({
    id: "c03-2", title: "What must the model include?", minutes: 20, nmaSource: ["W2D1_T1"], needsLessons: ["D5", "G4"],
    question: "What must the model include?",
    scene: "Now you want a model of the train illusion. Your assistant brings a cart full of ingredients: eyes, balance organ, noise, the colour of the seats, and \"all eighty-six billion neurons, to be safe\". The cart doesn't fit through the door.",
    predict: {
      prompt: "Which model of the illusion would teach you the most?",
      options: [
        no("One that includes everything we know about the brain.", "realistic-is-better", "If it behaves like a person, how will you know which part did it?"),
        yes("The smallest one that still gets the illusion right.", "How will you notice that it is too small?"),
        no("One that anybody can draw in ten seconds.", "simplest-wins", "What if it can't produce the illusion at all?"),
      ],
      hints: hints("What is a model for?", "You want to find out which ingredient does the work.", "A city map leaves out every tree. That is why you can read it.", "This is a guess, so any answer lets you continue. In the lab, you will add and remove ingredients."),
    },
    lab: {
      lab: "train-ingredients", goal: ["solved", 3],
      task: "The purple bars show how often people feel that they move, in three scenes: 1, the next train leaves. 2, your own train leaves. 3, you sit still with your eyes shut. The other bars show your model. Choose its ingredients.",
      hints: hints("What does each ingredient change in the picture?", "Eyes alone say \"moving\" every time. The balance organ disagrees when only the view moves. Noise makes answers vary.", "For a soup you need water, salt and heat. The colour of the pot can stay out.", "First: eyes only. Second: eyes, balance organ and noise. Third: everything in."),
    },
    confront: { finding: "Eyes, balance organ and noise together came within 5 points of real people. Adding seat colour and every neuron changed nothing at all.", ask: "What would you have learned from a model with everything in it from the start?" },
    explain: {
      ask: "How do you decide what goes into a model and what stays out? What do you owe the reader when you leave something out?",
      keyIdeas: ["Start from the question, not from the brain", "Keep what changes the answer", "Leave out what makes no difference to it", "Say what you left out, and why"],
      sample: "I start with my question and add an ingredient only if the model fails without it. If taking it out changes nothing, it can stay out. But I have to tell the reader what is missing, because it might matter for another question.",
    },
    name: {
      term: "Abstraction",
      meaning: "Leaving things out on purpose, so that you can see what matters for your question. A map does it: a metro map drops the streets. But a map maker can go and look at the city. For a brain, nobody has the full city plan. So an abstraction is also a bet that what you left out doesn't matter.",
    },
    transfer: {
      prompt: "You model how a mouse picks left or right from two pictures. Which ingredient would you leave out first?",
      options: [
        no("How strong each picture is.", "cut-the-cause", "Would the choice still depend on the pictures?"),
        yes("The exact shape of the mouse's ears.", "For which question would the ears matter?"),
        no("Chance, because real mice know what they want.", "noise-is-optional", "Do mice choose the same side every time for one pair of pictures?"),
      ],
      hints: hints("Which one could you remove without changing the answer?", "Try each: would the model still tell left from right as mice do?", "In the train model, the seat colour could go, and noise couldn't.", "The ears. For a question about hearing, that would be a poor choice."),
    },
    clue: ["c3-model", "A model leaves things out on purpose. Keep what changes the answer, and say what you left out."],
  }),
  lesson({
    id: "c03-3", title: "When is the model good enough?", minutes: 20, nmaSource: ["W2D1_T1"], needsLessons: ["D6", "G4"],
    question: "When is the model good enough?",
    scene: "The first decoder is ready. It reads the mouse's neurons and guesses the turn, and it is right on 64% of the trials. \"Success!\" says your assistant. \"We said we wanted it to work, and it works.\" You look for the place in the plan where it says what \"work\" means. There isn't one.",
    predict: {
      prompt: "When should the team decide which score counts as good?",
      options: [
        no("Once the score is known, so that the bar is realistic.", "bar-after", "Could the model ever fail, if you do it that way?"),
        yes("Before anybody sees the score.", "What would you need to know to set it?"),
        no("Never. A higher score is better, and that is enough.", "score-alone", "Is 64% high, if a lazy guess gets 63%?"),
      ],
      hints: hints("Who is easier to please: you today, or you after months of work?", "A bar that moves to wherever the ball lands can't be missed.", "Draw the target first, and then throw the dart.", "This is a guess, so any answer lets you continue. In the lab, you will compare one score with three bars."),
    },
    lab: {
      lab: "set-the-bar", goal: ["solved", 3],
      task: "The dot is the decoder's score, and the line through it shows where its true score may lie. The dashed line is the bar. Change the bar, and the number of test trials.",
      hints: hints("Does the whole range lie above the bar?", "More trials make the range narrower. A higher bar asks for a narrower range.", "Beating a snail is easy to prove. Beating a hare by a nose needs many races.", "First: the coin and 50 trials. Second: always right and 250 trials. Third: the mouse itself."),
    },
    confront: { finding: "The same 64% beat a coin after 50 trials. It needed 250 to beat a rival that always says \"right\". And the mouse agrees with itself only 75% of the time.", ask: "What does \"64% right\" tell a reader who doesn't know the bar?" },
    explain: {
      ask: "What should a plan say about success, before the work begins? Why isn't a score on its own enough?",
      keyIdeas: ["Choose the bar before you see the result", "Compare with the best lazy rival, not with nothing", "Know the ceiling, because behaviour is noisy", "Decide how much data the comparison needs"],
      sample: "A score means nothing until I know what a lazy guess would get and what the best possible score is. I write both down first, with the number of trials I need. If I choose the bar afterwards, I will choose one that I have already cleared.",
    },
    name: {
      term: "Baseline",
      meaning: "The score of a simple rival that your model has to beat. The highest score the noise allows is called the [[noise ceiling]]. Together they are like the floor and the roof of a room: a score says little until you see both. But a roof is easy to measure. A noise ceiling is itself an estimate, and it needs repeated trials.",
    },
    transfer: {
      prompt: "A test spots a rare illness with \"99% accuracy\". One person in 100 has the illness. What do you ask first?",
      options: [
        no("Can we get it to 100%?", "score-alone", "What if it never finds a single ill person?"),
        yes("What would a test score that always says \"healthy\"?", "So what should the test be compared with?"),
        no("Nothing. 99% is excellent.", "score-alone", "How would you reach 99% without looking at anybody?"),
      ],
      hints: hints("What is the lazy rival here?", "Ninety-nine of 100 people are healthy.", "If it rains one day in 100, \"no rain\" is right 99 times.", "Always saying \"healthy\" is right 99% of the time too. So the baseline is 99%."),
    },
    clue: ["c3-bar", "Set the bar before you see the score. Compare with a lazy rival below, and with the noise ceiling above."],
  }),
];

export const c03 = {
  number: 3,
  lessons,
  board: {
    track: "3",
    title: "What exactly are we asking?",
    intro: "The team is about to vote on its next project. The plan reads: \"How does the brain work? We will model all of it.\" The plan needs three repairs. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x3-big", text: "The bigger the question, the better the science." },
      { id: "x3-real", text: "The more realistic a model is, the more useful it is." },
    ],
    blanks: [
      { id: "b1", prompt: "What is missing from the question?", answer: "c3-question", ask: "Which card lets a claim fail?" },
      { id: "b2", prompt: "What should the model do with all those details?", answer: "c3-model", ask: "Which card is about leaving out?" },
      { id: "b3", prompt: "How will the team know whether it worked?", answer: "c3-bar", ask: "Which card talks about a score?" },
    ],
    solved: "The team now has a question that can fail, a model that fits through the door, and a bar to clear. Next, you write the question that you will answer in the finale.",
  },
  report: project({
    id: "c03-report", title: "My own question about the mouse", minutes: 20, figure: "c03",
    question: "What do you want to know about the mouse's choice?",
    beats: [
      { kind: "scene", text: "This page is the start of your final project. The mouse sees two pictures, turns a wheel left or right, and gets water if it chose the stronger picture. Hundreds of its neurons were recorded meanwhile. Write one question of your own about that. You will come back to it at the very end of the course." },
      ask({
        prompt: "Which of these is ready to be your question?",
        options: [
          no("What do neurons do during a decision?", "bigger-is-better", "What would you count?"),
          yes("Can 50 neurons predict the choice better than guessing the commoner side?", "Which result would prove it mistaken?"),
          no("Is the mouse clever?", "interest-is-question", "How would two people agree on the answer?"),
        ],
        hints: hints("Which one could fail?", "Look for a number, and for something to compare it with.", "\"Do ten eggs weigh more than half a kilo?\" can be answered with a scale.", "The one about 50 neurons. It says what to measure and what to beat."),
      }),
      { kind: "explain", ask: "What is your question about the mouse, and what is your hypothesis?", keyIdeas: ["It names something to change or compare", "It names something to measure", "The hypothesis says what you expect"], sample: "Question: can the activity of 50 neurons tell us which way the mouse will turn? Hypothesis: yes, a decoder that uses 50 neurons will be right more often than one that always guesses the commoner side." },
      { kind: "explain", ask: "Which result would change your mind? And what will you leave out for now?", keyIdeas: ["A result that would sink the hypothesis, named in advance", "Something left out on purpose, with a reason"], sample: "If the decoder does no better than guessing on trials it has not seen, I was mistaken. I leave out the exact timing of the spikes for now, because counting them is simpler and may be enough." },
      { kind: "clue", clueId: "c3-page", text: "I have a question about the mouse, a hypothesis, and a result that would change my mind." },
    ],
  }),
  misconceptions: {
    "bar-after": { belief: "You can decide what counts as success once you know the result.", tempting: "Only then do you know what is possible.", counterexample: "A bar chosen afterwards can always be cleared." },
    "score-alone": { belief: "A high score speaks for itself.", tempting: "99% sounds excellent.", counterexample: "Always saying \"healthy\" is right 99% of the time, and finds nobody." },
    "bigger-is-better": { belief: "A bigger question is a better one.", tempting: "Big questions are why we do science.", counterexample: "Nobody could say what to measure for \"How does the brain perceive motion?\"" },
    "interest-is-question": { belief: "Anything interesting is a research question.", tempting: "Curiosity is where it starts.", counterexample: "\"Is it interesting?\" can't be settled by data." },
    "more-data-first": { belief: "Collect the data first, and find the question later.", tempting: "Data is always useful.", counterexample: "Without saying what \"tired\" means, more mice don't help." },
    "realistic-is-better": { belief: "A more realistic model is always more useful.", tempting: "The brain is complicated.", counterexample: "Seat colour and every neuron changed nothing in the train model." },
    "simplest-wins": { belief: "The simplest model is the best one.", tempting: "It is the easiest to understand.", counterexample: "With the eyes alone, the model felt the illusion every time, unlike people." },
    "cut-the-cause": { belief: "You can leave out anything.", tempting: "Leaving things out was praised.", counterexample: "Without the pictures, there is no choice left to explain." },
    "noise-is-optional": { belief: "Noise is dirt that a good model leaves out.", tempting: "It makes the picture untidy.", counterexample: "Without noise, the model could not differ from one time to the next, as people do." },
  },
  words: {
    baseline: "The score of a simple rival that a model has to beat.",
    "noise ceiling": "The highest score that the noise in the data allows any model to reach.",
    "testable hypothesis": "A claim that says what should happen, and which result would prove it wrong.",
    abstraction: "Leaving things out on purpose, to see what matters for your question.",
  },
};
