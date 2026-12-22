import { Chart, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c10.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const percent = (n: number) => `${show(100 * n, 0)}%`;

const oneVoter = makeLab({
  controls: { a: slider("Weight of neuron A", 1, -2, 2, 0.25), b: slider("Weight of neuron B", -1, -2, 2, 0.25), start: slider("Start", 0, -20, 20, 0.5) },
  view: ({ a, b, start }) => {
    /** Where the total is zero, so that the unit can't decide. */
    const edge = b ? [0, 10].map((x) => [x, -(start + a * x) / b] as const) : a ? [[-start / a, 0] as const, [-start / a, 10] as const] : [];
    return <Chart square summary={`Forty trials, by the spikes of two neurons. Your unit puts ${percent(sim.sorted(a, b, start))} of them on the right side of its line.`} x={{ label: "Spikes of neuron A", min: 0, max: 10, ticks: [0, 5, 10] }} y={{ label: "Spikes of neuron B", min: 0, max: 10, ticks: [0, 5, 10] }}
      lines={edge.length ? [{ points: clip(edge) }] : []} dots={sim.groups.map((g) => ({ at: g.at, tone: g.group ? "main" as const : "other" as const }))} />;
  },
  read: ({ a, b, start }) => ({ "Sorted well": percent(sim.sorted(a, b, start)), "How sure it is, on average": percent(sim.sureness(a, b, start)) }),
  missions: [
    { text: "The two colours are left and right trials. Move the line until 95% are sorted well.", ok: ({ a, b, start }) => sim.sorted(a, b, start) >= 0.95, solve: { b: 1, start: -9.5 }, yes: "Three numbers did it: two weights and a start. That is your voter from the decoder case.", ask: "Both neurons fire more in one group. So which sign should both weights have?" },
    { text: "Keep the line where it is, but make the unit surer: 95% or more on average.", ok: ({ a, b, start }) => sim.sorted(a, b, start) >= 0.95 && sim.sureness(a, b, start) >= 0.95, solve: { a: 2, b: 2, start: -19 }, yes: "All three numbers doubled, and the line stayed. Only the squash got steeper, so the unit shouts instead of whispering.", ask: "What happens to the total, if you double both weights and the start?" },
    { text: "Turn the unit against you: get 5% or fewer right.", ok: ({ a, b, start }) => sim.sorted(a, b, start) <= 0.05, solve: { a: -2, b: -2, start: 19 }, yes: "The same line, with every sign turned round. Now it says left for each right. It still knows the two groups apart.", ask: "What if every number had the opposite sign?" },
  ],
  after: "All three are done. What did the start do, and what did the size of the weights do?",
});
/** Cuts a straight line to the part that lies within the chart. */
function clip(edge: (readonly [number, number])[]) {
  const [[x0, y0], [x1, y1]] = edge as [readonly [number, number], readonly [number, number]];
  return Array.from({ length: 201 }, (_, i) => [x0 + ((x1 - x0) * i) / 200, y0 + ((y1 - y0) * i) / 200] as const).filter(([, y]) => y >= 0 && y <= 10);
}

const goals = ["at least one is touched", "both are touched", "exactly one is touched"];
const twoHelpers = makeLab({
  controls: { helpers: pickOne("The unit listens to", ["The two whiskers", "Two helpers"]), a: slider("First weight", 0, -2, 2, 0.5), b: slider("Second weight", 0, -2, 2, 0.5), bar: slider("Threshold", 1, -2, 3, 0.25) },
  view: ({ helpers, a, b, bar }) => { const t = sim.totals(a, b, helpers === 1); return <><Chart tall={230} summary={`Total for four situations. ${["No whisker", "Left", "Right", "Both"].map((w, i) => `${w}: ${show(t[i]!)}, ${t[i]! > bar ? "fires" : "silent"}`).join(". ")}.`} x={{ label: "Which whiskers are touched", min: 0, max: 4, ticks: [] }} y={{ label: "Total", min: -4, max: 4, ticks: [-4, 0, 4] }} marks={[{ y: bar, label: "threshold" }]}
    bars={t.map((high, i) => ({ from: i + 0.2, to: i + 0.8, high, tone: high > bar ? "main" : "faint" }))} labels={["none", "left", "right", "both"].map((text, i) => ({ at: [i + 0.5, -3.8], text }))} />
    <p>{helpers ? "Helper 1 fires if at least one whisker is touched. Helper 2 fires if both are. The weights belong to the helpers." : "The first weight belongs to the left whisker, and the second to the right one."}</p></>; },
  read: ({ helpers, a, b, bar }, solved) => ({ [`Fires when ${goals[Math.min(2, solved)]}`]: `${sim.matches(Math.min(2, solved), a, b, bar, helpers === 1)} of 4 right` }),
  data: "none",
  missions: [
    { text: "The bars show the unit's total. Above the threshold, it fires. Make it fire when at least one whisker is touched.", ok: (v) => !v.helpers && sim.matches(0, v.a, v.b, v.bar, false) === 4, solve: { a: 1, b: 1, bar: 0.5 }, yes: "Each whisker alone is enough to get over the threshold.", ask: "Must one whisker alone be enough? Compare its bar with the threshold." },
    { text: "Now it should fire only if both are touched.", ok: (v) => !v.helpers && sim.matches(1, v.a, v.b, v.bar, false) === 4, solve: { bar: 1.5 }, yes: "The same weights, and a higher threshold. One whisker is too little now.", ask: "How high must the threshold be, so that one alone isn't enough?" },
    { text: "Last: it should fire if exactly one is touched. Try it with the whiskers for a while. Then let it listen to the helpers.", ok: (v) => sim.matches(2, v.a, v.b, v.bar, v.helpers === 1) === 4, solve: { helpers: 1, a: 1, b: -1, bar: 0.5 }, yes: "With whiskers alone, 3 of 4 is the best anybody can do. With helpers: yes to at least one, and no to both.", ask: "With helpers, what should happen when helper 2 calls out \"both\"?" },
  ],
  after: "All three are done. The unit is the same as before. What did the helpers change for it?",
});

const from = { a: 1, b: 0, place: 0.5 };
const whoIsToBlame = makeLab({
  controls: { a: slider("Vote of helper 1", from.a, -5, 5, 0.25), b: slider("Vote of helper 2", from.b, -5, 5, 0.25), place: slider("Where helper 2 wakes up", from.place, 0.3, 0.9, 0.05), steps: slider("Steps by the computer", 0, 0, 100, 5) },
  view: ({ a, b, place, steps }) => { const n = sim.descend({ a, b, place }, steps); return <Chart summary={`21 points that rise and then fall partly back, and the output of your network. The average squared miss is ${show(sim.miss(n), 2)}.`} x={{ label: "Input", min: 0, max: 1, ticks: [0, 0.5, 1] }} y={{ label: "Output", min: -2, max: 6, ticks: [-2, 0, 2, 4, 6] }} lines={[{ points: curve((x) => Math.max(-2, Math.min(6, sim.output(n, x))), 0, 1) }]} dots={sim.target.map((at) => ({ at, tone: "other", small: true }))} />; },
  read: ({ a, b, place, steps }) => { const n = sim.descend({ a, b, place }, steps); return { "Average squared miss": show(sim.miss(n), 2), ...(steps ? { "Votes now": `${show(n.a)} and ${show(n.b)}`, "Helper 2 wakes at": show(n.place, 2) } : {}) }; },
  missions: [
    { text: "The miss is 2.57. Move one slider only, and bring it below 1.", ok: (v) => !v.steps && [v.a !== from.a, v.b !== from.b, v.place !== from.place].filter(Boolean).length === 1 && sim.miss(v) < 1, solve: { a: 3 }, yes: "Most of the blame lay with that one weight. But alone, it can't fix everything.", ask: "Move one slider a little. Did the miss drop? If not, put it back, and try another." },
    { text: "Now use all three, by hand, and get below 0.15.", ok: (v) => !v.steps && sim.miss(v) < 0.15, solve: { a: 3.5, b: -2.5, place: 0.7 }, yes: "That took patience. Each weight that you moved changed what the others should be.", ask: "Where do the points turn down? Helper 2 should wake there, with a negative vote." },
    { text: "Put the sliders back to 1, 0 and 0.5. Then let the computer take small steps, until the miss is below 0.05.", ok: (v) => v.steps > 0 && v.a === from.a && v.b === from.b && v.place === from.place && sim.miss(sim.descend(v, v.steps)) < 0.05, solve: { ...from, steps: 50 }, yes: "The computer did what you did: nudge, look, and move downhill. It asks for the blame of all weights at once.", ask: "Are the three sliders back where they started? How far does the miss drop with more steps?" },
  ],
  after: "All three are done. A real network has millions of weights. Why would nobody want to do that by hand?",
});

const memo = new Map<string, sim.Score[]>();
const course = (trials: "few" | "many") => { if (!memo.has(trials)) memo.set(trials, sim.train(trials)); return memo.get(trials)!; };
const angleFromBrain = makeLab({
  controls: { trials: pickOne("Training trials", ["25 trials", "160 trials"]), stop: slider("Training steps", 0, 0, 9, 1, (v) => String(sim.stops[v])), look: pickOne("Show", ["Training trials", "New trials too"]) },
  view: ({ trials, stop, look }) => { const s = course(trials ? "many" : "few").slice(0, stop + 1); return <Chart summary={`After ${sim.stops[stop]} steps, the average miss is ${show(s[stop]!.seen)} degrees on training trials${look ? ` and ${show(s[stop]!.unseen)} on new ones` : ""}.`} x={{ label: "Training steps, from 0 to 2,400", min: 0, max: 9, ticks: [] }} y={{ label: "Average miss (degrees)", min: 0, max: 50, ticks: [0, 10, 20, 30, 40, 50] }} marks={[{ y: sim.lazy, label: "always \"upright\"" }]}
    lines={[{ points: s.map((p, i) => [i, p.seen] as const) }, ...(look ? [{ points: s.map((p, i) => [i, p.unseen] as const), tone: "other" as const, dashed: true }] : [])]} dots={[{ at: [stop, s[stop]!.seen] }, ...(look ? [{ at: [stop, s[stop]!.unseen] as const, tone: "other" as const }] : [])]} />; },
  read: ({ trials, stop, look }) => { const s = course(trials ? "many" : "few")[stop]!; return { "Miss on training trials": `${show(s.seen)}°`, ...(look ? { "Miss on new trials": `${show(s.unseen)}°` } : {}) }; },
  missions: [
    { text: "Train the network until it misses the training angles by less than 2 degrees.", ok: ({ trials, stop }) => course(trials ? "many" : "few")[stop]!.seen < 2, solve: { stop: 8 }, yes: "Wonderful, on trials that it has seen a thousand times. You know what comes next.", ask: "What happens to the miss, when you train for longer?" },
    { text: "Show new trials too. Stop the training at the best moment for them.", ok: ({ trials, stop, look }) => { const s = course(trials ? "many" : "few").map((p) => p.unseen); return look === 1 && !trials && s[stop] === Math.min(...s); }, solve: { look: 1, stop: 4 }, yes: "After that, it only learned the noise of its 25 trials by heart. To stop in time is called early stopping.", ask: "Go through the steps one by one. Where is the dashed line at its lowest?" },
    { text: "Take 160 training trials. Bring the miss on new trials below 10 degrees.", ok: ({ trials, stop, look }) => look === 1 && trials === 1 && course("many")[stop]!.unseen < 10, solve: { trials: 1, stop: 9 }, yes: "More trials did what more training couldn't. And the two lines stay close together.", ask: "Which button gives the network more to learn from?" },
  ],
  after: "All three are done. The network reads the angle from the neurons. Does the mouse read it in the same way?",
});

export const labsC10 = { "one-voter": oneVoter, "two-helpers": twoHelpers, "who-is-to-blame": whoIsToBlame, "angle-from-brain": angleFromBrain };
