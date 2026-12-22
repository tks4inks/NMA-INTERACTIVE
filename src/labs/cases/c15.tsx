import { Chart } from "../../components/Chart";
import { Heat } from "../../components/Heat";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c15.sim";

const show = (n: number, places = 2) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const memo = <T,>(f: (key: string) => T) => { const seen = new Map<string, T>(); return (key: string) => { if (!seen.has(key)) seen.set(key, f(key)); return seen.get(key)!; }; };

const pokeIt = makeLab({
  controls: { who: slider("Neuron that you switch on", 1, 1, 6), trials: slider("Trials", 10, 10, 400, 10) },
  view: ({ who, trials }) => { const change = sim.poke(who - 1, trials); return <Chart summary={`You switched on neuron ${who} on a random half of ${trials} trials. Changes in the others: ${change.map((v, j) => (j === who - 1 ? "" : `neuron ${j + 1} by ${show(v, 1)}`)).filter(Boolean).join(", ")}.`} x={{ label: "Neuron", min: 0.5, max: 6.5, ticks: [1, 2, 3, 4, 5, 6] }} y={{ label: "Change, on minus off", min: -1.3, max: 1.3, ticks: [-1, 0, 1] }} marks={[{ y: 0 }]}
    bars={change.map((high, j) => ({ from: j + 0.65, to: j + 1.35, high: j === who - 1 ? 0 : high }))} labels={[{ at: [who, 0.08], text: "poked" }]} />; },
  read: ({ who, trials }) => ({ "Largest change": show(Math.max(...sim.poke(who - 1, trials).filter((_, j) => j !== who - 1).map(Math.abs))) }),
  missions: [
    { text: "A computer tosses a coin before each trial. Heads switches neuron 1 on. With 10 trials, everything seems to move. Add trials until one bar stands out.", ok: ({ who, trials }) => who === 1 && trials >= 300, solve: { trials: 400 }, yes: "Only neuron 3 is left. The other bars were chance, and more trials wash chance away.", ask: "Do you have 300 trials or more?" },
    { text: "Find a neuron that changes two others.", ok: ({ who, trials }) => trials >= 200 && (who === 2 || who === 3), solve: { who: 2 }, yes: "Two bars stand up. So this neuron reaches two others, directly or by a hidden route.", ask: "Poke them one after the other. When do you see two tall bars?" },
    { text: "Find a neuron that changes nobody.", ok: ({ who, trials }) => trials >= 200 && (who === 4 || who === 6), solve: { who: 4 }, yes: "It listens, and nobody here listens to it. Its activity can still tell you a lot, and yet it causes nothing in the others.", ask: "Which one leaves all bars close to zero?" },
  ],
  after: "All three are done. Why did a coin choose the trials, and not you?",
});

const HIGH = 4000;
const grown = memo((key) => { const [size, long] = key.split(" ").map(Number); const { A, past } = sim.network(size!, long ? HIGH : 500, 151); const map = sim.correlationMap(past, size!); return { A, map, fit: sim.fits(map, A) }; });
const strength = (rows: number[][], scale: number) => rows.map((row, i) => row.map((v, j) => (i === j ? 0 : Math.min(1, Math.max(0, v / scale)))));
const growNetwork = makeLab({
  controls: { size: slider("Neurons in the network", 18, 6, 30, 6), long: pickOne("Recording", ["500 moments", "4,000 moments"]) },
  view: ({ size, long }) => { const g = grown(`${size} ${long}`); return <div className="side-by-side">
    <div><p>The true wiring</p><Heat summary={`The true wiring of ${size} neurons. A dark square is a wire from the neuron in that column to the one in that row.`} rows={g.A.map((r) => r.map((v) => v * 0.9))} /></div>
    <div><p>The correlation map</p><Heat summary={`How strongly each neuron follows each other one. The map matches the wiring with ${show(g.fit)}.`} rows={strength(g.map, 0.9)} /></div></div>; },
  read: ({ size, long }) => { const g = grown(`${size} ${long}`); return { "Match with the wiring": show(g.fit) }; },
  missions: [
    { text: "Find a network whose correlation map matches the true wiring with 0.8 or more.", ok: ({ size, long }) => grown(`${size} ${long}`).fit >= 0.8, solve: { size: 6 }, yes: "With 6 neurons, the map is a good guide. Then your assistant says: \"Great. On to the whole brain!\"", ask: "Is the match better in a small network, or in a large one?" },
    { text: "Grow the network until the match falls below 0.25.", ok: ({ size, long }) => grown(`${size} ${long}`).fit < 0.25, solve: { size: 30 }, yes: "Dark squares everywhere. A few slow neurons drive many others, and all of those now rise and fall together.", ask: "Which way did the match go, as the network grew?" },
    { text: "\"We need more data,\" says your assistant. Keep this size, and record eight times as long.", ok: ({ size, long }) => size === 30 && long === 1, solve: { long: 1 }, yes: "The match hardly moved. The false links aren't chance. They are real correlations, without a wire.", ask: "Are there 30 neurons, and 4,000 moments?" },
  ],
  after: "All three are done. More data washes away chance. What does it do with a shared cause?",
});

