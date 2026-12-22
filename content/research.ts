import type { Project } from "../src/engine/research-schema";

/** The projects at research level. Their notebooks are made from research/src/ by tools/research/build.py. */
export const support: Project[] = [
  {
    file: "s1_statistics",
    title: "Statistics for grouped data",
    does: "Ten thousand choices from ten mice are not ten thousand separate facts. You measure how often the usual test is fooled, and learn three better ways.",
    canDo: ["Show how often a test gives a false alarm", "Compare whole animals, not single choices", "Plan how many animals an experiment needs"],
    first: "Track D of the Prep Course",
    data: "Real and simulated data",
  },
  {
    file: "s2_programming",
    title: "Code that other people can trust",
    does: "A short program has three hidden mistakes, and gives no warning. You repair it, test it, and save its history.",
    canDo: ["Test code on cases where you know the answer", "Make every number in a paper repeatable", "Keep the history of your work with a tool called Git"],
    first: "Track C of the Prep Course",
    data: "Real data",
  },
  {
    file: "s3_papers",
    title: "Read a paper, and write one",
    does: "You check whether reported numbers fit together, and find out what a result from a small study is worth. Then you write your own.",
    canDo: ["Find the gap between a claim and its evidence", "Spot numbers that can’t be right", "Answer a critic with a new test"],
    first: "Support unit 1",
    data: "Simulated data",
  },
];

