import { ask, hints, no, project, yes } from "../build";

const STEP = `def step(v, push):
    return v + (-(v + 70) + push) / 20
`;
const SIMULATE = `import numpy as np

${STEP}
def simulate(push, noise, seed):
    rng = np.random.default_rng(seed)
    v = -70
    volts = []
    spikes = []
    for t in range(1000):
        v = step(v, push + noise * rng.normal())
        if v >= -50:
            spikes.append(t)
            v = -70
        volts.append(v)
    return volts, spikes
`;
const DESCRIBE = `${SIMULATE}
import matplotlib.pyplot as plt

volts, spikes = simulate(18, 30, 1)
rate = len(spikes)
waits = np.diff(spikes)
irregular = waits.std() / waits.mean()
plt.plot(volts)
plt.show()
plt.hist(waits)
plt.show()
`;
const ESTIMATE = `${DESCRIBE}
counts = np.array([len(simulate(18, 30, s)[1]) for s in range(40)])
rates = np.arange(1, 60, 0.1)
fit = [np.sum(counts * np.log(r) - r) for r in rates]
best = rates[np.argmax(fit)]
unsure = counts.std() / np.sqrt(len(counts))
print(best, unsure)
`;
const JOIN = `${ESTIMATE}
def settles(W):
    return np.abs(np.linalg.eigvals(W)).max() < 1

def join(W, push, steps):
    a = np.zeros(2)
    for i in range(steps):
        a = push + W @ a
    return a
`;
const LINE = `${JOIN}
pushes = np.arange(22, 42)
y = np.array([len(simulate(p, 20, p)[1]) for p in pushes])
x = (pushes - 32) / 10
w = 0
b = 0
for i in range(500):
    miss = w * x[::2] + b - y[::2]
    w = w - 0.1 * 2 * np.mean(miss * x[::2])
    b = b - 0.1 * 2 * np.mean(miss)
test_error = np.mean((w * x[1::2] + b - y[1::2]) ** 2)
print(w, b, test_error)
`;