const ALL = Array.from({ length: 24 }, (_, i) => i);
const refit = memo((key) => {
  const [method, hide, long] = key.split(" ").map(Number);
  const { A, past, slow } = sim.network(24, long ? HIGH : 500);
  const keep = hide === 1 ? ALL.slice(slow) : hide === 2 ? ALL.slice(0, 24 - slow) : ALL;
  const seen = past.map((x) => keep.map((i) => x[i]!));
  const truth = keep.map((i) => keep.map((j) => A[i]![j]!));
  const map = method ? sim.regressionMap(seen, keep.length) : sim.correlationMap(seen, keep.length);
  return { truth, map, fit: sim.fits(map, truth), wrong: sim.falseLinks(map, truth, 0.16) };
});
const hideAndRefit = makeLab({
  controls: { method: pickOne("Method", ["Correlation", "Regression"]), hide: pickOne("Neurons that you can't see", ["Show all", "Hide the 4 slow ones", "Hide 4 others"]), long: pickOne("Recording", ["500 moments", "4,000 moments"]) },
  view: ({ method, hide, long }) => { const g = refit(`${method} ${hide} ${long}`); return <div className="side-by-side">
    <div><p>The true wiring</p><Heat summary="The true wiring between the neurons that you can see. Each dark square is a wire." rows={g.truth.map((r) => r.map((v) => v * 0.9))} /></div>
    <div><p>What the {method ? "regression" : "correlation"} says</p><Heat summary={`The map from the ${method ? "regression" : "correlation"}. It shows ${g.wrong} links that aren't there.`} rows={strength(g.map.map((r) => r.map((v) => (method && v < 0.1 ? 0 : v))), method ? 0.65 : 0.9)} /></div></div>; },
  read: ({ method, hide, long }) => { const g = refit(`${method} ${hide} ${long}`); return { "Match with the wiring": show(g.fit), "False links": g.wrong }; },
  missions: [
    { text: "A regression looks at all neurons at once, and asks what each one adds. Try it on these 24 neurons.", ok: ({ method, hide }) => method === 1 && !hide, solve: { method: 1 }, yes: "The false links are gone. The regression could see the slow neurons, and gave them the credit.", ask: "Did you switch the method, with no neuron hidden?" },
    { text: "Now hide the 4 slow neurons that drive many others. In a real brain, you record only a few cells anyway.", ok: ({ method, hide }) => method === 1 && hide === 1, solve: { hide: 1 }, yes: "17 false links. The slow ones still pull the strings, and the model blames whoever it can see.", ask: "Is the regression still on, and are the slow ones hidden?" },
    { text: "Keep them hidden, and record eight times as long. Do all false links vanish?", ok: ({ method, hide, long }) => method === 1 && hide === 1 && long === 1, solve: { long: 1 }, yes: "Only 3 are left, but they are here to stay. More data makes you surer of an answer, even of a mistaken one.", ask: "Did you keep the slow ones hidden?" },
  ],
  after: "All three are done. Try hiding 4 others instead. Why does that hurt so much less?",
});

const lamps = [0.2, 0.5, 1, 2];
const guesses = memo((key) => { const [lamp, leak] = key.split(" ").map(Number); return Array.from({ length: 12 }, (_, i) => { const d = sim.nudged(lamps[lamp!]!, leak! * 0.6, 1000, 300 + i); return [sim.plainSlope(d), sim.byLamp(d)] as const; }); });
const middle = (v: { way: number; lamp: number; leak: number }) => { const g = guesses(`${v.lamp} ${v.leak}`).map((x) => x[v.way]!); return { g, mean: g.reduce((s, x) => s + x, 0) / 12, spread: Math.max(...g) - Math.min(...g) }; };
const lampNudge = makeLab({
  controls: { way: pickOne("Estimate the link from", ["A and B alone", "What the lamp changes"]), lamp: slider("How strongly the lamp moves A", 2, 0, 3, 1, (v) => String(lamps[v])), leak: pickOne("The lamp also reaches B by itself", ["Lamp reaches only A", "Lamp also reaches B"]) },
  view: (v) => { const { g } = middle(v); return <Chart tall={230} summary={`Twelve experiments of 1,000 trials. Their estimates lie between ${show(Math.min(...g))} and ${show(Math.max(...g))}. The true link is ${sim.TRUE}.`} x={{ label: "Estimated effect of A on B", min: -1.1, max: 2.6, ticks: [-1, 0, 1, 2] }} y={{ label: "Experiment", min: 0, max: 15, ticks: [1, 12] }} marks={[{ x: sim.TRUE, label: "truth" }]} dots={g.map((x, i) => ({ at: [Math.max(-1.05, Math.min(2.55, x)), i + 1] }))} />; },
  read: (v) => { const m = middle(v); return { "Average estimate": show(m.mean), "The truth, which we built in": sim.TRUE, "From lowest to highest": show(m.spread) }; },
  missions: [
    { text: "A hidden cell drives both A and B, so the plain slope is far off. Find the setting that lands near the truth in most experiments.", ok: (v) => v.way === 1 && !v.leak && Math.abs(middle(v).mean - sim.TRUE) < 0.1 && middle(v).spread < 0.5, solve: { way: 1 }, yes: "The lamp knows nothing of the hidden cell. So whatever changes with the lamp came through A.", ask: "Which one of the two estimates ignores the hidden cell?" },
    { text: "Make the lamp so weak that it hardly moves A.", ok: ({ way, lamp }) => way === 1 && lamp === 0, solve: { lamp: 0 }, yes: "The estimates scatter wildly. You divide by a tiny change, so every bit of noise is blown up.", ask: "Is the lamp at its lowest value?" },
    { text: "Turn the lamp up again to 2, and let it reach B by itself as well.", ok: ({ way, lamp, leak }) => way === 1 && lamp === 3 && leak === 1, solve: { lamp: 3, leak: 1 }, yes: "The dots stand close together, and all of them miss. The effect of the lamp on B was booked to A.", ask: "Is the lamp at 2, and does it reach B?" },
  ],
  after: "All three are done. In a real experiment, no line shows the truth. How would you notice the last problem?",
});

export const labsC15 = { "poke-a-neuron": pokeIt, "grow-the-network": growNetwork, "hide-and-refit": hideAndRefit, "lamp-nudge": lampNudge };