/** One for each case, in order. */
export const caseProjects: Project[] = [
  {
    file: "c01_describing",
    title: "Describe a real recording",
    does: "You open a recording of hundreds of cells, decide which ones to trust, and find the brain areas that answer the pictures.",
    canDo: ["Check a recording that you have never seen", "Measure how irregular a cell is", "Compare brain areas fairly"],
    first: "Case 1",
    data: "Real data",
  },
  {
    file: "c02_choices",
    title: "Fit the choices of ten mice",
    does: "Several models could explain how a mouse chooses. You fit rival models to real choices, and let new days decide between them.",
    canDo: ["Fit a model of choices with your own code", "Check that the fit finds the truth when you know it", "Compare models fairly"],
    first: "Case 2, and support unit 1",
    data: "Real data",
  },
  {
    file: "c03_planning",
    title: "Write a plan that can fail",
    does: "You write down the whole analysis before you see the answer. Then you test the plan on made-up data, and open the real recording once.",
    canDo: ["Turn a question into a test with clear rules", "Measure how free choices create false alarms", "Run a locked plan on sealed data"],
    first: "Case 3, and support unit 1",
    data: "Real and simulated data",
  },
  {
    file: "c04_dynamics",
    title: "Test a model of deciding against its theory",
    does: "One famous model says that a decision is a noisy walk towards a finish line. You work out what it predicts, then ask whether mice agree.",
    canDo: ["Work out a model’s predictions on paper", "Find and correct the errors of a simulation", "Look for a prediction that could fail"],
    first: "Case 4, and support unit 1",
    data: "Real and simulated data",
  },
  {
    file: "c05_neurons",
    title: "From channels to a thousand neurons",
    does: "You build the model of a neuron that won a Nobel Prize. Then you connect a thousand simpler ones, and find out why they fire so irregularly.",
    canDo: ["Build a neuron from its channels", "Check a simulation against a formula", "Explain irregular firing in a network"],
    first: "Case 5, and derivatives (Track E)",
    data: "Simulated data",
  },
  {
    file: "c06_networks",
    title: "Predict when a network starts to swing",
    does: "A network can settle down, or swing up and down for ever. You predict the exact point where it changes, and then check.",
    canDo: ["Find the resting points of a network", "Predict its rhythm before you simulate it", "Say which findings depend on your numbers"],
    first: "Case 6, and matrices (Track F)",
    data: "Simulated data",
  },
  {
    file: "c07_signals",
    title: "Rhythms that are there, and rhythms that aren’t",
    does: "You measure the rhythms of a mouse’s brain while it runs and rests. Then you see how a filter can invent a rhythm from noise.",
    canDo: ["Tell a real rhythm from background", "Measure whether spikes follow a rhythm", "Choose a fair comparison"],
    first: "Case 7, and support unit 1",
    data: "Real data",
  },
  {
    file: "c08_decoding",
    title: "What does reading a choice show?",
    does: "You guess a mouse’s choice from hundreds of cells, moment by moment. Then you try to destroy your own result.",
    canDo: ["Write a decoder from its formula", "Test it without cheating by accident", "Separate the choice from the picture that led to it"],
    first: "Case 8, and support unit 1",
    data: "Real data",
  },
  {
    file: "c09_dimensions",
    title: "How many hidden patterns are real?",
    does: "Hundreds of cells may follow a few shared patterns. You count how many are more than noise, and see how easily a pretty picture misleads.",
    canDo: ["Find shared patterns with your own code", "Test how many are real", "Show that noise makes neat pictures too"],
    first: "Case 9, then Case 8 at research level",
    data: "Real data",
  },
  {
    file: "c10_networks",
    title: "Train networks, and open them up",
    does: "You work out how a network learns, and train some to read a real brain. Then you take one with a memory apart, to see how it decides.",
    canDo: ["Write the learning rule of a network yourself", "Train networks in PyTorch, a tool used in research", "Compare a network with a simpler rival fairly"],
    first: "Case 10, then Case 8 at research level",
    data: "Real and simulated data",
  },
  {
    file: "c11_comparing",
    title: "Does a network see like a brain?",
    does: "A mouse and a network see the same striped pictures. You score how alike they are, and find out what a high score is worth.",
    canDo: ["Compare two systems with different parts", "Work out the best score that is possible", "Test a claim against rivals that never learned"],
    first: "Case 11, then Case 10 at research level",
    data: "Real and simulated data",
  },
  {
    file: "c12_beliefs",
    title: "Is this mind using Bayes’ rule?",
    does: "You build a perfect guesser and its rivals. Then you find out what an experiment needs before it can tell them apart.",
    canDo: ["Predict the spread of answers, not only the middle", "Fit rival guessers to the same answers", "Test an experiment before running it"],
    first: "Case 12, then Case 2 at research level",
    data: "Simulated data",
  },
  {
    file: "c13_hidden_states",
    title: "Hidden states, from noise to the brain",
    does: "You write two classic tools that see through noise. Then you ask whether real brain cells switch between states.",
    canDo: ["Follow a hidden path through noise", "Find hidden states without being told them", "Test whether states exist, or came from the model"],
    first: "Case 13, then Case 12 at research level",
    data: "Real and simulated data",
  },
  {
    file: "c14_learning",
    title: "Learning models that you can trust",
    does: "Many studies fit models of learning to choices. You test which of the fitted numbers can be trusted.",
    canDo: ["Fit a learning model trial by trial", "Test whether you can recover the truth", "Show how a comparison of models can fail"],
    first: "Case 14, then Case 2 at research level",
    data: "Simulated data",
  },
  {
    file: "c15_causes",
    title: "What would prove a cause?",
    does: "You watch each method fail on data where you know the truth. Then you design an experiment that doesn’t.",
    canDo: ["Predict the error from a cause you left out", "Say what to hold steady, and what not to", "Analyse an experiment that switches cells off"],
    first: "Case 15, and support unit 1",
    data: "Real and simulated data",
  },
];

export const finaleProject: Project = {
  file: "finale_project",
  title: "Repeat a published result, then ask something new",
  does: "You start from the raw choices of ten mice, and try to get the same numbers as a famous study. Then you test a new question, and meet a trap that has caught many scientists.",
  canDo: ["Get published numbers from raw data", "Lock a plan, and stick to it", "Hand over work that others can check"],
  first: "Cases 3, 8 and 15 at research level, and all three support units",
  data: "Real data",
};

/** Questions that tell learners whether they are ready. */
export const readiness = [
  {
    ask: "A list has 3 rows and 200 columns in NumPy. What does taking the mean over axis 1 give you?",
    answer: "Three numbers, one for each row. If that was hard, go back to Track C.",
  },
  {
    ask: "You test your decoder on the same trials that it learned from. What is wrong with the score?",
    answer: "It is too good, because the decoder may have learned those trials by heart. If that was new, go back to Case 8.",
  },
  {
    ask: "The slope of a curve is zero at some point. What could that point be?",
    answer: "A peak, a dip, or a flat place in between. If that was hard, go back to Track E.",
  },
  {
    ask: "A test gives p = 0.03. Is there a 97% chance that your idea is right?",
    answer: "No. It says that data like yours would be rare if nothing were going on. If that was new, go back to Track D.",
  },
];
