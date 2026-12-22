import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c05.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const time = { label: "Time in milliseconds", min: 0, max: 1000, ticks: [0, 500, 1000] };

const tickOrStutter = makeLab({
  controls: { push: slider("Average push", 10, 10, 30, 0.5), noise: slider("Noise", 0, 0, 10, 0.5) },
  view: ({ push, noise }) => { const r = sim.run(push, noise); return <Chart summary={`One second of a model neuron. It fires ${show(r.rate, 0)} times a second. The threshold is at 20.`} x={time} y={{ label: "Millivolts above rest", min: -20, max: 34, ticks: [-20, 0, 20] }} lines={[{ points: r.volts.map((v, t) => [t, Math.max(-20, v)] as const) }]} dots={r.spikes.filter((s) => s < 1000).map((s) => ({ at: [s, 31] as const, tone: "other" as const, small: true }))} marks={[{ y: 20, label: "threshold" }]} />; },
  read: ({ push, noise }) => { const r = sim.run(push, noise); return { "Spikes a second": show(r.rate), "Irregularity": r.rate ? show(r.irregular, 2) : "no spikes" }; },
  missions: [
    { text: "No noise. Find the smallest push that makes the neuron fire.", ok: ({ push, noise }) => !noise && push === 20.5, solve: { push: 20.5 }, yes: "The leak pulls it back until the push beats 20. And then it ticks like a clock: irregularity 0.", ask: "The voltage levels off at the size of the push. How high must that be?" },
    { text: "Set the push to 15, well below that point. Get at least 10 spikes a second anyway.", ok: ({ push, noise }) => push === 15 && sim.run(push, noise).rate >= 10, solve: { push: 15, noise: 4 }, yes: "The push alone never gets there. Lucky wobbles carry the voltage over the top, now and then. That is why it stutters.", ask: "What else could lift the voltage over the threshold?" },
    { text: "Make a neuron that fires about 40 times a second, give or take 4, and is as regular as you can: below 0.3.", ok: ({ push, noise }) => { const r = sim.run(push, noise); return Math.abs(r.rate - 40) <= 4 && r.irregular < 0.3 && noise > 0; }, solve: { push: 21.5, noise: 1 }, yes: "A push above the threshold, and little noise. Another cell with the same 40 spikes could stutter at 0.7.", ask: "Is the average push above the threshold now? And how much noise is left?" },
  ],
  after: "All three are done. Which of your neurons looks most like the recorded ones in Case 1?",
});

const twoRows = (a: number[], b: number[]) => [a, b].flatMap((row, i) => row.filter((s) => s < 1000).map((s) => ({ from: s - 1.5, to: s + 1.5, low: 1.2 - i + 0.1, high: 2 - i, tone: (i ? "other" : "main") as "main" | "other" })));
const sharedInput = makeLab({
  controls: { shared: slider("Input that both cells share", 0, 0, 100, 10, (v) => `${v}%`), push: slider("Average push to both", 15, 12, 24, 3) },
  view: ({ shared, push }) => { const t = sim.twins(shared / 100, push); return <Chart tall={190} summary={`Spikes of two neurons that share ${shared} percent of their noisy input. The agreement of their spike counts is ${show(t.together, 2)}.`} x={time} y={{ label: "Cell B, cell A", min: 0, max: 2.2, ticks: [] }} bars={twoRows(t.a, t.b)} />; },
  read: ({ shared, push }) => { const t = sim.twins(shared / 100, push); return { "Agreement going in": show(shared / 100, 1), "Agreement coming out": show(t.together, 2), "Spikes a second": show(t.rate, 0) }; },
  missions: [
    { text: "These two cells are not connected. Make their spikes agree by 0.3 or more.", ok: ({ shared }) => sim.twins(shared / 100, 15).together >= 0.3, solve: { shared: 50 }, yes: "No wire between them, and still they fire together. A shared source is enough.", ask: "They hear different things at the moment. What if they heard the same?" },
    { text: "Share 80% of the input. How much of that comes out? Look at both numbers.", ok: ({ shared }) => shared === 80, solve: { shared: 80 }, yes: "0.8 goes in, and about 0.6 comes out. The threshold throws a part of the agreement away.", ask: "Is the slider on 80 now?" },
    { text: "Keep 80%. Push both cells much harder: 50 spikes a second or more.", ok: ({ shared, push }) => shared === 80 && sim.twins(0.8, push).rate >= 50, solve: { push: 21 }, yes: "Far more spikes, and nearly the same agreement. Here, the shared part matters more than the loudness.", ask: "Which slider makes both cells fire more?" },
  ],
  after: "All three are done. You record two cells that fire together. What can you say about a wire between them?",
});

