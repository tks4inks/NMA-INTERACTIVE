import { hints, lesson, no, project, yes } from "../build";

const lessons = [
  lesson({
    id: "c07-1", title: "How often must you look?", minutes: 20, nmaSource: ["W2D2_T1"], needsLessons: ["B6", "C9"],
    question: "How often must you look?",
    scene: "You film a spinning wheel. In the film, it turns slowly backwards. \"A new law of physics!\" shouts your assistant. The person who runs the workshop shakes their head. The wheel never turned backwards. Your camera takes only a few pictures a second, and the wheel is fast.",
    predict: {
      prompt: "A wheel turns 9 times a second. Your camera takes 9 pictures a second. What does the film show?",
      options: [
        no("The wheel turning 9 times a second.", "samples-show-truth", "Where is the wheel, each time the camera looks?"),
        yes("A wheel that stands still.", "And with 10 pictures a second?"),
        no("A blur.", "speed-is-blur", "What if each picture is perfectly sharp?"),
      ],
      hints: hints("Where is a spot on the wheel, after one full turn?", "Back in the same place. And that is when the next picture is taken.", "Look at a clock once every 12 hours, and its hands never seem to move.", "This is a guess, so any answer lets you continue. In the lab, you will change the camera."),
    },
    lab: {
      lab: "film-the-wheel", goal: ["solved", 3],
      task: "The pale wave is a spot on the wheel, going up and down as it turns. The dots are your pictures. The strong line is what you would believe, if you had only the dots.",
      hints: hints("What lies between two pictures?", "The film can't tell. It shows the slowest motion that fits all the dots.", "If you check on a child once an hour, you miss every trip to the biscuit tin.", "First: 9 pictures. Second: 10. Third: 19."),
    },
    confront: { finding: "With 9 pictures a second, the wheel stood still. With 10, it crept backwards. Only from 19 on did the film show the truth.", ask: "Could you have noticed the mistake from the film alone?" },
    explain: {
      ask: "How can perfect measurements show something that never happened? How often do you have to look?",
      keyIdeas: ["Between two looks, anything can happen", "Many motions fit the same dots", "We see the slowest one", "You need more than two looks for each cycle"],
      sample: "Every picture was right. But between two pictures, the wheel had nearly gone round once, and the film can't show that. So I believe in a slow motion that isn't there. To be safe, I must look more than twice in each turn.",
    },
    name: {
      term: "Aliasing",
      meaning: "A fast rhythm that looks like a slow one, because it was measured too rarely. Half the [[sampling rate]] is the fastest rhythm you can trust. It's called the Nyquist frequency. An alias is a false name: the fast wave travels under a slow one's. But a person with a false name can be asked. From the samples alone, nobody can tell.",
      equation: {
        spoken: "The sampling rate must be more than twice the fastest frequency in the signal.",
        numbers: "For 9 turns a second: more than 18 pictures a second",
        parts: [{ show: "f_s", means: "The sampling rate: looks per second.", lab: "Pictures a second" }, "> 2 ×", { show: "f_max", means: "The fastest rhythm in the signal, in cycles per second." }],
        code: "fs > 2 * f_max",
      },
    },
    transfer: {
      prompt: "You record a brain wave 100 times a second, and see a slow wave of 5 a second. Could it be something else?",
      options: [
        no("No. 100 a second is a lot.", "many-is-enough", "What would a wave of 95 a second look like in your samples?"),
        yes("Yes, a fast wave of 95 or 105 a second.", "How would you find out?"),
        no("Yes, a slower wave of 1 a second.", "samples-show-truth", "Can looking too rarely make something seem faster than it is, below the limit?"),
      ],
      hints: hints("What is the fastest wave that you can trust here?", "Half of 100, so 50 a second. Faster ones come back in disguise.", "9 turns at 10 pictures looked like 1 turn, because 10 − 9 = 1.", "100 − 95 = 5. That is why recording machines filter out fast waves before they sample."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "Write sample(f, fs), which measures a sine wave for one second. Make the times with np.arange(0, 1, 1 / fs), and return np.sin(2 * np.pi * f * t). Then store sample(9, 10) in fast and −sample(1, 10) in slow. Compare them.",
      starter: "import numpy as np\n",
      solution: "import numpy as np\n\ndef sample(f, fs):\n    t = np.arange(0, 1, 1 / fs)\n    return np.sin(2 * np.pi * f * t)\n\nfast = sample(9, 10)\nslow = -sample(1, 10)\nprint(np.round(fast, 3))\nprint(np.round(slow, 3))\n",
      tests: [
        { name: "sample takes fs values in one second", code: "assert len(sample(3, 50)) == 50", ask: "Is the gap between two times 1 / fs?" },
        { name: "The fast wave hides behind a slow one", code: "import numpy as np\nassert np.allclose(fast, slow, atol=1e-6) and np.std(fast) > 0.5", ask: "Do you have both waves, and a minus before the slow one?" },
      ],
      hints: hints("Which two things does the function need?", "The times at which it looks, and the value of the wave at those times.", "For a cosine: t = np.arange(0, 1, 1 / fs), then return np.cos(2 * np.pi * f * t).", "Inside: t = np.arange(0, 1, 1 / fs) and return np.sin(2 * np.pi * f * t). Then fast = sample(9, 10) and slow = -sample(1, 10)."),
    }],
    clue: ["c7-look", "Looking too rarely invents patterns that aren't there. Look more than twice in each cycle."],
  }),
  lesson({
    id: "c07-2", title: "Which notes are in this chord?", minutes: 25, nmaSource: ["W2D2_T2"], needsLessons: ["F2", "F4"],
    question: "Which notes are in this chord?",
    scene: "A brain recording wiggles across your screen: up, down, up a bit, far down. \"That's no pattern, that's a mess,\" says your assistant. In the next room, somebody plays three notes on a piano at once. You hear one chord. A musician hears three notes. Could you do the same with the mess?",
    predict: {
      prompt: "A wiggly line looks irregular. Could it be made of a few regular waves?",
      options: [
        no("No. Regular plus regular stays regular.", "sum-looks-regular", "What do two waves look like together, if one is faster than the other?"),
        yes("Yes. Waves that don't keep step make a wiggly sum.", "How would you find out which ones they are?"),
        no("Only if the brain plays music.", "waves-are-sound", "What else goes up and down regularly?"),
      ],
      hints: hints("What happens when two waves meet?", "In some places they add up, in others they cancel. It gets bumpy.", "Two people walk side by side with different steps. Their footfalls make an odd rhythm.", "This is a guess, so any answer lets you continue. In the lab, you will mix the waves yourself."),
    },
    lab: {
      lab: "mix-the-chord", goal: ["solved", 3],
      task: "One line is the mystery signal. The other is your mix of three waves, and each slider sets how strong one of them is. Find the recipe.",
      hints: hints("Which wave makes the big, slow hills?", "The one with 3 waves a second. The small, quick bumps come from 12.", "Taste a soup: first the salt, then the pepper.", "First: 1.5, 0 and 0.5. Second: the noisy signal and its strengths. Third: 0.4, 1 and 0.8."),
    },
    confront: { finding: "The clean mess was two waves: 1.5 parts of 3 a second, and 0.5 parts of 12. In the noisy one, three tall bars gave the recipe away.", ask: "What did the bars show you that your eye could not see in the wave?" },
    explain: {
      ask: "What does it mean to split a signal into waves? What do the bars tell you, and what do they leave out?",
      keyIdeas: ["A wiggly line can be a sum of regular waves", "The bars say how strong each wave is", "Noise is spread over all of them", "The bars don't say when a wave was there"],
      sample: "Many wiggles are only a few regular waves on top of each other. If I know how strong each one is, I can build the line again. That list of strengths is like a recipe. It tells me what is in there, but not when it was added.",
    },
    name: {
      term: "Fourier transform",
      meaning: "Splitting a signal into waves, and listing how strong each one is. The list is called a [[spectrum]]. A prism does this with light. But a prism splits real colours. Any signal can be written as waves, even if nothing in the brain swings.",
      equation: {
        spoken: "The strength is the sum of the signal times the wave, over all moments.",
        numbers: "Signal (1, 0, −1, 0), wave (1, 0, −1, 0): 1 + 0 + 1 + 0 = 2",
        parts: [{ show: "strength", means: "How much of this wave is in the signal.", lab: "Strength of 3 waves a second" }, "=", { show: "Σ", means: "Add up over all moments." }, { show: "x[n]", means: "The signal at one moment." }, "×", { show: "wave[n]", means: "The wave that you test, at the same moment." }],
        code: "spectrum = np.abs(np.fft.rfft(x))",
      },
    },
    transfer: {
      prompt: "A brain recording from a German lab shows a sharp, tall bar at exactly 50 a second. What is your first thought?",
      options: [
        no("A new brain rhythm!", "every-peak-is-brain", "What else in the room does something 50 times a second?"),
        yes("The mains electricity of the building.", "How could you test that?"),
        no("The brain is broken.", "every-peak-is-brain", "Would a brain hit exactly 50, all the time?"),
      ],
      hints: hints("What swings 50 times a second in every wall?", "Electric power, in most of the world. In North America, it is 60.", "Hum in a loudspeaker comes from the socket, and not from the song.", "Mains hum. Switch the lamps off, or record without a brain, and see if the bar stays."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Find the strongest rhythm in a noisy signal. np.fft.rfft gives the strengths, and np.fft.rfftfreq the frequency of each one. Fill in how to find the frequency with the largest power.",
      starter: "import numpy as np\nrng = np.random.default_rng(8)\nfs = 200\nt = np.arange(0, 2, 1 / fs)\nx = np.sin(2 * np.pi * 7 * t) + 1.5 * rng.normal(size=t.size)\n\npower = np.abs(np.fft.rfft(x)) ** 2\nfreqs = np.fft.rfftfreq(t.size, 1 / fs)\nstrongest = freqs[___]\nprint(strongest)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(8)\nfs = 200\nt = np.arange(0, 2, 1 / fs)\nx = np.sin(2 * np.pi * 7 * t) + 1.5 * rng.normal(size=t.size)\n\npower = np.abs(np.fft.rfft(x)) ** 2\nfreqs = np.fft.rfftfreq(t.size, 1 / fs)\nstrongest = freqs[np.argmax(power)]\nprint(strongest)\n",
      notes: { "power = np.abs(np.fft.rfft(x)) ** 2": "How strong each wave is, squared. That is called power.", "x = np.sin(2 * np.pi * 7 * t) + 1.5 * rng.normal(size=t.size)": "A wave of 7 a second, buried in noise that is larger than the wave." },
      tests: [
        { name: "The strongest rhythm is 7 a second", code: "assert abs(strongest - 7) < 0.6", ask: "Which NumPy tool gives the place of the largest value?" },
      ],
      hints: hints("Do you need the largest power, or the place where it lies?", "The place. Then you can look up the frequency there.", "For the tallest child: names[np.argmax(heights)].", "The gap is np.argmax(power)"),
    }],
    clue: ["c7-chord", "A signal can be split into simple waves. The spectrum says how strong each one is, and not when it happened."],
  }),
  lesson({
    id: "c07-3", title: "How do you keep only what you need?", minutes: 20, nmaSource: ["W2D2_T3"], needsLessons: ["D1", "F4"],
    question: "How do you keep only what you need?",
    scene: "An electrode in the brain hears everything at once: slow waves of a whole region, fast spikes of nearby cells, and hiss. \"I'll clean it,\" says your assistant, and turns a knob called filter to the maximum. The line is beautifully smooth. It is also completely flat.",
    predict: {
      prompt: "You replace each point by the mean of its neighbours. What gets lost?",
      options: [
        no("Only the noise.", "filter-removes-noise-only", "How would a filter know what you call noise?"),
        yes("Everything that is faster than the window.", "Which part of this recording is fast, and still interesting?"),
        no("Nothing. The mean stays the same.", "mean-keeps-all", "What happens to a spike of 2 milliseconds, if you average over 60?"),
      ],
      hints: hints("What does a mean do to a short, tall spike?", "It spreads the spike over all the neighbours, until you can't see it.", "Squint at a photo. The hair disappears first, then the eyes, and the face last.", "This is a guess, so any answer lets you continue. In the lab, you will slide a window along a recording."),
    },
    lab: {
      lab: "sliding-window", goal: ["solved", 3],
      task: "The pale line is the recording. A window slides along it, and each new point is the mean of everything in the window. Choose how wide it is. You can also keep what the window throws away.",
      hints: hints("How long is a spike, and how long is a hill of the wave?", "A spike takes a few milliseconds, and a hill about 170. The window should lie between the two.", "A sieve keeps the stones and drops the sand. You decide on the size of the holes.", "First: 60 milliseconds. Second: 200. Third: keep what is left over, at 60."),
    },
    confront: { finding: "A window of 60 milliseconds uncovered the slow wave. One of 200 swallowed half of it. And the leftovers held the three spikes.", ask: "Which of the two outputs was the noise?" },
    explain: {
      ask: "What does a filter do? Why can't it clean a signal without a decision from you?",
      keyIdeas: ["Each new point is a weighted sum of its neighbours", "A wide window keeps slow things", "What is left over holds the fast things", "You must decide what counts as signal"],
      sample: "The filter doesn't know what is noise. It only knows fast and slow. If I average over many points, slow waves stay and fast spikes go. If I want the spikes, I keep the rest instead. So I must know first what I'm looking for.",
    },
    name: {
      term: "Convolution",
      meaning: "Sliding a small list of weights, a [[kernel]], along a signal, and taking a weighted sum at each place. Keeping slow things is called low-pass, and keeping fast things high-pass. It is like a rolling pin that flattens dough. But a rolling pin only flattens. Other kernels sharpen, or find edges.",
      equation: {
        spoken: "Each new value is the sum of the neighbours, each times its weight.",
        numbers: "Neighbours 2, 8, 2 with weights ⅓ each: 4",
        parts: [{ show: "y[n]", means: "The new value at place n." }, "=", { show: "Σ", means: "Add up over the window.", lab: "Width of the window" }, { show: "h[k]", means: "The weight at place k in the window." }, "×", { show: "x[n − k]", means: "The signal, k steps earlier." }],
        code: "y = np.convolve(x, h, mode=\"same\")",
      },
    },
    transfer: {
      prompt: "After a filter, you see a small dip right before each spike. What do you check first?",
      options: [
        no("Which cells can foresee spikes.", "filter-is-innocent", "Were the dips there before the filter?"),
        yes("Whether the filter made the dips.", "Which test signal would show it?"),
        no("Whether the filter was strong enough.", "stronger-filter-better", "What did a stronger filter do to the slow wave?"),
      ],
      hints: hints("Did you see such dips in the lab?", "Yes, in the leftovers. Taking a wide mean away around a spike leaves a dent on both sides.", "Drop a stone in water. The rings come from the stone, not from the pond.", "Run a clean, made-up spike through the same filter. If the dip shows up, the filter made it."),
    },
    code: [{
      level: "write", packages: ["numpy"],
      task: "x is a noisy slow wave. Make a kernel h of 31 equal weights that add up to 1. Use np.convolve(x, h, mode=\"same\") to store the smooth version in y.",
      starter: "import numpy as np\nrng = np.random.default_rng(9)\nt = np.arange(0, 1, 0.002)\ntrue = np.sin(2 * np.pi * 3 * t)\nx = true + 0.5 * rng.normal(size=t.size)\n",
      solution: "import numpy as np\nrng = np.random.default_rng(9)\nt = np.arange(0, 1, 0.002)\ntrue = np.sin(2 * np.pi * 3 * t)\nx = true + 0.5 * rng.normal(size=t.size)\nh = np.ones(31) / 31\ny = np.convolve(x, h, mode=\"same\")\nprint(np.std(x - true), np.std(y - true))\n",
      tests: [
        { name: "The weights add up to 1", code: "assert len(h) == 31 and abs(sum(h) - 1) < 1e-9", ask: "If there are 31 equal weights, how large is each one?" },
        { name: "y is much closer to the true wave", code: "import numpy as np\nassert y.shape == x.shape and np.std(y - true) < 0.35 * np.std(x - true)", ask: "Is mode=\"same\" set, so that y is as long as x?" },
      ],
      hints: hints("How do you make 31 equal numbers that add up to 1?", "Take 31 ones and divide them by 31.", "For 5 weights: np.ones(5) / 5.", "h = np.ones(31) / 31, then y = np.convolve(x, h, mode=\"same\")"),
    }],
    clue: ["c7-window", "A filter is a moving weighted sum. It knows fast and slow, but not signal and noise."],
  }),
  lesson({
    id: "c07-4", title: "When did the rhythm change?", minutes: 20, nmaSource: ["W2D2_T4"], needsLessons: ["B4"],
    question: "When did the rhythm change?",
    scene: "The mouse fell asleep during the recording, and its brain waves changed. Your assistant splits the whole recording into waves. \"It has 8 a second, 18 and 26. All done.\" \"And when did it fall asleep?\" you ask. They look at the bars. The bars don't say.",
    predict: {
      prompt: "You cut the recording into short pieces and split each one into waves. What does it cost you, to make the pieces shorter?",
      options: [
        no("Nothing. Shorter is sharper.", "short-is-free", "Could you tell two notes apart, if you hear them for a hundredth of a second?"),
        yes("You know the time better, and the pitch worse.", "Why does pitch need time?"),
        no("You lose the loud parts.", "loudness-lost", "Is loudness what a short piece can't measure?"),
      ],
      hints: hints("How long do you have to listen, to know how high a note is?", "At least for a few of its waves. A click has no pitch.", "Count the cars on a road for a minute, and you know the traffic. In one second, you can't tell.", "This is a guess, so any answer lets you continue. In the lab, you will change the length of the pieces."),
    },
    lab: {
      lab: "when-and-what", goal: ["solved", 3],
      task: "Time runs across, and pitch runs up. The darker a place, the stronger that wave is at that moment. A window slides along, and you choose how long it listens at each place.",
      hints: hints("What do you see in the second half: one band, or two?", "A long window splits the band. A short one sharpens the change in the middle.", "A long exposure shows a dim star, and blurs a bird in flight.", "First: 300 milliseconds. Second: 100. Third: 350."),
    },
    confront: { finding: "It took a window of 300 milliseconds to tell the two notes apart. A window of 100 showed when the rhythm changed, and blurred the notes into one.", ask: "Which window is the right one?" },
    explain: {
      ask: "Why can't you know exactly when and exactly which pitch at the same time?",
      keyIdeas: ["To know a pitch, you must listen for several waves", "While you listen, time passes", "A short window is sharp in time and blurry in pitch", "Choose the window for your question"],
      sample: "Pitch means how often something repeats, so I have to wait for a few repeats. The longer I wait, the better I know the pitch. But then I only know that it happened somewhere in that stretch. So I have to choose what matters more.",
    },
    name: {
      term: "Spectrogram",
      meaning: "A picture of which waves are strong at which time. It is made by sliding a window along and splitting each piece into waves. Sheet music does the same: time runs across, and pitch runs up. But a composer writes each note exactly. A spectrogram always blurs, either in time or in pitch.",
    },
    transfer: {
      prompt: "You want to know whether a mouse's brain waves are at 6 or at 6.5 a second during sleep. The sleep lasts for minutes. Which window?",
      options: [
        yes("A long one, of several seconds.", "What can't you say about the moment then?"),
        no("A short one, of a tenth of a second.", "short-is-free", "How many waves of 6 a second fit into a tenth of a second?"),
        no("It doesn't matter.", "window-is-detail", "What did the window decide about, in the lab?"),
      ],
      hints: hints("Do you need a sharp time, or a sharp pitch?", "Pitch: 6 and 6.5 lie close together. And nothing changes quickly.", "In the lab, notes that were 8 apart needed about a third of a second.", "To tell pitches apart that differ by half a wave a second, you must listen for several seconds."),
    },
    code: [{
      level: "fill", packages: ["numpy"],
      task: "Cut a signal into pieces of 100 values, and find the strongest rhythm in each. Fill in the piece that starts at start.",
      starter: "import numpy as np\nfs = 200\nt = np.arange(0, 3, 1 / fs)\nx = np.where(t < 1.5, np.sin(2 * np.pi * 8 * t), np.sin(2 * np.pi * 20 * t))\n\nrhythm = []\nfor start in range(0, len(x), 100):\n    piece = ___\n    power = np.abs(np.fft.rfft(piece))\n    rhythm.append(np.fft.rfftfreq(100, 1 / fs)[np.argmax(power)])\nprint(rhythm)\n",
      solution: "import numpy as np\nfs = 200\nt = np.arange(0, 3, 1 / fs)\nx = np.where(t < 1.5, np.sin(2 * np.pi * 8 * t), np.sin(2 * np.pi * 20 * t))\n\nrhythm = []\nfor start in range(0, len(x), 100):\n    piece = x[start:start + 100]\n    power = np.abs(np.fft.rfft(piece))\n    rhythm.append(np.fft.rfftfreq(100, 1 / fs)[np.argmax(power)])\nprint(rhythm)\n",
      notes: { "for start in range(0, len(x), 100):": "Start at 0, 100, 200 and so on. Each piece lasts half a second.", "power = np.abs(np.fft.rfft(piece))": "How strong each wave is, in this piece only." },
      tests: [
        { name: "Each piece has 100 values", code: "assert len(piece) == 100", ask: "Where does the piece stop, if it starts at start?" },
        { name: "The rhythm changes from 8 to 20 in the middle", code: "assert rhythm == [8.0, 8.0, 8.0, 20.0, 20.0, 20.0]", ask: "Does the slice move along with start?" },
      ],
      hints: hints("How do you cut a slice out of a list?", "With a start and a stop: x[a:b].", "For ten values from place a on: x[a:a + 10].", "The gap is x[start:start + 100]"),
    }],
    clue: ["c7-when", "Sharper timing costs sharper pitch. Choose the window to suit the question."],
  }),
];

