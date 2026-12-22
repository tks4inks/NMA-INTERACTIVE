import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c08.sim";
import * as rec from "./recording";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const percent = (n: number) => `${show(100 * n, 0)}%`;

const lookBackInTime = makeLab({
  controls: { when: slider("Strongest moment", 0, 0, 9, 1, (v) => `${v * 20} ms ago`), sign: pickOne("The cell likes", ["Dark", "Light"]), back: slider("Opposite taste before that", 0, 0, 1, 0.25) },
  view: ({ when, sign, back }) => {
    const w = sim.weights(when, sign ? 1 : -1, back);
    const drive = sim.respond(w).slice(100, 150);
    const top = Math.max(...drive.map(Math.abs)) || 1;
    return <><Chart tall={180} summary={`Your weights for the last 200 milliseconds. The strongest is ${when * 20} milliseconds ago.`} x={{ label: "Milliseconds ago", min: -10, max: 190, ticks: [0, 100, 180] }} y={{ label: "Weight", min: -1, max: 1, ticks: [-1, 0, 1] }} bars={w.map((high, i) => ({ from: i * 20 - 8, to: i * 20 + 8, high, tone: "main" }))} />
      <Chart tall={190} summary="One second of the cell: bars for its spikes, and a line for your prediction." x={{ label: "Time in milliseconds", min: 0, max: 1000, ticks: [0, 500, 1000] }} y={{ label: "Spikes", min: -4, max: 12, ticks: [0, 6, 12] }} bars={sim.counts.slice(100, 150).map((high, i) => ({ from: i * 20, to: i * 20 + 18, high, tone: "faint" }))} lines={[{ points: drive.map((v, i) => [i * 20 + 9, (4 * v) / top] as const) }]} /></>;
  },
  read: ({ when, sign, back }) => ({ "Match with the real spikes": show(sim.match(sim.weights(when, sign ? 1 : -1, back)), 2) }),
  missions: [
    { text: "The light flickers, and this eye cell answers a moment later. Get the match above 0.55.", ok: ({ when, sign, back }) => sim.match(sim.weights(when, sign ? 1 : -1, back)) > 0.55, solve: { when: 3, sign: 1 }, yes: "It fires when it was light about 60 milliseconds ago. What happens right now doesn't matter to it yet.", ask: "Try both tastes at each moment. When does the match peak?" },
    { text: "Bring the match to 0.7 or more, with the last slider.", ok: ({ when, sign, back }) => sim.match(sim.weights(when, sign ? 1 : -1, back)) >= 0.7, solve: { back: 0.5 }, yes: "Dark first, then light: that is what this cell waits for. It likes a change, more than light itself.", ask: "What if it had to be dark a little earlier?" },
    { text: "Turn its taste round. What does the match say now?", ok: ({ sign, when }) => when === 3 && sign === 0, solve: { sign: 0 }, yes: "The same number, with a minus. You predict many spikes exactly when it is silent.", ask: "Which buttons change what the cell likes?" },
  ],
  after: "All three are done. What did you learn about the eye, by fitting a few weights?",
});

const straightOrBent = makeLab({
  controls: { rule: pickOne("Rule for the output", ["Straight line", "Bent, never below 0"]), slope: slider("Weight", 0.2, 0, 3, 0.1), start: slider("Start", 3, 0, 5, 0.1) },
  view: ({ rule, slope, start }) => { const f = (x: number) => (rule ? Math.exp(start + slope * x) : start + slope * x); return <Chart summary={`Spikes of a cell against how well the light suited it, and your rule. At the far left, the rule predicts ${show(f(-3))} spikes.`} x={{ label: "How well the light suits the cell", min: -3, max: 3, ticks: [-3, 0, 3] }} y={{ label: "Spikes", min: -4, max: 16, ticks: [-4, 0, 8, 16] }} lines={[{ points: curve((x) => Math.max(-4, Math.min(16, f(x))), -3, 3) }, { points: [[-3, 0], [3, 0]], tone: "faint", dashed: true }]} dots={sim.moments.map((at) => ({ at, tone: "other", small: true }))} />; },
  read: ({ rule, slope, start }) => { const f = (x: number) => (rule ? Math.exp(start + slope * x) : start + slope * x); return { "Lowest prediction": `${show(f(-3))} spikes`, ...(rule ? { "Log-likelihood": show(sim.surprise(slope, start)) } : { "Average squared miss": show(sim.moments.reduce((s, [x, y]) => s + (y - f(x)) ** 2, 0) / 40) }) }; },
  missions: [
    { text: "Fit the straight line as well as you can: an average squared miss of 7 or less.", ok: ({ rule, slope, start }) => !rule && sim.moments.reduce((s, [x, y]) => s + (y - start - slope * x) ** 2, 0) / 40 <= 7, solve: { slope: 1.7, start: 2.8 }, yes: "The best line there is. And at the left, it predicts minus 2 spikes. No cell can do that.", ask: "The spikes climb steeply on the right. Is your weight large enough?" },
    { text: "Take the bent rule. Get the log-likelihood to −60 or higher.", ok: ({ rule, slope, start }) => rule === 1 && sim.surprise(slope, start) >= -60, solve: { rule: 1, slope: 0.7, start: 0.3 }, yes: "It hugs zero on the left, climbs on the right, and never goes below. The rule at the end now suits the data.", ask: "For the bent rule, small numbers do a lot. What about a weight of 0.7, and a start near 0?" },
    { text: "Raise the start by 0.5 or more, and watch what happens to the whole curve.", ok: ({ rule, start }) => rule === 1 && start >= 0.8, solve: { start: 0.8 }, yes: "In a bent rule, adding becomes multiplying. Everything got 1.6 times as large, not a bit higher.", ask: "Is the start at 0.8 or above?" },
  ],
  after: "All three are done. What kind of output would need yet another rule at the end?",
});