/** The Qualifying Case: a neuron from an empty page, using every track. */
export const qualifying = project({
  id: "qualifying", title: "Build a neuron from an empty page", minutes: 90, figure: "qualifying",
  question: "Can you build a working neuron from an empty page?",
  needsLessons: ["A2", "C8", "C11", "C7", "D8", "E7", "F10", "G2"],
  beats: [
    { kind: "scene", text: "This is where the Prep Course comes together. In six steps, you write a neuron, describe it, connect it and let a machine learn from it. Your program grows from step to step, and you can stop and come back. Every step has a check, and the usual four hints. Your assistant watches the empty page. \"I'll fetch some tea,\" they say. \"This may take a while.\"" },
    {
      kind: "explain",
      ask: "Before any code: explain your neuron to someone who has never seen one. What do the rest, the leak, the push, the threshold and the reset do?",
      keyIdeas: ["Rest: the voltage it goes back to, about −70 millivolts", "Leak and push: one pulls it back to rest, the other drives it up", "Threshold: reaching it sets off a spike", "Reset: after a spike, it starts again from below"],
      sample: "Left alone, the cell sits at its resting voltage. A push drives the voltage up, and the leak pulls it back towards rest. If it reaches the threshold, the cell fires a spike. Then the voltage drops back to the start, and it all begins again.",
    },
    {
      kind: "code", level: "write",
      task: "Step 1. Write one millisecond of a cell's life: a function step(v, push) that returns the new voltage. The voltage changes by (−(v + 70) + push) / 20. The −(v + 70) is the leak, and 20 is the time constant in milliseconds.",
      starter: "", solution: STEP,
      tests: [
        { name: "At rest with no push, nothing changes", code: "assert step(-70, 0) == -70", ask: "What does the leak do at −70?" },
        { name: "A push of 20 lifts it by 1", code: "assert abs(step(-70, 20) + 69) < 1e-9", ask: "Did you add the change to the old voltage?" },
        { name: "Above rest, it leaks back down", code: "assert abs(step(-50, 0) + 51) < 1e-9", ask: "Is there a minus sign in front of the bracket?" },
      ],
      hints: hints("What is the new voltage made of?", "The old voltage, plus the change.", "For a cup of tea in a room of 20 degrees: return tea + (-(tea - 20)) / 10.", "def step(v, push): and then return v + (-(v + 70) + push) / 20"),
    },
    {
      kind: "code", level: "write", carry: true, packages: ["numpy"],
      task: "Step 2. Write simulate(push, noise, seed). Make rng from the seed and start at −70. Then run 1000 steps, each with the push plus noise * rng.normal(). At −50 or above, add the time to spikes and go back to −70. Collect every voltage in volts. Return volts, spikes.",
      starter: STEP, solution: SIMULATE,
      tests: [
        { name: "It returns 1000 voltages", code: "assert len(simulate(10, 0, 1)[0]) == 1000", ask: "Do you add the voltage to volts in every step?" },
        { name: "A push of 10 is too weak for a spike", code: "assert len(simulate(10, 0, 1)[1]) == 0", ask: "Do you compare the voltage with −50?" },
        { name: "A push of 25 gives a steady rhythm", code: "import numpy as np\ns = simulate(25, 0, 1)[1]\nassert 25 <= len(s) <= 35 and len(set(np.diff(s))) == 1", ask: "Does the voltage go back to −70 after every spike?" },
        { name: "Noise makes the rhythm irregular", code: "import numpy as np\ns = simulate(18, 30, 1)[1]\nassert len(s) > 3 and np.diff(s).std() > 0", ask: "Is there a new random number in every step?" },
        { name: "The same seed gives the same run", code: "assert simulate(18, 30, 3) == simulate(18, 30, 3)", ask: "Do you make rng from the seed, inside the function?" },
      ],
      hints: hints("What happens once, and what happens 1000 times?", "Before the loop: rng, v and two empty lists. In the loop: a step, a check for a spike, and a note of the voltage.", "The loop of lesson C8 has the same shape: update, compare, record.", "rng = np.random.default_rng(seed). In the loop: v = step(v, push + noise * rng.normal()), then if v >= -50: spikes.append(t) and v = -70. Then volts.append(v)."),
    },
    {
      kind: "code", level: "write", carry: true, packages: ["numpy", "matplotlib"],
      task: "Step 3. Describe your cell. Run simulate(18, 30, 1), which is one second. Store the number of spikes in rate, and the waits between them in waits. Store the waits' standard deviation divided by their mean in irregular. Then plot the voltage, and a histogram of the waits.",
      starter: SIMULATE, solution: DESCRIBE,
      tests: [
        { name: "rate counts the spikes", code: "assert rate == len(simulate(18, 30, 1)[1])", ask: "Which of the two results of simulate holds the spikes?" },
        { name: "waits holds the gaps", code: "import numpy as np\nassert np.array_equal(waits, np.diff(simulate(18, 30, 1)[1]))", ask: "Which NumPy tool gives the gaps between neighbours?" },
        { name: "irregular compares spread with size", code: "import numpy as np\nassert abs(irregular - np.std(waits) / np.mean(waits)) < 1e-9", ask: "What do you divide by what?" },
      ],
      hints: hints("Which tools did Track D use for spread and centre?", "np.diff for the waits, then .std() and .mean().", "For a list x: np.diff(x).mean() is the average gap.", "volts, spikes = simulate(18, 30, 1). rate = len(spikes). waits = np.diff(spikes). irregular = waits.std() / waits.mean(). For the plots: plt.plot(volts), plt.show(), plt.hist(waits), plt.show()."),
    },
    {
      kind: "code", level: "write", carry: true, packages: ["numpy", "matplotlib"],
      task: "Step 4. Which rate explains 40 runs best? Put the spike counts of simulate(18, 30, s) for s from 0 to 39 in an array counts. For every r in np.arange(1, 60, 0.1), the log-likelihood is the sum of counts * np.log(r) − r. Store the best r in best. Store the counts' standard deviation divided by the root of 40 in unsure.",
      starter: DESCRIBE, solution: ESTIMATE,
      tests: [
        { name: "counts holds 40 runs", code: "assert len(counts) == 40 and counts[3] == len(simulate(18, 30, 3)[1])", ask: "Does every run use its own seed?" },
        { name: "best is the most likely rate", code: "import numpy as np\nassert abs(best - np.mean(counts)) < 0.11", ask: "Which NumPy tool tells you the place of the largest value?" },
        { name: "unsure says how far off it may be", code: "import numpy as np\nassert abs(unsure - np.std(counts) / np.sqrt(40)) < 1e-9", ask: "Did you divide by the root of the number of runs?" },
      ],
      hints: hints("What do you try, and how do you choose?", "One log-likelihood for each rate, in a list. Then the rate at the place of the largest one.", "For guesses g and scores s: g[np.argmax(s)].", "fit = [np.sum(counts * np.log(r) - r) for r in rates]. best = rates[np.argmax(fit)]. unsure = counts.std() / np.sqrt(len(counts))."),
    },
    ask({
      prompt: "Now you join two cells. Each hears the other through the weight 1.2, and nothing else holds them back. What will their activity do, step after step?",
      options: [
        no("Settle, because they balance each other.", "links-balance", "Does either of them ever pull the other down?"),
        yes("Grow without end.", "Which weight would let it settle instead?"),
        no("Die away, because nobody adds input.", "loops-die", "What happens to 1 when it is multiplied by 1.2, again and again?"),
      ],
      hints: hints("Which number tells you how a loop ends?", "Look at the largest eigenvalue of the table with 1.2 off the diagonal.", "With 0.5 in place of 1.2, each round halves the activity.", "The eigenvalues are 1.2 and −1.2. That is above 1 in size, so the activity grows without end."),
    }),
    {
      kind: "code", level: "write", carry: true, packages: ["numpy", "matplotlib"],
      task: "Step 5. Join two cells with a table W. Write settles(W): it returns True if the largest eigenvalue is below 1 in size. Then write join(W, push, steps). It starts from a = np.zeros(2), and repeats a = push + W @ a. It returns a.",
      starter: ESTIMATE, solution: JOIN,
      tests: [
        { name: "settles tells the two fates apart", code: "import numpy as np\nassert settles(np.array([[0, 0.5], [0.5, 0]])) and not settles(np.array([[0, 1.2], [1.2, 0]]))", ask: "Did you take the size of each eigenvalue, without its sign?" },
        { name: "It notices a loop that grows while it turns", code: "import numpy as np\nassert not settles(np.array([[0, -1.2], [1.2, 0]]))", ask: "np.abs works for these eigenvalues too. Did you take it before .max()?" },
        { name: "join ends where the two cells balance", code: "import numpy as np\nW = np.array([[0, 0.5], [-0.4, 0]])\nassert np.allclose(join(W, np.array([4.0, 6.0]), 200), np.linalg.solve(np.eye(2) - W, [4.0, 6.0]))", ask: "Is the push added again in every step?" },
      ],
      hints: hints("Which tool of lesson F10 gives the eigenvalues?", "np.linalg.eigvals(W). Then np.abs, then .max().", "For any table M: np.abs(np.linalg.eigvals(M)).max().", "def settles(W): return np.abs(np.linalg.eigvals(W)).max() < 1. In join: a = np.zeros(2), then a = push + W @ a in a loop, then return a."),
    },
    {
      kind: "code", level: "write", carry: true, packages: ["numpy", "matplotlib"],
      task: "Step 6. Let a machine learn how push becomes rate. Type the three lines in the third hint to get x and y. Learn a weight w and a bias b by gradient descent, on every second point: x[::2] and y[::2]. Start both at 0 and take 500 steps of 0.1. Store the mean squared error on the unseen points, x[1::2], in test_error.",
      starter: JOIN, solution: LINE,
      tests: [
        { name: "x and y hold 20 measurements", code: "assert len(x) == 20 and len(y) == 20 and y[-1] > y[0]", ask: "Did you copy the three lines from the third hint?" },
        { name: "w and b are the best line", code: "import numpy as np\nassert np.allclose([w, b], np.polyfit(x[::2], y[::2], 1), atol=0.05)", ask: "Does each step change both w and b, using the same misses?" },
        { name: "test_error comes from the unseen points", code: "import numpy as np\nassert abs(test_error - np.mean((w * x[1::2] + b - y[1::2]) ** 2)) < 1e-9", ask: "Which slice holds the points that were not used for learning?" },
      ],
      hints: hints("What does the slope of the error look like for w, and for b?", "miss = w * x + b - y. The slope for w is 2 * np.mean(miss * x). For b it is 2 * np.mean(miss).", "pushes = np.arange(22, 42)\ny = np.array([len(simulate(p, 20, p)[1]) for p in pushes])\nx = (pushes - 32) / 10", "In a loop of 500: work out miss from x[::2] and y[::2]. Then w = w - 0.1 * 2 * np.mean(miss * x[::2]) and b = b - 0.1 * 2 * np.mean(miss). After it, test_error uses x[1::2] and y[1::2]."),
    },
    {
      kind: "explain",
      ask: "Sum up what you built for your Case Report. How fast does your neuron fire, how sure are you, and what does it leave out?",
      keyIdeas: ["It fires around 10 to 20 times a second at this push, give or take a little", "More runs would make the estimate surer", "Its real rate depends on the push and the noise you chose", "It leaves out dendrites, chemistry and changing connections"],
      sample: "With a push of 18 and a noise of 30, my neuron fires at an irregular rhythm. I estimated its rate from 40 runs, so I know it to within a spike or less. It is a sketch: it has no dendrites, no chemistry and no learning. It matches some things that real neurons do, which doesn't prove that they work this way.",
    },
    { kind: "clue", clueId: "q-neuron", text: "I built a neuron from an empty page: it leaks, fires, joins others, and a machine can learn its rule." },
  ],
});