const kinds = ["tiring", "growing"] as const;
const tenMessages = makeLab({
  controls: { kind: pickOne("Synapse", ["The tiring one", "The growing one"]), rate: slider("Spikes a second", 1, 1, 40) },
  view: ({ kind, rate }) => { const m = sim.synapse(kinds[kind]!, rate); return <Chart summary={`Ten messages in a row. The first is 100 percent, and the tenth is ${show((100 * m[9]!) / m[0]!, 0)} percent.`} x={{ label: "Which spike", min: 0.4, max: 10.6, ticks: [1, 5, 10] }} y={{ label: "Message, % of the first", min: 0, max: 400, ticks: [0, 100, 200, 300, 400] }} bars={m.map((v, i) => ({ from: i + 0.65, to: i + 1.35, high: (100 * v) / m[0]!, tone: kind ? "other" : "main" }))} marks={[{ y: 100 }]} />; },
  read: ({ kind, rate }) => { const m = sim.synapse(kinds[kind]!, rate); return { "Time between spikes": `${show(1000 / rate, 0)} ms`, "Tenth message": `${show((100 * m[9]!) / m[0]!, 0)}% of the first` }; },
  missions: [
    { text: "Take the tiring synapse. Find the lowest rate at which the tenth message is less than half as big as the first.", ok: ({ kind, rate }) => !kind && rate === 9, solve: { rate: 9 }, yes: "It runs out of packets faster than it can refill them. The same spike says less and less.", ask: "Below half, but only a little? Is there a lower rate that also does it?" },
    { text: "Now the growing one. Make the tenth message at least three times the first.", ok: ({ kind, rate }) => kind === 1 && sim.synapse("growing", rate)[9]! >= 3 * sim.synapse("growing", rate)[0]!, solve: { kind: 1, rate: 10 }, yes: "It starts out shy. Each spike leaves a little calcium behind, which helps the next one.", ask: "Do quick spikes leave enough behind for the next one?" },
    { text: "Send the same slow signal, 1 spike a second, through the tiring synapse again.", ok: ({ kind, rate }) => !kind && rate === 1, solve: { kind: 0, rate: 1 }, yes: "Nearly no change: with a second to rest, it refills. It isn't broken. It remembers only the last moments.", ask: "Did you change both the synapse and the rate?" },
  ],
  after: "All three are done. Which synapse would tell a cell that something has begun a moment ago?",
});

const whoWasFirst = makeLab({
  controls: { gap: slider("Input fires before the cell by", 0, -60, 60, 5, (v) => `${show(v)} ms`), pairs: slider("How many times", 60, 10, 60, 10) },
  view: ({ gap, pairs }) => <Chart summary={`How the synapse changes after ${pairs} pairs of spikes, for each gap between them. At ${gap} milliseconds, it changes by ${show(pairs * sim.pairChange(gap), 0)} percent.`} x={{ label: "Input before cell, in milliseconds", min: -60, max: 60, ticks: [-60, -30, 0, 30, 60] }} y={{ label: "Change of synapse (%)", min: -60, max: 60, ticks: [-60, 0, 60] }} lines={[{ points: curve((g) => pairs * sim.pairChange(g), -60, -0.01) }, { points: curve((g) => pairs * sim.pairChange(g), 0.01, 60) }]} dots={[{ at: [gap, pairs * sim.pairChange(gap)], tone: "other" }]} marks={[{ x: 0 }]} />,
  read: ({ gap, pairs }) => ({ "Who fires first?": gap > 0 ? "the input" : gap < 0 ? "the cell" : "both at once", "Change of the synapse": `${show(pairs * sim.pairChange(gap), 0)}%` }),
  missions: [
    { text: "Make the synapse at least 30% stronger.", ok: ({ gap, pairs }) => pairs * sim.pairChange(gap) >= 30, solve: { gap: 5 }, yes: "The input spoke, and right after that the cell fired. It may have helped, so it gets a louder voice.", ask: "Should the input come shortly before the cell's spike, or shortly after?" },
    { text: "Now make it at least 30% weaker.", ok: ({ gap, pairs }) => pairs * sim.pairChange(gap) <= -30, solve: { gap: -5 }, yes: "The input came too late to have helped. The same two spikes, in the other order, weaken the synapse.", ask: "What if the input arrives after the cell has fired already?" },
    { text: "Keep all 60 pairs, and make the change smaller than 5% either way. Don't fire both at once.", ok: ({ gap, pairs }) => pairs === 60 && gap !== 0 && Math.abs(pairs * sim.pairChange(gap)) < 5, solve: { gap: 60 }, yes: "Too far apart in time, and the spikes no longer count as a pair.", ask: "How far apart must two events be, before you stop linking them?" },
  ],
  after: "All three are done. Lightning comes before thunder. What would this rule learn from that?",
});

export const labsC05 = { "tick-or-stutter": tickOrStutter, "shared-input": sharedInput, "ten-messages": tenMessages, "who-was-first": whoWasFirst };