const threeVoters = makeLab({
  controls: { a: slider("Vote of neuron A", 0, -2, 2, 0.5), b: slider("Vote of neuron B", 0, -2, 2, 0.5), c: slider("Vote of neuron C", 1, -2, 2, 0.5) },
  view: ({ a, b, c }) => <Chart summary={`Forty trials, sorted by the chance of a right turn that your votes give. You get ${percent(sim.correct([a, b, c]))} of them right.`} x={{ label: "Went left          Went right", min: 0, max: 40, ticks: [] }} y={{ label: "Chance of right", min: 0, max: 1, ticks: [0, 0.5, 1] }} marks={[{ y: 0.5 }, { x: 20 }]} dots={sim.votes.map((v, i) => ({ at: [(i >> 1) + 0.5 + (v.right ? 20 : 0), sim.chance([a, b, c], v.x)] as const, tone: v.right ? "main" : "other" }))} />,
  read: ({ a, b, c }) => ({ "Right guesses": percent(sim.correct([a, b, c])), "Average surprise": `${show(sim.loss([a, b, c]), 2)} bits` }),
  missions: [
    { text: "Neuron C is the only one with a vote. Find a better voter, and get 80% or more with one neuron alone.", ok: ({ a, b, c }) => [a, b, c].filter((w) => w !== 0).length === 1 && sim.correct([a, b, c]) >= 0.8, solve: { a: 1, c: 0 }, yes: "It fires a bit more before a right turn. One neuron alone already does much better than a coin.", ask: "Set C to 0. What does each of the others do on its own?" },
    { text: "Let two neurons vote, and bring the average surprise below 0.45 bits.", ok: ({ a, b, c }) => c === 0 && a !== 0 && b !== 0 && sim.loss([a, b, c]) < 0.45, solve: { b: -1 }, yes: "B fires more before a left turn, so its vote counts with a minus. Two weak hints make a better one.", ask: "When B is loud, the mouse goes left. What sign should its vote have?" },
    { text: "Now give C a vote of −0.5 as well. Did it help?", ok: ({ a, b, c }) => c === -0.5 && a > 0 && b < 0, solve: { c: -0.5 }, yes: "The surprise went up. C doesn't care about left or right, so its vote adds nothing but noise.", ask: "Did you keep the votes of A and B?" },
  ],
  after: "All three are done. B's vote is negative. Does that mean that B stops the mouse from going right?",
});