export const c07 = {
  number: 7,
  lessons,
  board: {
    track: "7",
    title: "What is hidden in the signal?",
    intro: "Your assistant presents a \"new brain rhythm\". Four questions come from the audience. Some of the cards belong to the assistant, and they are mistaken.",
    decoys: [
      { id: "x7-more", text: "A filter removes noise, and nothing else." },
      { id: "x7-when", text: "A spectrum shows when things happened." },
      { id: "x7-real", text: "Whatever the samples show was really there." },
    ],
    blanks: [
      { id: "b1", prompt: "How often did you measure? Could the rhythm be a ghost?", answer: "c7-look", ask: "Which card talks about looking too rarely?" },
      { id: "b2", prompt: "What is this wiggle made of?", answer: "c7-chord", ask: "Which card takes a signal apart?" },
      { id: "b3", prompt: "You filtered it. What did that do?", answer: "c7-window", ask: "Which card has a moving sum?" },
      { id: "b4", prompt: "And when did the rhythm begin?", answer: "c7-when", ask: "Which card weighs time against pitch?" },
    ],
    solved: "The new rhythm was the hum of a lamp. But the audience liked your answers. You can now clean a signal without fooling yourself, and you know what each step may have bent.",
  },
  report: project({
    id: "c07-report", title: "Slow waves and fast spikes", minutes: 20, nmaSource: [], figure: "c07",
    question: "What is in this recording, and what did the filter do to it?",
    beats: [
      { kind: "scene", text: "Your page shows one recording three times. At the top is what the electrode heard. In the middle is what a window of 60 milliseconds let through: the slow wave of many cells together. At the bottom is what was left over: the fast spikes of a cell nearby." },
      { kind: "explain", ask: "What did you split the recording into, and what does each part tell you?", keyIdeas: ["The slow part shows a rhythm of about 3 a second", "The fast part shows three spikes", "Both were in the same recording"], sample: "I split the recording into something slow and something fast. The slow part is a wave that swings three times a second, probably from many cells. The fast part has three sharp spikes, which are likely to come from a single cell." },
      { kind: "explain", ask: "What may the filter have distorted? How would you tell?", keyIdeas: ["The wave got a little flatter", "The spikes got dips on both sides", "Test the filter on a made-up signal", "Another window would give another picture"], sample: "The wave is a bit lower than it really was, because a mean flattens hills. The spikes have small dips beside them that were not in the brain. I would send a clean, made-up spike through the filter to see what it adds." },
      { kind: "clue", clueId: "c7-page", text: "I can split a recording into slow waves and fast spikes, and say what the filter may have bent." },
    ],
  }),
  misconceptions: {
    "samples-show-truth": { belief: "Exact measurements always show what happened.", tempting: "Every single one is right.", counterexample: "With 10 pictures a second, a fast wheel crept backwards." },
    "speed-is-blur": { belief: "Things that move fast can only look blurred.", tempting: "Photos of cars do.", counterexample: "Sharp pictures at the wrong moments showed a wheel at rest." },
    "many-is-enough": { belief: "A hundred measurements a second are always enough.", tempting: "It sounds like a lot.", counterexample: "A wave of 95 a second would look like one of 5." },
    "sum-looks-regular": { belief: "Regular waves add up to something that looks regular.", tempting: "Each part is so tidy.", counterexample: "Two tidy waves made the mess in the lab." },
    "waves-are-sound": { belief: "Only sound is made of waves.", tempting: "Music is the usual example.", counterexample: "Any signal can be split this way: voltage, light, or the price of bread." },
    "every-peak-is-brain": { belief: "Every peak in a brain recording comes from the brain.", tempting: "It is a brain recording.", counterexample: "Lamps and sockets hum at exactly 50 or 60 a second." },
    "filter-removes-noise-only": { belief: "A filter removes only noise.", tempting: "The result looks clean.", counterexample: "A window of 200 milliseconds swallowed half of the wave." },
    "mean-keeps-all": { belief: "Averaging loses nothing.", tempting: "The mean stays the same.", counterexample: "The three spikes vanished in the window." },
    "filter-is-innocent": { belief: "What you see after a filter was there before it.", tempting: "A filter only takes away.", counterexample: "The spikes had new dips beside them." },
    "stronger-filter-better": { belief: "A stronger filter gives a better signal.", tempting: "It gets smoother and smoother.", counterexample: "The smoothest line of all was flat." },
    "short-is-free": { belief: "Shorter windows are better in every way.", tempting: "They are sharper in time.", counterexample: "At 100 milliseconds, two notes melted into one." },
    "loudness-lost": { belief: "A short window can't hear how loud something is.", tempting: "Something must get lost.", counterexample: "The stripes stayed dark. It was the pitch that blurred." },
    "window-is-detail": { belief: "The window is a technical detail.", tempting: "It is one number in the settings.", counterexample: "It decided whether you saw one note or two." },
  },
  words: {
    aliasing: "A fast rhythm that looks like a slow one, because it was measured too rarely.",
    "sampling rate": "How many times a second something is measured.",
    f_s: "The sampling rate, in measurements per second.",
    f_max: "The highest frequency in a signal.",
    "Fourier transform": "A way of splitting a signal into waves, and measuring how strong each one is.",
    spectrum: "A list or chart of how strong each wave in a signal is.",
    strength: "How large one wave in a signal is.",
    "x[n]": "The value of the signal x at place n.",
    "wave[n]": "The value of a test wave at place n.",
    convolution: "Sliding a small list of weights along a signal, with a weighted sum at each place.",
    kernel: "The small list of weights that a filter slides along a signal.",
    "y[n]": "The new value at place n.",
    "h[k]": "The weight at place k of a kernel.",
    "x[n − k]": "The value of the signal, k steps before place n.",
    spectrogram: "A picture of which waves are strong at which time.",
  },
};
