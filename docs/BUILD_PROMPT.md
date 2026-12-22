# BUILD PROMPT

You are building **NMA Interactive**, a free website that teaches the Neuromatch Academy (NMA) Computational Neuroscience course to people with no technical background. It starts with a complete Prep Course that takes them from zero to proficient in the prerequisites, then opens the main course. It is project-based, taught by Socratic questioning, and played as an investigation in which learners collect clues. It lives in the public repository `tks4inks/NMA-INTERACTIVE` and is published with GitHub Pages.

Work through the phases in section 12, one per session. Stop at the end of each phase.

## 1. Who it is for

It is for anyone who wants to learn computational neuroscience and finds the original course out of reach. Assume a learner who:

- is curious about the brain and comfortable with everyday reasoning
- has never programmed, and last did maths at school
- is most likely to get lost in three places: **the maths**, **the Python**, and **machine learning and deep learning as applied to neuroscience**
- studies alone, in sessions of 15 to 30 minutes, possibly on a phone

These three places decide where effort goes. When time is short, spend it on the Prep Course (5.1), section 6 (maths and Python) and Cases 2, 8, 9, 10 and 11 (machine learning).

**The Prep Course works if** a learner who started from zero can write the Qualifying Case neuron from an empty page and explain every line.

**The main course works if** a learner can finish a case, explain its main idea to a friend without jargon, change working code to test an idea of their own, and say what the evidence does not show.

## 2. The story

One question runs through the whole course: **how does a mouse's brain decide between left and right?**

It comes from a real experiment. Steinmetz et al. (2019) recorded hundreds of neurons while mice looked at two pictures and turned a wheel to choose a side. NMA uses this dataset on its first day, and again when it decodes the mouse's choice from its neurons.

The learner trains in the Prep Course, then joins a small research team as an investigator. Each case answers one part of the question and adds one page to their **Case Report**. In the finale they predict the mouse's choices from its neurons and defend the result. The finished report is their portfolio project.

Keep the story light. It supplies a reason to care and a reason to continue. It must never make an explanation longer. Two voices are enough, and neither is ever drawn (3.4):

- **The Guide** asks questions and never lectures.
- **The Assistant** is eager and often wrong. The Assistant voices common misconceptions, so the learner corrects someone else instead of being corrected.

## 3. How the teaching works

### 3.1 The investigation loop

Each case has 3 to 5 investigations of 10 to 20 minutes (Case 3 has two). Prep Course lessons use the same loop. Every investigation follows this order:

| Step | What the learner does | Rule |
|---|---|---|
| Scene | Meets a puzzle | No technical terms |
| Predict | Commits to a guess | The app does not say if it is right |
| Lab | Tests the guess by moving something | Has a goal the learner can reach |
| Confront | Sees the guess beside the result | Asks what the result means |
| Explain | Writes it in their own words | Compared with key ideas, never graded |
| Name | Learns the technical term, then the equation | Only after they have used the idea |
| Transfer | Applies it to new numbers or a new situation | Shows whether the idea stuck |
| Code | Teaches the computer to do it | Follows the code ladder in 6.2. Leave it out where code adds nothing, as in Prep tracks A and B |
| Clue | Earns a clue for the board | States what is now known |

Predicting before being taught is deliberate. In a study of two Singapore schools, the number of solution ideas students produced before the lesson was the strongest predictor of what they learned, ahead of earlier maths grades ([Kapur, Saba and Roll, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10185511)). That study covered medium- and high-achieving students, so do not assume it holds for everyone. That is why help is always free while learning, and why the phases include real playtests.

### 3.2 Rules for Socratic writing

1. Ask one question at a time.
2. Every wrong option stands for a real misconception. Its reply is a question that lets the learner find the problem. Never write "Wrong", "Incorrect" or "Oops".
3. A right answer also gets a follow-up question, because it may have been a guess.
4. Questions must be answerable from what is on screen or from daily life. A question that needs knowledge the learner lacks is a quiz, not teaching.
5. Never leave anyone stuck. After two unsuccessful tries, offer the next hint. The full walkthrough is always one tap away.
6. Never pretend to understand free text. Show the key ideas, let the learner tick the ones they covered, and show a sample answer.

An example of the voice:

> **Assistant:** This model gets every training trial right. We've solved it!
> **Guide:** What would you want to see before you believed that?
> *Learner picks:* "A higher score."
> **Guide:** It already scores 100%. If a student had seen the exam answers beforehand, what would their 100% tell you?

### 3.3 Hints

Every question, lab and code task has the same four hints, opened one at a time:

1. **Nudge**: a question that redirects attention
2. **Pointer**: where to look
3. **Similar example**: solved in full with different numbers
4. **Walkthrough**: the reasoning, then the answer

### 3.4 The animated intro before every lesson

Added on 22 December 2026 at the owner's request. Every Prep lesson and every case opens with a narrated, full-colour animation, before the first beat. It lasts under a minute and always has four scenes:

1. **The puzzle**: the question the lesson answers
2. **The first principle**: the few basic ideas the lesson rests on
3. **What you will do**
4. **What you will achieve**: what the learner can do by the end

**No people.** The owner's decision of 22 December 2026, which replaces the earlier illustrated characters. Never draw a human, whole or in part: no bodies, faces, heads, hands or crowds. Show the idea itself with charts, diagrams, objects and short written descriptions. Animals that are part of an experiment, such as the mouse, are fine.

- **One picture explains, and a few words describe it.** Put the picture on the left and up to three short description cards on the right, or centre a picture that carries its own labels. A card holds at most about eight words and appears as the voice reaches that idea.
- **Every movement explains something.** A curve draws itself, a level falls, a number moves. Nothing moves for decoration.
- **Two voices, never shown.** The Guide explains, and the Assistant voices the tempting wrong idea, which appears as a card marked "Tempting idea". Voices must sound human, not metallic.
- **It never gives away the lab's result.**
- **It can always be skipped.** It has play, pause and a slider, captions, a written version, and still pictures when reduced motion is set.

- Words: `content/intros.ts`. Scenes: one file per track, such as `src/intro/drawings-b.tsx`, built from `stage.tsx` (shared layouts and description cards), `props.tsx` (objects) and `sets.tsx` (backgrounds) in the same folder.
- Voices: `tools/intros/record.py` makes the sound files and `content/intro-timings.json`. The build fails if the words change without a new recording, if an intro is missing, or if one reaches 60 seconds.

## 4. The game

| Element | How it works |
|---|---|
| **Clues** | Each investigation awards one clue, a plain sentence stating something the learner showed. Clues are earned by finishing, however many hints were used. |
| **Clue board** | Each case ends here. The learner completes a conclusion of 3 to 5 blanks, choosing from their clues and some tempting false statements. If it is wrong, the board says how many blanks are off and asks a question about one of them. |
| **Locked door** | The case's project opens when the board is solved. |
| **Insight stars** | One extra star for a transfer question answered first time without a walkthrough. Stars are decoration and never lock anything. |
| **Ranks** | Investigator for finishing the Prep Course, then Observer, Modeller, Decoder, Lead Investigator: one for each act. |
| **Cold cases** | Optional harder investigations from NMA's bonus tutorials. |
| **Second look** | On returning, the learner gets up to three quick questions from earlier lessons and cases, favouring ideas they missed. Always skippable. |

Do not add leaderboards, lives, timers, daily streaks or point penalties. They punish the slower, careful work this course is for.

## 5. Course map

The order differs from NMA's. NMA reaches deep learning on day five, which is hard for a beginner. Here, a Prep Course comes first, then simple models and simulations, and deep learning arrives once fitting, prediction and overfitting are familiar. Keep NMA's day code on every case, and offer a "Show in NMA order" switch on the map.

W1D5 is split into two cases because it packs in so many new ideas.

