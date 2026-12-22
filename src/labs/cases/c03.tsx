import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";

const subjects = ["The brain", "Seeing the next train move", "Everything we feel"];
const verbs = ["is linked to", "makes more people press \"I am moving\"", "is truly fascinating"];
const conditions = ["in some way or other", "the longer the train fills their view", "because minds work like that"];
const against = ["Nothing could", "People press equally often with a short view", "Somebody finds it boring"];

const mendQuestion = makeLab({
  controls: { subject: pickOne("What do you change?", subjects), verb: pickOne("What do you measure?", verbs), condition: pickOne("When should it happen?", conditions), sink: pickOne("What would sink it?", against) },
  data: "none",
  view: ({ subject, verb, condition, sink }) => (
    <div className="ticket">
      <p><strong>Your claim:</strong> {subjects[subject]} {verbs[verb]}, {conditions[condition]}.</p>
      <p><strong>It would be mistaken if:</strong> {against[sink]!.charAt(0).toLowerCase() + against[sink]!.slice(1)}.</p>
    </div>
  ),
  read: ({ subject, verb, condition, sink }) => ({ "Can you change it?": subject === 1 ? "yes" : "no", "Can you count it?": verb === 1 ? "yes" : "no", "Could it fail?": condition === 1 && sink === 1 ? "yes" : "no" }),
  missions: [
    { text: "\"The brain is linked to motion, in some way or other.\" Start by naming something you can switch on and off.", ok: ({ subject }) => subject === 1, solve: { subject: 1 }, yes: "Now an experiment is in sight. You can play that film, or leave it out.", ask: "Which of the three could you show to one group of people, and not to another?" },
    { text: "Now say what you would count.", ok: ({ subject, verb }) => subject === 1 && verb === 1, solve: { verb: 1 }, yes: "A key press can be counted. A feeling can't, until somebody reports it.", ask: "What would you write in a column of your data table?" },
    { text: "Last, say when it should happen, and which result would sink your claim.", ok: ({ subject, verb, condition, sink }) => subject === 1 && verb === 1 && condition === 1 && sink === 1, solve: { condition: 1, sink: 1 }, yes: "From a topic to a testable claim. If the length of the view makes no difference, you will know that you were mistaken.", ask: "Which condition could you check with a clock? And what would you see if it were false?" },
  ],
  after: "All three are done. Mix up the parts again. Which single change makes the claim impossible to test?",
});

/** The chance of feeling "I am moving", for a model made of some of the ingredients. */
const scenes = ["Next train leaves", "Your train leaves", "Eyes shut, no move"];
const real = [0.6, 0.95, 0.05];
export function felt(eyes: number, balance: number, noise: number): number[] {
  if (!eyes && !balance) return [0, 0, 0];
  const push = [eyes ? 1 : 0, (eyes ? 1 : 0) + (balance ? 1 : 0), 0];
  const need = balance && eyes ? 0.8 : 0.5;
  return push.map((p) => (noise ? 1 / (1 + Math.exp(-(p - need) * 3.2)) : p > need ? 1 : 0));
}
const off = (guess: number[]) => Math.max(...guess.map((g, i) => Math.abs(g - real[i]!)));