const memo = <T,>(f: (key: number) => T) => { const seen = new Map<number, T>(); return (key: number) => { if (!seen.has(key)) seen.set(key, f(key)); return seen.get(key)!; }; };
const crowd = memo((n) => { const v = rec.fitVote(rec.training, n, { rate: 0.3 }); return { seen: rec.accuracy(v, rec.training), unseen: rec.accuracy(v, rec.hidden) }; });
const sizes = [5, 10, 20, 30, 40, 50, 60, 80, 100, 150, 200];
const manyVoters = makeLab({
  controls: { size: slider("Neurons that vote", 0, 0, 10, 1, (v) => String(sizes[v])), look: pickOne("Score", ["On the 100 training trials", "On 400 hidden trials too"]) },
  view: ({ size, look }) => <Chart summary={`Right guesses with ${sizes[size]} neurons: ${percent(crowd(sizes[size]!).seen)} on the training trials${look ? `, ${percent(crowd(sizes[size]!).unseen)} on hidden ones` : ""}.`} x={{ label: "Neurons that vote", min: 0, max: 210, ticks: [0, 50, 100, 200] }} y={{ label: "Right guesses (%)", min: 40, max: 105, ticks: [40, 60, 80, 100] }} marks={[{ y: 100 * rec.commoner, label: "always \"right\"" }]}
    lines={[{ points: sizes.slice(0, size + 1).map((n) => [n, 100 * crowd(n).seen] as const) }, ...(look ? [{ points: sizes.slice(0, size + 1).map((n) => [n, 100 * crowd(n).unseen] as const), tone: "other" as const, dashed: true }] : [])]} dots={[{ at: [sizes[size]!, 100 * crowd(sizes[size]!).seen] }, ...(look ? [{ at: [sizes[size]!, 100 * crowd(sizes[size]!).unseen] as const, tone: "other" as const }] : [])]} />,
  read: ({ size, look }) => ({ "Training trials": percent(crowd(sizes[size]!).seen), ...(look ? { "Hidden trials": percent(crowd(sizes[size]!).unseen) } : {}) }),
  missions: [
    { text: "Add neurons until the decoder gets every training trial right.", ok: ({ size }) => crowd(sizes[size]!).seen === 1, solve: { size: 4 }, yes: "100%! Your assistant is already writing to the newspapers. You are not so sure.", ask: "With more voters, does the score on the training trials ever go down?" },
    { text: "Now look at 400 trials that it has never seen.", ok: ({ look, size }) => look === 1 && crowd(sizes[size]!).seen === 1, solve: { look: 1 }, yes: "Perfect in training, and about 80% on new trials. The rest was memorised.", ask: "Which button shows the hidden trials?" },
    { text: "Find the number of neurons with the best score on hidden trials.", ok: ({ size, look }) => look === 1 && size === 2, solve: { size: 2 }, yes: "20 neurons do best here. Beyond that, extra neurons mostly bring extra ways to memorise.", ask: "Go down with the slider, and watch the dashed line. Where is its top?" },
  ],
  after: "All three are done. There were 100 training trials. What would change with 10,000?",
});

const priceSteps = [0, 0.01, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2];
const priced = memo((key) => { const [kind, step] = [key >= 100, key % 100]; const p = priceSteps[step]!; const v = rec.fitVote(rec.training, 200, kind ? { plain: p, rate: 0.2 } : { square: 10 * p, rate: 0.2 }); return { w: v.w, seen: rec.accuracy(v, rec.training), unseen: rec.accuracy(v, rec.hidden) }; });
const silent = (w: number[]) => w.filter((v) => v === 0).length;
const priceOfVotes = makeLab({
  controls: { kind: pickOne("Price", ["On the square of each vote", "On each vote as it is"]), price: slider("How high the price is", 0, 0, 8) },
  view: ({ kind, price }) => { const { w } = priced(100 * kind + price); const top = Math.max(0.05, ...w.map(Math.abs)); return <Chart summary={`The votes of 200 neurons. ${silent(w)} of them are exactly zero.`} x={{ label: "Neurons (1 to 16 really carry a signal)", min: 0, max: 200, ticks: [0, 16, 100, 200] }} y={{ label: "Vote", min: -0.6, max: 0.6, ticks: [-0.5, 0, 0.5] }} marks={[{ x: 16 }]} bars={w.map((high, i) => ({ from: i, to: i + 1, high: Math.max(-0.6, Math.min(0.6, high)), tone: Math.abs(high) > top * 0.02 ? "main" : "faint" }))} />; },
  read: ({ kind, price }) => { const { w, seen, unseen } = priced(100 * kind + price); return { "Silent neurons": `${silent(w)} of 200`, "Training trials": percent(seen), "Hidden trials": percent(unseen) }; },
  missions: [
    { text: "Put a price on the square of each vote: at least step 5. What happens to the votes?", ok: ({ kind, price }) => !kind && price >= 5, solve: { price: 5 }, yes: "All of them shrank, and none is zero. Large votes pay most, so nobody shouts.", ask: "Is the price at 5 or more?" },
    { text: "Take the other price. Silence at least 180 of the 200 neurons, and keep 75% or more on hidden trials.", ok: ({ kind, price }) => { const p = priced(100 * kind + price); return kind === 1 && silent(p.w) >= 180 && p.unseen >= 0.75; }, solve: { kind: 1, price: 5 }, yes: "Fifteen or so voters do as well as 200. Most of those left are among the 16 that carry a signal.", ask: "Raise the price step by step. How many are silent, and does the hidden score hold?" },
    { text: "Overdo it. Raise the price until the hidden score falls below 65%.", ok: ({ kind, price }) => kind === 1 && priced(100 + price).unseen < 0.65, solve: { price: 8 }, yes: "Voting got so expensive that nearly nobody can afford it. Too simple is a mistake as well.", ask: "What is the highest price you can set?" },
  ],
  after: "All three are done. How would you choose the price, without peeking at the hidden trials?",
});

export const labsC08 = { "look-back-in-time": lookBackInTime, "straight-or-bent": straightOrBent, "three-voters": threeVoters, "many-voters": manyVoters, "price-of-votes": priceOfVotes };