| Act | Cases | Rank earned |
|---|---|---|
| Prep Course | Tracks A to G, then the Qualifying Case | Investigator |
| 1. Look closely | 1 Model types, 2 Model fitting, 3 Asking a good question | Observer |
| 2. Build a brain cell | 4 Change over time, 5 Model neurons, 6 Networks that settle | Modeller |
| 3. Read the code | 7 Signals, 8 Encoding and decoding, 9 Finding the pattern, 10 Neural networks, 11 Seeing like a brain | Decoder |
| 4. Decide | 12 Belief, 13 Hidden states, 14 Learning from reward, 15 Cause and effect | Lead Investigator |
| Finale | Left or right? | Certificate and Case Report |

### 5.1 The Prep Course

This is a full course in its own right, not a refresher. It takes someone who has never coded and last did maths at school to the level NMA asks for on its [prerequisites page](https://compneuro.neuromatch.io/prereqs/ComputationalNeuroscience.html). It covers NMA's whole pre-course (`NeuromatchAcademy/precourse`, W0D0 to W0D5, 22 tutorials) and adds two tracks NMA doesn't offer: Track B, because the NMA refreshers assume school maths is fresh, and Track G, because machine learning is where beginners get lost.

**Its story.** Before joining the investigation, the learner trains by building one working model neuron from nothing. Each track adds a part, and each lesson uses a brain example.

**How a lesson works.** Each lesson uses the loop in 3.1 and takes 15 to 25 minutes. Its clue is a part for the neuron being built, or a tool for building it. The lesson then adds a **practice set**:

- Eight short exercises whose numbers change each time, moving from "like the one you saw" to "a new situation". Generate them with seeded functions, so answers are always checked by calculation.
- Each exercise has the four hints. A wrong answer brings a question about that specific slip.
- Skills come back in later practice sets, so nothing is seen once and forgotten.

**How a learner proves proficiency.** Each track ends in a **Checkpoint**:

- It has 10 to 15 tasks with fresh numbers, covering every "can do" line in the track. Tracks C to G include writing code from an empty box.
- To pass, a learner gets at least 80% right without opening a walkthrough, and at least one task right for every skill.
- A miss is reported by skill, with a link to the lesson that teaches it and extra practice. Retakes are unlimited and use new numbers.
- Anyone may try a Checkpoint first. Passing it completes the track, so experienced learners don't have to sit through what they know.

**The main course opens when all seven Checkpoints and the Qualifying Case are passed.** Say why on the locked door, and show what is left. From then on, every case links each skill it uses to its lesson as a two-minute refresher.

There are 60 lessons. Allow roughly 35 to 45 hours including practice. That is a design estimate, so replace it with real figures after the playtests.

#### Track A. Meet the brain

Starts from: nothing. Link to NMA's video for each topic, and watch it before writing the lesson.

| Lesson | The learner can | NMA |
|---|---|---|
| A1 From cells to a mind | Place a question at the right level: molecule, cell, circuit, brain or behaviour | W0D0_T1, W0D0_T12 |
| A2 What is a spike? | Describe a neuron, its resting voltage, its threshold and a spike | W0D0_T5 |
| A3 How neurons talk | Explain excitation and inhibition through neurotransmitters | W0D0_T11 |
| A4 Measuring behaviour | Read a curve showing how often a faint picture is seen | W0D0_T2, W0D0_T3 |
| A5 A day in the lab | Follow an experiment from question to recording | W0D0_T4 |
| A6 Ways to listen | Choose between spikes, LFP, EEG, MEG, fMRI and calcium imaging, weighing speed against detail | W0D0_T5, W0D0_T6, W0D0_T7, W0D0_T8, W0D0_T9 |
| A7 What a neuron stands for | Read a tuning curve and say what a neuron responds to | W0D0_T10 |

#### Track B. Numbers and pictures

Starts from: counting and basic arithmetic. No NMA source.

| Lesson | The learner can |
|---|---|
| B1 Below zero, parts and percentages | Work with negative numbers, fractions, decimals and percentages, using voltages |
| B2 Big, small and units | Use powers, scientific notation, milliseconds, millivolts and hertz |
| B3 Letters that hold numbers | Put numbers into a formula and rearrange a simple one |
| B4 Reading a graph | Name the axes, read values, and spot misleading scales |
| B5 Machines that turn one number into another | Treat a function as input and output, and recognise a line, a curve and a threshold |
| B6 Growth and fading | Recognise exponential change, and use a logarithm to undo it |
| B7 Shorthand | Read Σ, subscripts and Greek letters as spoken sentences |

#### Track C. Python from zero

Starts from: Track B. NMA teaches Python by building a leaky integrate-and-fire neuron, and this track does the same at a gentler pace. The voltage rule is introduced as plain arithmetic: "move a little towards rest, add a little input". Calculus comes later.

| Lesson | The learner can | NMA |
|---|---|---|
| C1 Talking to a literal helper | Run code, change it, write a comment and read an error without fear | W0D1_T1 |
| C2 Names and arithmetic | Store values, calculate and print a formatted result | W0D1_T1 |
| C3 Lists | Store spike times, pick items out and count from zero | W0D1_T1 |
| C4 Doing it again | Write a `for` loop and trace it by hand | W0D1_T1 |
| C5 Making decisions | Use `if`, comparisons, and true or false values | W0D2_T1 |
| C6 Your own tools | Write a function with inputs and a returned result | W0D2_T1 |
| C7 Drawing results | Plot a labelled line and a histogram with Matplotlib | W0D1_T1, W0D2_T1 |
| C8 The neuron moves | Step the voltage through time in a loop | W0D1_T1 |
| C9 Whole lists at once | Use NumPy arrays, `enumerate`, slices and averages | W0D1_T1 |
| C10 Tables of numbers | Use 2D arrays, shapes and averages by row or column | W0D1_T1 |
| C11 Chance and spikes | Add seeded random input, find spikes with true or false masks, and draw a raster | W0D1_T1, W0D2_T1 |
| C12 Labelled drawers | Use dictionaries, and add a refractory period | W0D2_T1 |
| C13 Finding bugs | Isolate a fault, test a function and look up documentation | W0D2_T1 |
| C14 Borrowed tools and blueprints | Call a SciPy function, and read and extend a simple class | W0D2_T1 |

#### Track D. Chance and statistics

Starts from: Tracks B and C.

| Lesson | The learner can | NMA |
|---|---|---|
| D1 Typical and spread | Find mean, median, variance and standard deviation, and choose between mean and median | W0D5_T1 |
| D2 Random but not lawless | Simulate chance, use a seed, and read a histogram as a distribution | W0D5_T1 |
| D3 A drunkard's walk | Simulate random walks and describe how they spread | W0D5_T1 |
| D4 Counting events | Choose between binomial and Poisson for counts | W0D5_T1 |
| D5 The bell curve | Use a normal distribution's mean and standard deviation, and tell density from probability | W0D5_T1 |
| D6 If this, then what? | Calculate joint, conditional and marginal probabilities from a table | W0D5_T2 |
| D7 Where next? | Step a two-state Markov chain | W0D5_T2 |
| D8 Which story fits? | Compute a likelihood and find its maximum by searching | W0D5_T2 |
| D9 Changing your mind | Update a belief with Bayes' rule, by counting and then by formula | W0D5_T2 |

#### Track E. Change (calculus)

Starts from: Tracks B and C.

| Lesson | The learner can | NMA |
|---|---|---|
| E1 How steep is it here? | Estimate a slope at a point and explain a derivative in words | W0D4_T1 |
| E2 Rules that save time | Differentiate powers and exponentials, and use the product and chain rules | W0D4_T1 |
| E3 Letting the computer do it | Find a derivative numerically and pick a sensible step | W0D4_T1 |
| E4 Adding up slices | Explain an integral as an accumulated total and approximate it | W0D4_T1 |
| E5 Two knobs | Read a partial derivative as "change one thing, hold the rest", and a neuron's gain as a slope | W0D4_T1 |
| E6 Rules of change | Read a differential equation aloud and sketch what it does | W0D4_T2 |
| E7 The leaking cell | Explain the time constant, and predict a leaky neuron's response | W0D4_T2 |
| E8 One small step | Use Euler's method and explain its error | W0D4_T3 |
| E9 Two things changing together | Simulate a pair of linked equations and read a phase plane | W0D4_T3 |

#### Track F. Arrows and tables (linear algebra)

Starts from: Tracks B and C.

| Lesson | The learner can | NMA |
|---|---|---|
| F1 A list is an arrow | Draw a vector, find its length and scale it to length one | W0D3_T1 |
| F2 Mixing arrows | Add and scale vectors, and explain span and independence | W0D3_T1 |
| F3 Choosing your directions | Describe the same point in a different basis | W0D3_T1 |
| F4 The weighted vote | Compute a dot product and read it as agreement between input and weights | W0D3_T1 |
| F5 Tables that move space | Add matrices, multiply a matrix by a vector, and predict the picture | W0D3_T2 |
| F6 One move after another | Multiply matrices and explain why order matters | W0D3_T2 |
| F7 Can you undo it? | Use determinants and inverses, and solve two equations | W0D3_T2 |
| F8 What gets lost | Recognise rank and null space in a flattened picture | W0D3_T2 |
| F9 Directions that keep their heading | Find eigenvectors by eye, then with NumPy | W0D3_T2 |
| F10 Two neurons talking | Predict growth, decay or rotation from eigenvalues | W0D3_T3 |

#### Track G. How a machine learns

Starts from: Tracks D, E and F. No NMA source. It joins the earlier tracks into machine learning's basic idea, on problems small enough to do by hand.

| Lesson | The learner can |
|---|---|
| G1 A guess with knobs | Say what inputs, weights, output and error are in a two-input example |
| G2 Downhill in fog | Take gradient descent steps by hand, then in code, and spot a step that is too big |
| G3 The practice exam problem | Split data into training and test sets, and recognise memorising |
| G4 Two kinds of answer | Tell predicting a number from choosing a category, and turn a total into a probability |

#### The Qualifying Case: build a neuron from an empty page

This is a guided project that uses every track. The learner writes a noisy leaky integrate-and-fire neuron in NumPy, starting from a blank editor. They then:

1. Explain each part in one sentence for someone who has never seen it (A, B).
2. Write and test the simulation (C, E).
3. Plot its voltage, spikes and waits, and summarise them (C, D).
4. Estimate its firing rate by maximum likelihood and say how sure they are (D).
5. Join two of them with a small table of weights and predict what happens (F).
6. Fit a straight line from input to firing rate by gradient descent, and check it on unseen inputs (G).

Each step has a self-checking test and the four hints. Finishing earns the **Investigator's Badge**, the first page of the Case Report, and entry to Case 1.

### 5.2 Cases

In each case, "NMA" lists the source tutorials. Read the matching notebook before writing. Every row in a table is one investigation. "Mix-ups" are misconceptions to use as wrong options.

#### Case 1. What can a spike tell us? (W1D1 Model Types)

NMA: W1D1_T1, W1D1_T2, W1D1_T3, W1D1_T4. Uses 734 neurons from the Steinmetz recording.

| Investigation | Lab | Clue |
|---|---|---|
| Who is the typical neuron? | Move a marker along a lopsided histogram, then reveal mean and median | A few loud neurons pull the average up |
| Can two neurons fire equally often and still differ? | Slide the irregularity of ten spikes | The rhythm is in the waits, not the count |
| How could a cell make that rhythm? | Fill a leaky bucket that tips over at a line | Input, a leak and a threshold can produce spikes |
| Why might irregular firing be useful? | Guess the next spike of a regular and an irregular neuron | At a fixed average rate, less predictable spiking has room for more information |

- **Mix-ups:** the mean is the typical neuron; irregular means faulty; a good description is an explanation.
- **Code:** find the waits between spikes, then count them into bins.
- **Report page:** "What, how or why?" One figure of a real neuron's waits, with a sentence saying which kind of model describes it.

#### Case 2. How wrong is your model? (W1D2 Model Fitting)

NMA: W1D2_T1, W1D2_T2, W1D2_T3, W1D2_T4, W1D2_T5, W1D2_T6. This is the foundation for all machine learning later, so take it slowly.

| Investigation | Lab | Clue |
|---|---|---|
| What makes one line better than another? | Drag a line and watch squares grow on each miss | A fit can be scored by its average squared miss |
| Which story makes this data least surprising? | Slide a bell curve over the points and watch their likelihood | Fitting can mean choosing the most likely explanation |
| Would you get the same answer again? | Redraw the data with replacement 1,000 times | Resampling shows how unsure we are |
| Can a model be too good? | Raise a curve's flexibility and compare seen with unseen points | A model can memorise noise |
| How do you test fairly with little data? | Take turns hiding slices of the data | Cross-validation tests on data the model has not seen |

- **Mix-ups:** zero error is the goal; more flexible is always better; a 95% confidence interval holds 95% of the data points; likelihood is the probability that the model is true.
- **Code:** write mean squared error, bootstrap a slope, split train and test sets.
- **Report page:** fit a neuron's response to stimulus strength, with an uncertainty band and an honest test score.

#### Case 3. What exactly are we asking? (W2D1 Modeling Practice)

NMA: W2D1_T1. This case has three investigations and no code. (The third was added while building: the notebook's last steps ask how a model will be judged, and a clue board needs three clues.) NMA's example is the train illusion, when the train beside you moves and you feel that you are moving.

| Investigation | Lab | Clue |
|---|---|---|
| Is this a question or a topic? | Sort vague and testable questions, then repair the vague ones | A good question says what would prove it wrong |
| What must the model include? | Build a model of the train illusion from ingredient cards | A model leaves things out on purpose |
| When is the model good enough? | Compare one score with a coin, a lazy rival and a noise ceiling | Set the bar before you see the score |

- **Mix-ups:** a bigger question is a better one; a more realistic model is always more useful; a hypothesis is a guess about the topic, not a testable prediction.
- **Report page:** the learner's own question about the mouse, their hypothesis, and what would change their mind. The finale returns to it.

#### Case 4. What happens next? (W2D3 Linear Systems)

NMA: W2D3_T1, W2D3_T2, W2D3_T3, W2D3_T4.

| Investigation | Lab | Clue |
|---|---|---|
| Can small steps predict the future? | Step a leaking bath forward and change the step size | Many small updates can follow a smooth change |
| Will it settle, explode or circle? | Change a 2 by 2 table and watch arrows flow | A small table of numbers can decide a system's fate |
| Where does a channel spend its time? | Flip an ion channel between open and closed by chance | Random switching can still have a predictable balance |
| What if there is both a pull and a push? | Combine drift towards home with random kicks | Pull and noise together set how far things wander |
| Can the past predict the next value? | Fit a rule that uses the previous value | A system's rule can be recovered from its history |

- **Mix-ups:** random means unpredictable in every way; at balance, nothing moves; a smaller step changes the system itself.
- **Code:** write one Euler step, simulate a random walk, fit an autoregressive model.
- **Report page:** a simulated "evidence wanders until it decides" trace, used again in Case 13.

#### Case 5. Can you build a neuron? (W2D4 Biological Neuron Models)

NMA: W2D4_T1, W2D4_T2, W2D4_T3. Cold case: W2D4_T4 (spike-timing dependent plasticity).

| Investigation | Lab | Clue |
|---|---|---|
| Why does the same neuron tick or stutter? | Change the mean and the noise of a neuron's input | Noise near the threshold makes firing irregular |
| Do neurons that share input fire together? | Turn up the input two neurons share | Shared input is passed on only in part |
| Is every message equally loud? | Send spikes through a tiring synapse and a strengthening one | Synapses remember recent activity |

- **Mix-ups:** a neuron adds its input for ever; correlated neurons must be connected; synapses are fixed wires.
- **Code:** complete the leaky integrate-and-fire loop, then measure irregularity.
- **Report page:** tune a model neuron to match the rate and irregularity of a recorded one, and state what it still gets wrong.

#### Case 6. How does a crowd make up its mind? (W2D5 Dynamical Systems)

NMA: W2D5_T1, W2D5_T2. Cold case: W2D5_T3.

| Investigation | Lab | Clue |
|---|---|---|
| Where does a self-exciting crowd settle? | Find where "wants to be" meets "is" on a curve | A network can have several resting points |
| Which starting points lead where? | Drop a ball at different starting activities | Where you start can decide where you finish |
| What happens when brakes join in? | Couple an excitatory and an inhibitory group | Excitation and inhibition together can balance or oscillate |

- **Mix-ups:** more excitation always means more activity for ever; a fixed point means the neurons are silent; inhibition only switches things off.
- **Code:** simulate one population, then find its fixed points.
- **Report page:** a network with two resting states, read as "left" and "right", and a note on how far that comparison can be trusted.

#### Case 7. What is hidden in the signal? (W2D2 Signal Processing)

NMA: W2D2_T1, W2D2_T2, W2D2_T3, W2D2_T4.

| Investigation | Lab | Clue |
|---|---|---|
| How often must you look? | Film a spinning wheel at different speeds | Looking too rarely invents patterns that aren't there |
| Which notes are in this chord? | Mix pure waves to match a mystery signal | A signal can be split into simple waves |
| How do you keep only what you need? | Slide a small window along a noisy trace | A filter is a moving weighted sum |
| When did the rhythm change? | Widen and narrow a time window | Sharper timing costs sharper pitch |

- **Mix-ups:** more samples always add information; filtering only removes noise; a frequency chart shows when things happened.
- **Code:** sample a sine wave, smooth a trace, find its strongest frequency.
- **Report page:** split a brain recording into slow waves and fast spikes, and say what the filter may have distorted.

#### Case 8. Can you read the mouse's mind? (W1D3 Generalized Linear Models)

NMA: W1D3_T1, W1D3_T2. First machine learning case. Introduce each term only when the learner has already done the thing: feature, weight, prediction, loss, training, test.

| Investigation | Lab | Clue |
|---|---|---|
| What did this cell just see? | Slide weights over a flickering light's recent past to match an eye cell's spikes | A neuron's response can be a weighted sum of the recent past |
| Can a neuron fire minus two spikes? | Compare a straight-line prediction with one bent to stay above zero | The output rule should suit the data |
| How do neurons vote left or right? | Give each neuron a voting weight, then squash the total into a probability | A decoder is a weighted vote |
| Why is 100% bad news? | Compare training accuracy with accuracy on hidden trials | More neurons than trials makes memorising easy |
| What if weights cost something? | Charge a price for each weight and watch votes fade | A penalty keeps a model simple, and one kind can switch neurons off |

- **Mix-ups:** 100% training accuracy means success; a large weight means that neuron causes the choice; decoding shows how the brain itself reads the signal; a probability of 0.7 means the answer is 70% left.
- **Code:** write the squashing function, then fit and cross-validate a decoder.
- **Report page:** the first choice decoder, compared with always guessing the commoner side. The finale builds on it.

#### Case 9. Is there a simpler picture? (W1D4 Dimensionality Reduction)

NMA: W1D4_T1, W1D4_T2, W1D4_T3, W1D4_T4.

| Investigation | Lab | Clue |
|---|---|---|
| Which side should you photograph? | Rotate a 3D cloud to find its most revealing shadow | Some viewpoints keep more of the variation |
| Can the data choose the angle? | Rotate an axis to capture the most spread | PCA finds the directions of greatest spread |
| How little can you keep? | Rebuild a handwritten digit from more and more pieces | A few components can keep most of a picture |
| Can you trust a pretty map? | Change t-SNE's perplexity on the same data | A map's clusters and distances can mislead |

- **Mix-ups:** PCA picks the most important neurons; most variance means most meaningful; gaps between t-SNE clusters measure real distance.
- **Code:** centre the data, project it, and plot variance explained.
- **Report page:** many neurons drawn as one path through time, with left and right trials coloured, and what was lost by flattening it.

#### Case 10. What is a neural network, really? (W1D5 Deep Learning, part one)

NMA: W1D5_T1. This is an easy place to get lost, so go slowly. The learner builds a network by hand before any training happens. An artificial unit is the Case 8 voter: a weighted sum, then a squash. Nothing else is new until investigation 2.

| Investigation | Lab | Clue |
|---|---|---|
| Have you already built one? | Set three sliders so one unit separates two groups | An artificial unit is a weighted vote and a squash |
| What can't one voter do? | Try to respond when exactly one of two inputs is on. One unit always fails, so add two helpers | Hidden units can solve what a single unit can't |
| Who is to blame for the mistake? | Nudge one weight at a time and see whether the error drops, then let the computer do it for all of them | Training means nudging each weight in the direction that lowers the error |
| Can it read an angle from the brain? | Train a small network on visual cortex responses and watch both training and test error | A network can decode, and it can memorise too |

- **Mix-ups:** artificial neurons work like real ones; the network understands; more layers are always better; training searches every possible setting.
- **Code:** write one unit, chain two layers, take one downhill step. Use NumPy only.
- **Report page:** "Explain a neural network to a friend" in 150 words with the learner's own drawing.

#### Case 11. Does a machine see like a mouse? (W1D5 Deep Learning, part two)

NMA: W1D5_T2, W1D5_T3. Cold case: W1D5_T4.

| Investigation | Lab | Clue |
|---|---|---|
| Can one small stencil search a whole picture? | Slide an edge detector over an image | A convolution looks for the same pattern everywhere |
| What do the units prefer? | Show stripes at every angle to units and to neurons | Units and neurons can both have favourite angles |
| How do you compare a brain with a machine? | Build a "how different do these look?" grid for each, then compare the grids | Two systems can be compared by what they treat as similar |

- **Mix-ups:** a match proves the brain works the same way; the network was trained to copy the neurons; convolution is specific to photographs.
- **Code:** slide a filter by hand, then build and correlate two comparison grids.
- **Report page:** one claim the comparison supports and one it does not.

#### Case 12. How sure should you be? (W3D2 Bayesian Decisions)

NMA: W3D2_T1, W3D2_T2. Cold case: W3D2_T3. Keep NMA's fishing and Astrocat stories, which suit beginners.

| Investigation | Lab | Clue |
|---|---|---|
| Which side are the fish on? | Count outcomes in a grid of 100 imagined days | A new belief combines what you expected with what you saw |
| Who should you trust? | Combine a vague guess with a sharp measurement | The more certain source pulls harder |
| Is the likeliest answer the best choice? | Change the cost of being wrong in each direction | Good decisions weigh beliefs and costs |

- **Mix-ups:** the chance of the evidence given the cause equals the chance of the cause given the evidence; a prior is just bias; the best choice is always the most probable one.
- **Code:** update a belief with counts, then multiply two bell curves on a grid.
- **Report page:** what the mouse should choose when the pictures are faint and one side has been rewarded more often.

#### Case 13. What is happening behind the curtain? (W3D3 Hidden Dynamics)

NMA: W3D3_T1, W3D3_T2, W3D3_T3. Cold cases: W3D3_T4, W3D3_T5.

| Investigation | Lab | Clue |
|---|---|---|
| When have you seen enough? | Gather evidence and choose when to stop | Waiting buys accuracy and costs time |
| Which hidden state are you in? | Guess a switching state from noisy readings | Remembering recent evidence helps when the world changes slowly |
| Where is Astrocat now? | Blend a prediction with a noisy collar reading | Predict, measure, then correct, over and over |

- **Mix-ups:** more evidence is always worth the wait; the reading is the state; a filter should always trust the newest measurement.
- **Code:** simulate evidence building to a limit, then write one predict-and-correct step.
- **Report page:** the learner's own speed and accuracy results from a small in-browser experiment, compared with the model.

#### Case 14. How does the mouse learn what pays? (W3D4 Reinforcement Learning)

NMA: W3D4_T1, W3D4_T2, W3D4_T3, W3D4_T4.

| Investigation | Lab | Clue |
|---|---|---|
| What does surprise teach? | Pair a light with juice and watch the surprise move earlier | Learning can be driven by the gap between expected and received |
| Stick or explore? | Play a row of slot machines against an agent | Some exploring avoids settling for second best |
| How can a late reward teach an early step? | Watch value spread backwards through a maze | Value can pass back from one step to the one before |
| Is it worth imagining? | Give the agent practice runs in its head | A model of the world lets an agent learn from replay |

- **Mix-ups:** reward itself is the learning signal; the best agent never explores; a faster learning rate is always better.
- **Code:** update one value, choose with epsilon-greedy, complete the Q-learning line.
- **Report page:** an agent that learns the left or right task, compared with the learner's own play.

#### Case 15. Did it cause it? (W3D5 Network Causality)

NMA: W3D5_T1, W3D5_T2, W3D5_T3, W3D5_T4.

| Investigation | Lab | Clue |
|---|---|---|
| What happens if you poke it? | Switch neurons on at random and watch who responds | Random interventions can reveal cause |
| When does correlation fool you? | Grow the network and watch the correlation map drift from the true wiring | Hidden shared causes create false links |
| Can a regression see what is missing? | Hide neurons and refit | A model misjudges links when it can't see a shared cause |
| Can nature run the experiment for you? | Use an outside nudge that affects only one link in the chain | An instrument can isolate cause, if its assumptions hold |

- **Mix-ups:** a strong correlation implies cause; more data fixes confounding; controlling for the measured neurons is enough.
- **Code:** compare perturbed with unperturbed activity, then do two-stage regression.
- **Report page:** a review of the learner's own Case 8 decoder: what it shows, what it can't show, and the experiment that would settle it.

### 5.3 Finale: left or right?

The learner answers the question they wrote in Case 3. Give them a guided route with checkpoints, because some reviewers of the live NMA course found its open-ended projects hard to scope.

1. Reread the question and hypothesis from Case 3 and revise them.
2. Look at the data and write down three things noticed.
3. Set a baseline: how well does always guessing the commoner side do?
4. Choose one decoder from Case 8, 9 or 10 and give a reason.
5. Test it on hidden trials and show the uncertainty.
6. Try to break it: shuffle the choices, drop neurons, and look at the trials it gets wrong.
7. Write the conclusion, including one thing the result does not show.

Offer three ready-made questions for anyone who wants one: How many neurons are enough? Does a curved model beat a straight one? Which trials fool the decoder?

The Case Report collects every page and prints cleanly to PDF. A null result earns the same certificate as a positive one. Say so on the page.

## 6. Teaching maths, Python and machine learning

### 6.1 Maths: five views of every equation

Never show an equation alone. The `Equation` component always offers, in this order:

1. **Picture**: the lab the learner has just used
2. **Words**: the equation as a spoken sentence
3. **Numbers**: one worked line with small numbers
4. **Symbols**: tap any symbol for its plain meaning, and the matching lab control lights up
5. **Code**: the same line in Python

Show at most one new equation per investigation. Derivations go in an optional "Show me why" drawer. Every symbol in the course also has an entry in the searchable glossary.

### 6.2 Python: a ladder from reading to writing

| Level | The learner | Used in |
|---|---|---|
| Run | Reads working code, predicts its output, changes one value | First use of any idea |
| Arrange | Puts shuffled lines in order | Track C, when a structure is new |
| Fill | Completes one marked gap | Prep Course lessons, harder ideas in the main course |
| Write | Writes a short function that has tests | Practice sets, Checkpoints, and most main course tasks |

- Never ask for more than one new piece of syntax at a time.
- Keep code tasks under 15 lines, with full-word names such as `spike_times`.
- Turn every Python error into a plain question, with the real message one tap away.
- Hovering or tapping a line explains it in one sentence.
- In the main course, a learner can skip a code task, read the walkthrough and still earn the clue. Checkpoints and the Qualifying Case can't be skipped.
- Link to NMA's advice on AI tools: write it yourself first, and don't copy code you don't understand.

### 6.3 Machine learning: one idea, growing

All machine learning cases reuse one diagram with the same colours and layout: **inputs, weights, total, output rule, prediction, error**. Each case changes only one part of it.

| Case | What changes |
|---|---|
| Track G | One guess with knobs, small enough to do by hand |
| 2 Model fitting | One input, one weight, error as squared misses |
| 8 Encoding and decoding | Many inputs, an output rule, a price on weights |
| 9 Finding the pattern | No right answers given: look for structure in the inputs |
| 10 Neural networks | Voters feed other voters, and weights learn by small steps |
| 11 Seeing like a brain | The same weights slide across an image |

Each time a machine learning word appears, answer three questions on screen: What is it in everyday life? What is it in this experiment? What would go wrong without it?

## 7. Technical design

### 7.1 Choices

| Need | Choice | Why |
|---|---|---|
| Site | Vite, React, TypeScript in strict mode | A static site that GitHub Pages hosts free |
| Routing | Hash routes (`#/case/c01/i2`) and `base: "./"` | Deep links work on Pages without server settings |
| Content | Typed data files checked with Zod | Teaching rules are enforced by the build |
| Simulations | Plain TypeScript functions with a seeded random generator | Fast, testable, works on phones |
| Charts | Small in-house SVG and canvas components | Consistent, accessible, few dependencies |
| Python | Pyodide in a Web Worker | Real Python with nothing to install |
| Editor | CodeMirror 6 | Works on touch screens and with keyboards |
| Maths | KaTeX | Fast, with accessible output |
| Progress | `localStorage`, with export and import to a file | No accounts, no server, no personal data collected |
| Tests | Vitest, Playwright, axe-core | Logic, full journeys, accessibility |

Use current stable versions and commit the lockfile. No backend, analytics, cookies or API keys. The repository is public, so any key in it would be public too.

**Tested on 22 December 2026 with Pyodide 314.0.8 (Python 3.14):** core Python runs, and its package list includes NumPy, SciPy, Matplotlib, scikit-learn and statsmodels. **PyTorch, MNE and Numba are not available.** So:

- Cases 10 and 11 use small NumPy networks and TypeScript labs. Link to NMA's own notebooks for learners who want PyTorch.
- Case 7 uses SciPy where NMA uses MNE.
- Check any package against `pyodide-lock.json` before relying on it.

**Limits to design around**

- Python is about 13 MB of files, before compression and before any packages. Load it only when a learner opens a code task, show progress, and let the rest of the page work meanwhile.
- GitHub Pages can't set the headers that would let a page interrupt running Python. To stop an endless loop, terminate the worker and start another.
- If Python can't load, offer the same task as an Arrange exercise, so nobody is blocked in a lesson.

### 7.2 Repository layout

```text
NMA-INTERACTIVE/
├── CLAUDE.md                  short working rules (see 7.6)
├── README.md                  what it is, live link, credits
├── LICENSE                    BSD-3-Clause, for code
├── LICENSE-CONTENT.md         CC BY 4.0, for teaching content
├── ATTRIBUTION.md             NMA, datasets, papers
├── docs/
│   ├── BUILD_PROMPT.md        this file
│   └── PROGRESS.md            phase status, decisions, open problems
├── .github/workflows/         ci.yml, deploy.yml
├── public/data/               small prepared datasets, each with a source note
├── tools/data/                scripts that made those files
├── src/
│   ├── app/                   routes, layout, theme, error screens
│   ├── engine/                schema.ts, player state, hints, clue board, practice, checkpoints, second look
│   ├── beats/                 one component per beat kind
│   ├── components/            Equation, ModelDiagram, Glossary, Plot, Slider, HintPanel
│   ├── labs/                  <lab-id>/{sim.ts, Lab.tsx, sim.test.ts}, registry.ts
│   ├── python/                python.worker.ts, harness.py, client.ts, CodeBeat.tsx
│   ├── progress/              store.ts, migrate.ts, backup.ts
│   └── report/                Case Report pages and print styles
├── content/
│   ├── prep/                  a/ to g/, each with lessons, practice.ts and checkpoint.ts
│   ├── qualifying-case/
│   ├── cases/                 c01/{case.ts, i1.ts, …, board.ts, project.ts}
│   ├── cold-cases/
│   ├── glossary.ts
│   └── misconceptions.ts      id, the belief, why it is tempting, a counterexample
└── tests/                     content, solutions, journeys, accessibility
```

### 7.3 Content schema

The live schema is `src/engine/schema.ts`. Where it differs from this first version, follow the live one. The main difference: an equation is a list of `parts` (plain text or a symbol the learner can tap), not TeX, and it carries its line of `code`.

Content that breaks the teaching rules must fail the build. This schema has been run and rejects an investigation that names a concept too early or has a wrong option with no misconception.

```ts
import { z } from "zod";

const question = z.string().refine((s) => s.trim().endsWith("?"), "must be a question");
const plain = z.string().min(1).max(700); // about 120 words

/** Help ladder. Always four rungs, always free to use. */
const Hints = z.object({
  nudge: question,       // a question that redirects attention
  pointer: plain,        // where to look
  similar: plain,        // a worked example with different numbers
  walkthrough: plain,    // the full reasoning, then the answer
});

const Option = z.object({
  id: z.string(),
  text: z.string(),
  correct: z.boolean().default(false),
  misconception: z.string().optional(), // id in content/misconceptions.ts
  followUp: question,    // asked whatever the learner picks
});

const Choice = z.object({ prompt: question, options: z.array(Option).min(2).max(4), hints: Hints });
const base = { id: z.string() };

export const Beat = z.discriminatedUnion("kind", [
  z.object({ ...base, kind: z.literal("scene"), text: plain, visual: z.string().optional() }),
  // Commit to a guess. Never marked right or wrong at this point.
  z.object({ ...base, kind: z.literal("predict"), ...Choice.shape }),
  z.object({
    ...base, kind: z.literal("lab"),
    lab: z.string(), // id in the lab registry
    task: plain,
    goal: z.object({ metric: z.string(), op: z.enum([">=", "<="]), value: z.number() }),
    hints: Hints,
  }),
  // Puts the learner's own prediction beside what the lab showed.
  z.object({ ...base, kind: z.literal("confront"), predictId: z.string(), finding: plain, ask: question }),
  // Free text. The learner compares it with key ideas; the app never grades it.
  z.object({ ...base, kind: z.literal("explain"), ask: question, keyIdeas: z.array(z.string()).min(2).max(4), sample: plain }),
  // The technical word and symbols arrive only here.
  z.object({
    ...base, kind: z.literal("name"), term: z.string(), meaning: plain,
    equation: z.object({
      tex: z.string(), spoken: z.string(), numbers: z.string(),
      symbols: z.array(z.object({ tex: z.string(), means: z.string(), labParam: z.string().optional() })).min(1),
    }).optional(),
  }),
  z.object({ ...base, kind: z.literal("transfer"), ...Choice.shape }),
  z.object({
    ...base, kind: z.literal("code"),
    level: z.enum(["run", "arrange", "fill", "write"]),
    task: plain, starter: z.string(), solution: z.string(),
    packages: z.array(z.enum(["numpy", "scipy", "matplotlib", "scikit-learn"])).default([]),
    tests: z.array(z.object({ name: z.string(), code: z.string(), ask: question })).min(1),
    hints: Hints,
  }),
  z.object({ ...base, kind: z.literal("clue"), clueId: z.string(), text: plain }),
]);

export const Investigation = z.object({
  id: z.string(), title: z.string(), question: question, minutes: z.number().max(30),
  nmaSource: z.array(z.string().regex(/^W\dD\d_T\d{1,2}$/)).default([]), // may be empty in Prep tracks B and G only
  needsLessons: z.array(z.string()).default([]),
  beats: z.array(Beat).min(6),
}).superRefine((inv, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: "custom", message: `${inv.id}: ${message}` });
  if (!inv.nmaSource.length && !/^prep-[bg]/.test(inv.id)) fail("needs an NMA source");
  const at = (k: string) => inv.beats.findIndex((b) => b.kind === k);
  for (const k of ["predict", "lab", "confront", "explain", "name", "transfer", "clue"])
    if (at(k) < 0) fail(`missing a "${k}" beat`);
  if (!(at("predict") < at("lab") && at("lab") < at("confront") && at("confront") < at("name")))
    fail("order must be predict, lab, confront, then name");
  if (inv.beats.at(-1)?.kind !== "clue") fail("must end by awarding a clue");
  const ids = inv.beats.map((b) => b.id);
  if (new Set(ids).size !== ids.length) fail("beat ids must be unique");
  for (const b of inv.beats) {
    if (b.kind === "confront" && !inv.beats.some((p) => p.kind === "predict" && p.id === b.predictId))
      fail(`${b.id} points at a prediction that does not exist`);
    if (b.kind === "predict" || b.kind === "transfer") {
      if (b.options.filter((o) => o.correct).length !== 1) fail(`${b.id} needs exactly one correct option`);
      for (const o of b.options)
        if (!o.correct && !o.misconception) fail(`${b.id}/${o.id} needs a misconception id`);
    }
  }
});
export type Investigation = z.infer<typeof Investigation>;
export type InvestigationInput = z.input<typeof Investigation>;
```

Add matching schemas for cases, clue boards, projects, glossary entries, practice sets and Checkpoints. Every "can do" line in 5.1 becomes a skill with an id. Every skill must be taught by a lesson, practised, and tested by a Checkpoint. A practice generator takes a seed and returns a prompt, the answer, the likely wrong answers with a question for each, and the four hints. A clue board names its case's clues, its false statements, its blanks and one follow-up question per blank.

### 7.4 Model investigation

This is the standard for tone, length and depth. It passes the schema above, and its code task has been run in Pyodide.

```ts
import type { InvestigationInput } from "./schema";

export const gapsBetweenSpikes: InvestigationInput = {
  id: "c01-i2", title: "Same count, different neuron", minutes: 15,
  question: "Can two neurons fire equally often and still behave differently?",
  nmaSource: ["W1D1_T1"], needsLessons: ["C3", "C4"],
  beats: [
    { id: "s1", kind: "scene", visual: "two-spike-rows",
      text: "Two neurons were recorded for one second. Each dot is a spike, a tiny electrical pulse. Your assistant counted ten dots in both rows and wrote: \"Identical neurons. Case closed.\"" },
    { id: "p1", kind: "predict", prompt: "Before you test it, is the assistant right to close the case?",
      options: [
        { id: "a", text: "Yes. Ten spikes is ten spikes.", misconception: "count-is-everything",
          followUp: "If two songs each have ten drum beats, must they have the same rhythm?" },
        { id: "b", text: "No. Something besides the count could differ.", correct: true,
          followUp: "What would you measure to show your assistant the difference?" },
        { id: "c", text: "You can't tell from only one second.", misconception: "more-data-fixes-everything",
          followUp: "More recording would help, but what would you look for in it?" },
      ],
      hints: {
        nudge: "What do you notice if you look at the empty spaces instead of the dots?",
        pointer: "Compare the first three dots in the top row with the first three in the bottom row.",
        similar: "Two buses each come six times an hour. One comes every ten minutes. The other sends three at once, then nothing for half an hour. Same count, very different wait.",
        walkthrough: "The count is the same, but the spacing is not. One row is even and the other is clumpy, so the count alone can't show that they match.",
      } },
    { id: "l1", kind: "lab", lab: "spike-gaps",
      task: "Drag \"irregularity\" and watch the bars, which show how long the waits between spikes are. Keep going until the unevenness score reaches 0.6. Watch what happens to the count.",
      goal: { metric: "cv", op: ">=", value: 0.6 },
      hints: {
        nudge: "Which of the two readouts moves when you drag, and which one stays still?",
        pointer: "Drag the slider to the right and look at the unevenness score under the bars.",
        similar: "Waits of 10, 10 and 10 are perfectly even, so their unevenness is 0. Waits of 2, 5 and 23 also average 10, but they are very uneven.",
        walkthrough: "Move irregularity to its maximum. The count stays at ten while the bars spread out and the score passes 0.6.",
      } },
    { id: "k1", kind: "confront", predictId: "p1",
      finding: "The count never moved from ten, but the waits went from all alike to very mixed.",
      ask: "What does that say about the note your assistant wrote?" },
    { id: "e1", kind: "explain", ask: "How would you explain to your assistant what the count misses?",
      keyIdeas: ["The count says how many spikes there were", "The waits say how they were spaced", "Two neurons can match on one and differ on the other"],
      sample: "Counting tells you how busy a neuron was. It doesn't tell you its rhythm. For that you need the waits between spikes." },
    { id: "n1", kind: "name", term: "Inter-spike interval (ISI)",
      meaning: "The wait between one spike and the next. You have been measuring these already.",
      equation: { tex: "ISI_i = t_{i+1} - t_i", spoken: "Each wait is the time of the next spike minus the time of this one.",
        numbers: "Spikes at 20 and 25 milliseconds: 25 - 20 = a wait of 5 milliseconds.",
        symbols: [
          { tex: "t_i", means: "the time of this spike" },
          { tex: "t_{i+1}", means: "the time of the next spike" },
          { tex: "i", means: "which spike we are on: first, second, third" },
        ] } },
    { id: "t1", kind: "transfer", prompt: "A new neuron spikes at 0, 20, 25 and 50 ms. What are its waits?",
      options: [
        { id: "a", text: "20, 5 and 25 ms", correct: true, followUp: "Why are there three waits when there are four spikes?" },
        { id: "b", text: "0, 20, 25 and 50 ms", misconception: "times-are-intervals",
          followUp: "Those are the moments it fired. How long did it wait between the first two?" },
        { id: "c", text: "20, 25 and 50 ms", misconception: "always-measure-from-zero",
          followUp: "Those are waits since the start. How long after the spike at 20 did the one at 25 come?" },
      ],
      hints: {
        nudge: "If you stood at the second spike, how long would you wait for the third?",
        pointer: "Take neighbours in pairs: 0 and 20, then 20 and 25, then 25 and 50.",
        similar: "Spikes at 3, 10 and 12 have waits of 7 and 2.",
        walkthrough: "20 - 0 = 20, then 25 - 20 = 5, then 50 - 25 = 25. The waits are 20, 5 and 25.",
      } },
    { id: "c1", kind: "code", level: "fill",
      task: "Teach the computer to do what you just did. Replace the ___ so the function returns every wait.",
      starter: "def find_waits(times):\n    waits = []\n    for i in range(len(times) - 1):\n        waits.append(times[i + 1] - ___)\n    return waits\n",
      solution: "def find_waits(times):\n    waits = []\n    for i in range(len(times) - 1):\n        waits.append(times[i + 1] - times[i])\n    return waits\n",
      tests: [
        { name: "Matches your answer by hand", code: "assert find_waits([0, 20, 25, 50]) == [20, 5, 25]",
          ask: "Your code should give 20, 5 and 25 here. Which two spikes is it subtracting?" },
        { name: "Works for a new neuron", code: "assert find_waits([3, 10, 12]) == [7, 2]",
          ask: "Does your answer depend on the numbers in the first example?" },
        { name: "One spike has no waits", code: "assert find_waits([5]) == []",
          ask: "How many waits can there be if there is only one spike?" },
      ],
      hints: {
        nudge: "times[i + 1] is the next spike. What would you call this spike?",
        pointer: "The loop counts with i. Look at how the next spike is written, then write this one.",
        similar: "To get price rises from a list called prices: prices[i + 1] - prices[i].",
        walkthrough: "A wait is the next time minus this time. This time is times[i], so the line is waits.append(times[i + 1] - times[i]).",
      } },
    { id: "z1", kind: "clue", clueId: "c01-rhythm", text: "Neurons with the same spike count can have very different rhythms. The pattern is in the waits." },
  ],
};
```

For its lab, place ten spikes in one second. At irregularity 0 they are evenly spaced. At 1 they fall at random times. In between, blend the two. The unevenness score is the standard deviation of the waits divided by their mean. Choose a fixed seed and test that it reaches the goal, because in a trial of 200 seeds, 14 never reached 0.6.

### 7.5 Running Python safely

`harness.py` checks a learner's code and turns errors into questions. It has been run in Pyodide with a correct answer, an unfilled gap, a wrong answer, a misspelled name, a syntax error and a call to `sys.exit()`.

```python
import json

QUESTIONS = {
    "SyntaxError": "Python could not read this line. Is a bracket, colon or quote missing?",
    "IndentationError": "The spaces at the start of a line tell Python what belongs together. Do these lines match?",
    "NameError": "Python has not met this name yet. Is it spelled the same everywhere?",
    "TypeError": "Two things were combined that do not fit together. What kind of thing is each one?",
    "IndexError": "You asked for an item past the end of the list. How many items does it have?",
    "ZeroDivisionError": "Something was divided by zero. Which number could be zero here?",
}

def _error(exc):
    kind = type(exc).__name__
    line = getattr(exc, "lineno", None)
    if line is None:
        tb = exc.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "learner.py":
                line = tb.tb_lineno
            tb = tb.tb_next
    return {"kind": kind, "line": line, "detail": str(exc),
            "ask": QUESTIONS.get(kind, "What was this line meant to do?")}

def check(source, tests_json):
    """Run learner code, then each test. Always returns JSON, never raises."""
    if "___" in source:
        return json.dumps({"status": "blank", "tests": []})
    space = {"__name__": "learner"}
    try:
        exec(compile(source, "learner.py", "exec"), space)
    except (Exception, SystemExit) as exc:
        return json.dumps({"status": "error", "error": _error(exc), "tests": []})
    results = []
    for test in json.loads(tests_json):
        try:
            exec(compile(test["code"], "test.py", "exec"), dict(space))
            results.append({"name": test["name"], "passed": True})
        except AssertionError:
            results.append({"name": test["name"], "passed": False, "ask": test["ask"]})
        except (Exception, SystemExit) as exc:
            results.append({"name": test["name"], "passed": False, "error": _error(exc), "ask": test["ask"]})
    done = all(r["passed"] for r in results)
    return json.dumps({"status": "passed" if done else "failed", "tests": results})
```

`python.worker.ts` is a starting point. It has not been run in a browser, so test it in Phase 2.

```ts
import { loadPyodide, version, type PyodideInterface } from "pyodide";
import harness from "./harness.py?raw";

let ready: Promise<PyodideInterface> | undefined;

async function boot() {
  const py = await loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/` });
  py.runPython(harness);
  return py;
}