const ingredients = makeLab({
  controls: { eyes: pickOne("What the eyes see", ["Eyes: out", "Eyes: in"]), balance: pickOne("The balance organ", ["Balance organ: out", "Balance organ: in"]), noise: pickOne("Noise", ["Noise: out", "Noise: in"]), seat: pickOne("Colour of the seats", ["Seat colour: out", "Seat colour: in"]), cells: pickOne("Every neuron", ["Every neuron: out", "Every neuron: in"]) },
  view: ({ eyes, balance, noise }) => { const guess = felt(eyes, balance, noise); return <Chart summary={`How often people feel that they move. ${scenes.map((s, i) => `${s}: people ${Math.round(100 * real[i]!)} percent, model ${Math.round(100 * guess[i]!)} percent`).join(". ")}.`} x={{ label: scenes.map((s, i) => `${i + 1}: ${s}`).slice(0, 2).join("   "), min: 0, max: 3, ticks: [] }} y={{ label: "Feel that they move", min: 0, max: 1, ticks: [0, 0.5, 1] }} bars={guess.flatMap((g, i) => [{ from: i + 0.15, to: i + 0.45, high: real[i]!, tone: "other" as const }, { from: i + 0.55, to: i + 0.85, high: g, tone: "main" as const }])} labels={scenes.map((_, i) => ({ at: [i + 0.44, 1.02] as const, text: String(i + 1) }))} />; },
  read: ({ eyes, balance, noise, seat, cells }) => ({ "Ingredients in use": eyes + balance + noise + seat + cells, "Largest gap to people": `${Math.round(100 * off(felt(eyes, balance, noise)))}%` }),
  missions: [
    { text: "One ingredient only: make a model that feels the illusion when the next train leaves.", ok: ({ eyes, balance, noise, seat, cells }) => eyes === 1 && balance + noise + seat + cells === 0, solve: { eyes: 1 }, yes: "The eyes see motion, and the model says \"I'm moving\". But it says so every single time, and people don't.", ask: "You sit still, and only the picture outside moves. Which sense tells you about that?" },
    { text: "People differ from one time to the next. Get the largest gap down to 10% or less.", ok: ({ eyes, balance, noise, seat, cells }) => off(felt(eyes, balance, noise)) <= 0.1 && seat + cells === 0, solve: { balance: 1, noise: 1 }, yes: "Eyes and balance organ disagree, and noise decides who wins. Three ingredients are enough.", ask: "What tells you that you are not speeding up? And what makes you answer differently each time?" },
    { text: "\"More is better!\" Put every ingredient in, and look at the gap.", ok: (v) => Object.values(v).every((n) => n === 1), solve: { seat: 1, cells: 1 }, yes: "The gap didn't move. The model only got harder to build, to run and to understand.", ask: "Are all five ingredients in now?" },
  ],
  after: "All three are done. Which two would you leave out in your report, and how would you defend that?",
});

const bars = [{ name: "A coin", at: 50 }, { name: "Always right", at: 58 }, { name: "The mouse itself", at: 75 }];
const score = 64;
/** Half the width of the 95% range of a score, in percentage points. */
export const doubt = (trials: number) => 196 * Math.sqrt((score / 100) * (1 - score / 100) / trials);

const setTheBar = makeLab({
  controls: { bar: pickOne("Compare it with", bars.map((b) => `${b.name}, ${b.at}%`)), trials: slider("Test trials", 25, 25, 500, 25) },
  view: ({ bar, trials }) => <Chart summary={`The decoder scores ${score} percent, give or take ${doubt(trials).toFixed(0)}. The bar is at ${bars[bar]!.at} percent.`} x={{ label: "Test trials", min: 0, max: 520, ticks: [0, 250, 500] }} y={{ label: "Right turns guessed (%)", min: 40, max: 90, ticks: [40, 50, 60, 70, 80, 90] }} lines={[...[1, -1].map((side) => ({ points: curve((n) => score + side * doubt(n), 25, 500), tone: "faint" as const })), { points: [[0, bars[bar]!.at], [520, bars[bar]!.at]], tone: "other", dashed: true }, { points: [[trials, score - doubt(trials)], [trials, score + doubt(trials)]] }]} dots={[{ at: [trials, score] }]} />,
  read: ({ bar, trials }) => ({ "Decoder's score": `${score}%, somewhere from ${(score - doubt(trials)).toFixed(0)}% to ${(score + doubt(trials)).toFixed(0)}%`, "The bar": `${bars[bar]!.at}%` }),
  missions: [
    { text: "The decoder scores 64%. Find the smallest number of test trials for which its whole range lies above the coin.", ok: ({ bar, trials }) => bar === 0 && trials === 50, solve: { bar: 0, trials: 50 }, yes: "With 50 trials, a coin is unlikely to do this well. But is a coin a worthy rival?", ask: "Does the lower end of the range lie above 50%? And one step earlier?" },
    { text: "This mouse turns right on 58% of all trials. Compare with a rival that always says \"right\", and find the smallest number again.", ok: ({ bar, trials }) => bar === 1 && trials === 250, solve: { bar: 1, trials: 250 }, yes: "Five times as many trials, for a rival that doesn't look at the brain at all. That is a much harder bar.", ask: "The rival has moved closer. Does the range have to be wider now, or narrower?" },
    { text: "Shown the same pictures twice, this mouse repeats its choice on 75% of trials. Set that as the bar.", ok: ({ bar }) => bar === 2, solve: { bar: 2 }, yes: "The mouse doesn't fully agree with itself. So a perfect score of 100% was never on offer, and 64% looks different now.", ask: "Which bar describes the mouse's own habits?" },
  ],
  after: "All three are done. Which bar would you write into the plan, before you know the score?",
});

export const labsC03 = { "set-the-bar": setTheBar, "mend-question": mendQuestion, "train-ingredients": ingredients };