self.onmessage = async (e: MessageEvent<{ id: number; source: string; tests: unknown[]; packages: string[] }>) => {
  const { id, source, tests, packages } = e.data;
  try {
    const py = await (ready ??= boot());
    if (packages.length) await py.loadPackage(packages);
    self.postMessage({ id, type: "started" }); // the caller starts its time limit here
    const check = py.globals.get("check");
    self.postMessage({ id, type: "result", result: JSON.parse(check(source, JSON.stringify(tests))) });
    check.destroy();
  } catch (err) {
    ready = undefined; // let the learner retry after a failed download
    self.postMessage({ id, type: "unavailable", detail: String(err) });
  }
};
```

`client.ts` owns the worker. It starts a 10 second limit on the `started` message, so a slow download never counts as slow code. At the limit it terminates the worker, starts a new one, and asks: "Your code is still running. Is there a loop that never ends?" Extend the harness to return printed text and Matplotlib figures, with a cap on output length.

### 7.6 Contents of CLAUDE.md

Keep it under 60 lines:

- One line on the project, and a pointer to `docs/BUILD_PROMPT.md` and `docs/PROGRESS.md`. Read both at the start of a session.
- Commands: `npm run dev`, `npm run check` (types, lint, unit, content and solution tests), `npm run e2e`, `npm run build`.
- The writing rules in section 8.
- "Read the NMA notebook before writing its case."
- "Never weaken a schema rule or a test to make content pass. Fix the content."
- "Update `docs/PROGRESS.md` before ending a session."

### 7.7 Saved progress

Store a version number, finished beats, skill results, Checkpoint attempts, first predictions, hints opened, clues, stars, written answers and report pages. Migrate old versions and never discard data silently. If storage is blocked or full, say so and offer the export file. Remind learners once per act to export, because clearing the browser erases progress. State on the About page that everything stays on their device.

### 7.8 Data

NMA's notebooks load real recordings from `osf.io` and stream one from `api.dandiarchive.org`. A browser should not fetch these directly.

1. Write a script in `tools/data/` that downloads the original, keeps only what a lab needs, and saves it under `public/data/`. Aim for under 2 MB per case.
2. Before committing a dataset, find its licence. Record the source, licence, citation and every change made in a note beside the file. If the licence does not allow sharing, or you can't find it, do not commit the data.
3. If data is unavailable, use a simulation and label it **"Simulated data"** on the lab itself. Never present simulated data as real.

| Data | Used by NMA in | Used here in |
|---|---|---|
| Steinmetz spike times | W1D1_T1, W1D1_T3 | Case 1, Case 5 |
| Steinmetz choices and spike rates | W1D3_T2 | Case 8, Case 9, finale |
| Retinal ganglion cells (Uzzell and Chichilnisky, 2004) | W1D3_T1 | Case 8 |
| Mouse visual cortex responses to stripes (Stringer) | W1D5_T1, W1D5_T2, W1D5_T3 | Cases 10 and 11 |
| Neuropixels recording (International Brain Laboratory) | W2D2_T3 | Case 7 |

Check what each file contains before designing around it. If the choices file has no timing within a trial, draw Case 9's path from another source or from labelled simulated data.

## 8. Writing rules

- Plain English that a 14-year-old could follow. Sentences average under 18 words.
- At most 120 words on screen before the learner does something.
- Define every technical word at first use, in the same sentence, and add it to the glossary.
- Use one everyday comparison per idea. Then say where the comparison breaks down.
- Never write "simply", "just", "obviously", "clearly" or "trivial".
- Say "we don't know" where the science is unsettled. A model that fits is not proof that the brain works that way.
- Write original explanations. Adapt NMA's ideas and exercises with credit, rather than pasting its text.

## 9. Look and feel

- It should feel like a well-kept field notebook crossed with an evidence board: calm, tactile and grown-up. Not a cartoon, and not a dashboard. The one exception is the short intro before each lesson (3.4), drawn in the same ink.
- One investigation step at a time, in a single reading column, with the lab beside it on wide screens and above it on phones.
- One accent colour for things the learner can move. Use the same colour for the matching symbol and line of code.
- Earning a clue is the one celebratory moment: a card is pinned to the board. Keep it under a second, and skip the motion when reduced motion is set.
- Design light and dark themes, and phones from 360 px wide.
- The home page shows one large "Continue" button and the map. A new learner starts the first investigation within two taps.

## 10. Accessibility

Meet WCAG 2.2 AA. In particular: everything works by keyboard; every drag has a slider or button alternative; every chart has a text summary that updates with the lab; meaning never depends on colour alone; touch targets are at least 44 px; the code editor can be left with the keyboard; nothing is timed.

## 11. Quality checks

`npm run check` must cover:

1. **Content**: every file passes its schema. All clue, misconception, glossary, lab and lesson references exist. Each clue board can be solved from its own case's clues.
2. **Coverage**: all 22 of NMA's pre-course tutorials are used by a Prep lesson, and all 52 main course tutorials by an investigation, project or cold case. Every item on NMA's prerequisites page maps to a skill.
3. **Practice**: run every generator with 500 seeds. Each answer must be correct, sensible in size, and different from its wrong answers.
4. **Code tasks**: run each one through the real harness in Pyodide. The solution must pass, and the starter must not.
5. **Labs**: each simulation is tested against a known result, and each goal is reachable with the fixed seed. Check that the claim in the clue is true in the simulation.
6. **Language**: flag banned words, long sentences, and technical terms with no glossary entry.

`npm run e2e` plays a full investigation as a learner who gets everything wrong and opens every hint, and must still earn the clue. It also fails a Checkpoint, follows the link to the right lesson, and passes on a retake. It runs one investigation by keyboard only, one at 360 px, and axe-core on every screen type.

Before finishing a phase, open the site yourself, play through what you built, and look at screenshots in both themes. Then reread the content as someone who has never seen an equation, and fix whatever loses them.

## 12. Phases

Work on a branch named `phase-N-short-name`. At the end of each phase, update `docs/PROGRESS.md`, open a pull request, and stop. The live site updates when the owner merges it, so give them the link and say which button to press. Never merge it yourself. In your final message, tell the owner in plain English what to try, what you are unsure of, and what you need. The owner is not technical, so don't ask them to read code.

| Phase | Build | Finished when |
|---|---|---|
| **0. Foundations** | Repository layout, CLAUDE.md, licences, CI and deploy workflows, theme, and a map listing every track and case | The map is live on GitHub Pages |
| **1. Engine and first tracks** | Every beat type except code, hints, clue board, practice sets, Checkpoints, progress, glossary, Tracks A and B | A beginner can go from the home page to passing Checkpoint A |
| **2. Python** | The Python worker, code editor and code tasks, Track C | A learner who has never coded can write a function from an empty box |
| **3. Chance** | Track D, second look | Checkpoint D passes all section 11 checks |
| **4. Change, arrows and tables** | Tracks E and F | Checkpoints E and F pass all section 11 checks |
| **5. Machine learning basics** | Track G, the Qualifying Case, the locked door to Case 1 | A beginner can finish the Qualifying Case |
| **6. Act 1** | Cases 1 to 3, Case Report pages | A learner can go from locked door to three report pages |
| **7. Act 2** | Cases 4 to 6 | All section 11 checks pass |
| **8. Reading the code** | Cases 7 to 9 | The first choice decoder is tested on hidden trials |
| **9. Deep learning** | Cases 10 and 11 only | A playtester can explain a neural network without jargon |
| **10. Act 4** | Cases 12 to 15 | All section 11 checks pass |
| **11. Finale and launch** | Finale, printable report, certificate, cold cases, About page | A newcomer can go from the first page to a finished report |

Every phase that adds lessons or cases also adds their animated intros (3.4).

To start a phase, the owner pastes: **"Do Phase N from docs/BUILD_PROMPT.md, then stop and tell me what to try."**

**Playtests** come after Phases 1, 2, 5, 6 and 9. The owner and one or two other beginners use what was built and note each place they got lost. The owner then pastes: **"Here is where people got lost: … Fix these, and update the writing rules if needed."** Fix them before starting the next phase.

If a phase is too large for one session, finish whole lessons or investigations, record where you stopped in `docs/PROGRESS.md`, and say so. A complete case beats three half-built ones.

**Phase 0 first steps**

1. Save everything from "BUILD PROMPT" down as `docs/BUILD_PROMPT.md`.
2. Clone `https://github.com/NeuromatchAcademy/course-content` and `https://github.com/NeuromatchAcademy/precourse` outside this repository. The notebooks are in `tutorials/W*/student/`.
3. Follow [Vite's GitHub Pages guide](https://vite.dev/guide/static-deploy) for the deploy workflow.
4. Ask the owner to set Settings, Pages, Source to "GitHub Actions".
5. If your environment blocks `cdn.jsdelivr.net`, `osf.io` or `api.dandiarchive.org`, ask the owner to allow them. The first is needed to test NumPy tasks, and the others to prepare real data.

## 13. Credit

- NMA's course content is licensed CC BY 4.0 and its code BSD-3-Clause. Credit Neuromatch Academy, link to the source and both licences, and say that the material was changed.
- Put "An independent project, not affiliated with or endorsed by Neuromatch Academy" in the footer and README. Do not use NMA's logo.
- Link each investigation to the NMA tutorial it came from.

## 14. Do not

- Add accounts, a database, an AI tutor or any paid service. An AI tutor would need a server to keep its key secret. Raise it with the owner after launch.
- Ship a case with placeholder text, a dead button or "coming soon" inside an investigation. Unbuilt cases appear on the map as "Not open yet".
- Claim that something works unless you ran it.
