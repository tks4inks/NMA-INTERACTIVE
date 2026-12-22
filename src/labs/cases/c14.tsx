import { useState } from "react";
import { Chart } from "../../components/Chart";
import { seeded } from "../../engine/random";
import { makeLab, pickOne, slider } from "../make";
import type { LabProps } from "../registry";
import * as sim from "./c14.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const memo = <T,>(f: (key: string) => T) => { const seen = new Map<string, T>(); return (key: string) => { if (!seen.has(key)) seen.set(key, f(key)); return seen.get(key)!; }; };

const missOf = memo((key) => { const [trials, last] = key.split(" ").map(Number); return sim.surprises(trials!, last); });
const movingSurprise = makeLab({
  controls: { trials: slider("Trials of practice", 0, 0, 150, 5), juice: pickOne("On this trial", ["The juice comes", "The juice is left out"]) },
  view: ({ trials, juice }) => { const miss = missOf(`${trials} ${1 - juice}`); return <Chart summary={`Surprise in one trial after ${trials} trials of practice. At the light it is ${show(miss[sim.LIGHT - 1]!, 2)}, and at the juice ${show(miss[sim.JUICE]!, 2)}.`} x={{ label: "Time in the trial", min: 0, max: 20, ticks: [0, 10, 20] }} y={{ label: "Surprise", min: -1.1, max: 1.5, ticks: [-1, 0, 1] }} marks={[{ x: sim.LIGHT - 0.5, label: "light" }, { x: sim.JUICE - 0.5, label: "juice" }, { y: 0 }]}
    bars={miss.slice(0, 20).map((high, i) => ({ from: i === sim.LIGHT - 1 ? sim.LIGHT - 0.5 : i, to: i === sim.LIGHT - 1 ? sim.LIGHT + 0.5 : i + 1, high, tone: "main" as const }))} />; },
  read: ({ trials, juice }) => { const miss = missOf(`${trials} ${1 - juice}`); return { "Surprise at the light": show(miss[sim.LIGHT - 1]!, 2), "Surprise at the juice": show(miss[sim.JUICE]!, 2) }; },
  missions: [
    { text: "Practise until the juice is hardly a surprise any more: below 0.1.", ok: ({ trials, juice }) => !juice && missOf(`${trials} 1`)[sim.JUICE]! < 0.1, solve: { trials: 20 }, yes: "The juice is as sweet as before. It is only expected now. The surprise has moved to an earlier moment.", ask: "What happens to the bar at the juice, with more practice?" },
    { text: "Go on until the light surprises with 0.9 or more.", ok: ({ trials, juice }) => !juice && missOf(`${trials} 1`)[sim.LIGHT - 1]! >= 0.9, solve: { trials: 120 }, yes: "The light comes without warning, and it promises juice. So now the light is the good news.", ask: "Where are the bars heading, as you add practice?" },
    { text: "Now leave the juice out, for once.", ok: ({ trials, juice }) => juice === 1 && trials >= 100, solve: { juice: 1 }, yes: "A dip below zero, at the very moment when the juice should have come. Something expected was missing.", ask: "Did you keep all the practice, and press the other button?" },
  ],
  after: "All three are done. The surprise can be above zero, at zero, or below it. What would you do with each?",
});

const team = memo((key) => { const [explore, rate] = key.split(" ").map(Number); return sim.play(explore!, rate!); });
const rates = [0.05, 0.1, 0.3, 0.6, 1];
const of = (v: { explore: number; rate: number }) => team(`${v.explore / 100} ${rates[v.rate]}`);
const slotMachines = makeLab({
  controls: { explore: slider("How often it explores", 0, 0, 100, 10, (v) => `${v}%`), rate: slider("Learning rate", 1, 0, 4, 1, (v) => String(rates[v])) },
  view: (v) => { const { curve } = of(v); return <Chart summary={`Average juice at each of 200 plays, for 300 agents. Over all plays, it is ${show(of(v).mean, 2)} drops.`} x={{ label: "Play", min: 0, max: 200, ticks: [0, 50, 100, 150, 200] }} y={{ label: "Drops of juice", min: 1.8, max: 3.1, ticks: [2, 2.5, 3] }} marks={[{ y: 3, label: "best machine" }, { y: 2, label: "first machine" }]} lines={[{ points: curve.map((y, i) => [i, y] as const) }]} />; },
  read: (v) => ({ "Drops for each play": show(of(v).mean, 2), "Agents that know the best machine": `${Math.round(100 * of(v).best)}%` }),
  missions: [
    { text: "These agents never explore. They earn 2 drops for each play, and the best machine pays 3. Get them to 2.5 or more.", ok: (v) => of(v).mean >= 2.5, solve: { explore: 50 }, yes: "Without exploring, they stay with the first machine that pays at all. Some random tries let them find something better.", ask: "What would make an agent try the other machines?" },
    { text: "Let them explore on every single play. Do they know the best machine? And do they use it?", ok: ({ explore }) => explore === 100, solve: { explore: 100 }, yes: "Nearly all of them know the best machine. But they never use what they know, so they earn less.", ask: "How far does the first slider go?" },
    { text: "Go back to exploring half of the time, and set the learning rate to its highest value.", ok: ({ explore, rate }) => explore === 50 && rate === 4, solve: { explore: 50, rate: 4 }, yes: "Far fewer agents know the best machine now. At a rate of 1, one unlucky play wipes out everything they had learned.", ask: "Is the first slider at 50%, and the second at the right end?" },
  ],
  after: "All three are done. Which setting earns the most? Would it also be the best with only ten plays?",
});

type Seen = { value: number[]; W: number; rows: readonly string[] };
/** A maze from above: the darker a square, the more it promises. */
function Maze({ value, W, rows, summary }: Seen & { summary: string }) {
  return (
    <figure className="plot chart">
      <svg viewBox={`0 0 ${W * 44 + 4} ${rows.length * 44 + 4}`} role="img" aria-label={summary} style={{ maxWidth: "420px", margin: "0 auto" }}>
        {rows.map((row, y) => [...row].map((c, x) => (
          <g key={`${x} ${y}`} transform={`translate(${2 + x * 44} ${2 + y * 44})`}>
            {c === "#" ? <rect className="fill faint" width="44" height="44" /> : value[y * W + x]! > 0.001 && <rect className="fill main" width="44" height="44" style={{ opacity: 0.12 + 0.6 * value[y * W + x]! }} />}
            <rect className="axis" width="44" height="44" fill="none" style={{ strokeWidth: 1 }} />
            <text x="22" y="27" textAnchor="middle">{c === "S" ? "start" : c === "G" ? "juice" : ""}</text>
          </g>
        )))}
      </svg>
    </figure>
  );
}
const walker = memo((key) => { const [runs, later] = key.split(" ").map(Number); return sim.explorer({ rows: sim.maze, runs: runs!, later: later! }); });
const promise = (v: { runs: number; later: number }) => { const e = walker(`${v.runs} ${v.later}`); return { ...e, start: e.value[e.start[1] * e.W + e.start[0]]!, known: e.value.filter((q) => q > 0.001).length }; };
const valueMaze = makeLab({
  controls: { runs: slider("Runs through the maze", 0, 0, 40), later: slider("Worth of a step later", 0.9, 0.5, 0.9, 0.1, (v) => `× ${show(v)}`) },
  view: (v) => { const p = promise(v); return <Maze value={p.value} W={p.W} rows={sim.maze} summary={`A maze from above, after ${v.runs} runs. ${p.known} squares promise something. The start promises ${show(p.start, 3)}.`} />; },
  read: (v) => { const p = promise(v); return { "Squares with a promise": p.known, "Promise at the start": show(p.start, 3), "Steps in the last run": v.runs ? p.lengths.at(-1)! : "none yet" }; },
  missions: [
    { text: "Send the agent through the maze once. Which squares promise something now?", ok: ({ runs }) => runs === 1, solve: { runs: 1 }, yes: "Only the square right before the juice. Every other step of that long walk taught it nothing.", ask: "Is the first slider at exactly one run?" },
    { text: "Go on until even the start promises 0.4 or more.", ok: (v) => promise(v).start >= 0.4, solve: { runs: 40 }, yes: "The promise crept back, one square at a time. And the walk got much shorter.", ask: "What happens to the dark squares with each run?" },
    { text: "Keep the 40 runs, and make a step later worth only half. What does the start promise now?", ok: ({ runs, later }) => runs === 40 && later <= 0.5, solve: { later: 0.5 }, yes: "Nearly nothing. Halve something again for every step of the way, and little is left.", ask: "Is the second slider at its lowest value?" },
  ],
  after: "All three are done. Why did the promise start at the juice, and not at the start?",
});

const amounts = [0, 1, 5, 20];
const RUNS = 35;
const OPENS = 15;
const planner = memo((key) => { const [dreams, open] = key.split(" ").map(Number); return sim.average({ rows: sim.longWay, dreams: amounts[dreams!]!, runs: RUNS, opens: open ? OPENS : -1, gap: sim.GAP }, 20); });
const dreamer = makeLab({
  controls: { dreams: pickOne("Steps in its head for each real step", ["No replay", "1 step", "5 steps", "20 steps"]), gate: pickOne("The wall", ["Wall stays closed", "Wall opens after run 15"]) },
  view: ({ dreams, gate }) => { const l = planner(`${dreams} ${gate}`); return <Chart summary={`Steps to the juice in each of ${RUNS} runs. In run 5 it took ${Math.round(l[4]!)} steps, and in the last run ${Math.round(l[RUNS - 1]!)}.`} x={{ label: "Run", min: 1, max: RUNS, ticks: [1, 5, 15, 25, 35] }} y={{ label: "Steps to the juice", min: 0, max: 60, ticks: [0, 20, 40, 60] }} marks={gate ? [{ x: OPENS + 0.5, label: "wall opens" }] : []} lines={[{ points: l.map((y, i) => [i + 1, Math.min(60, y)] as const) }]} />; },
  read: ({ dreams, gate }) => { const l = planner(`${dreams} ${gate}`); return { "Steps in run 5": Math.round(l[4]!), [`Steps in run ${RUNS}`]: Math.round(l[RUNS - 1]!) }; },
  missions: [
    { text: "This agent never replays anything. In run 5, it still wanders for hundreds of steps. Bring that below 20.", ok: ({ dreams, gate }) => !gate && planner(`${dreams} 0`)[4]! < 20, solve: { dreams: 2 }, yes: "The same few real walks, and each one taught it much more. It went over them again and again in its head.", ask: "Which buttons give it more from each real step?" },
    { text: "Turn the replay off again, and let a shortcut open after run 15. Does the agent use it?", ok: ({ dreams, gate }) => !dreams && gate === 1, solve: { dreams: 0, gate: 1 }, yes: "No. We even led it through the gap once. But that one step didn't reach its habits further back.", ask: "Is the replay off, and the wall set to open?" },
    { text: "The wall still opens. Give the agent enough replay to need fewer than 9 steps in the last run.", ok: ({ dreams, gate }) => gate === 1 && planner(`${dreams} 1`)[RUNS - 1]! < 9, solve: { dreams: 2 }, yes: "It learned the new way from one visit to the gap. In its head, it connected that with all it knew.", ask: "What helped it in the first request?" },
  ],
  after: "All three are done. Twenty steps in the head cost computing time. When would that be too much?",
});

const ROUNDS = 30;
const usual = sim.twoSides(0.3, 0.1, ROUNDS).juice;
/** The learner chooses left or right for juice, thirty times. One side pays more often, and they swap halfway. */
function JuiceLeftRight({ report }: LabProps) {
  const [luck] = useState(() => { const r = seeded(Math.floor(Math.random() * 1e6)); return Array.from({ length: ROUNDS }, () => r()); });
  const [first] = useState(() => Number(luck[0]! < 0.5));
  const [done, setDone] = useState<{ side: number; juice: boolean; good: boolean }[]>([]);
  const n = done.length;
  const choose = (side: number) => {
    const better = n < ROUNDS / 2 ? first : 1 - first;
    const all = [...done, { side, good: side === better, juice: luck[(n * 7 + 1) % ROUNDS]! < (side === better ? sim.OFTEN : 1 - sim.OFTEN) }];
    setDone(all);
    report({ rounds: all.length });
  };
  const won = done.filter((d) => d.juice).length;
  const last = done.at(-1);
  const over = n === ROUNDS;
  return (
    <>
      <p className="ticket">{over ? `You got ${won} drops in ${ROUNDS} rounds. The learning agent gets ${show(usual)} on average. After round 15, the two sides swapped. You chose the better side ${done.slice(0, 15).filter((d) => d.good).length} times before that, and ${done.slice(15).filter((d) => d.good).length} times after it.` : <><strong>Round {n + 1} of {ROUNDS}.</strong> One side pays more often than the other. Which one is it? It may change.</>}</p>
      <p className="tag">Simulated data</p>
      <Chart tall={200} summary={`Your ${n} rounds so far. Dots at the top are right, and dots at the bottom are left. ${won} of them paid.`} x={{ label: "Round (dark dots paid juice)", min: 0, max: ROUNDS + 1, ticks: [1, 10, 20, 30] }} y={{ label: "Left        Right", min: 0, max: 3, ticks: [] }} dots={done.map((d, i) => ({ at: [i + 1, 1 + d.side], tone: d.juice ? "main" as const : "faint" as const }))} marks={over ? [{ x: 15.5, label: "swap" }] : []} />
      {!over && <div className="button-row"><button type="button" className="action" onClick={() => choose(0)}>Left</button><button type="button" className="action" onClick={() => choose(1)}>Right</button></div>}
      <p aria-live="polite">{last && !over ? (last.juice ? `Juice! ${won} drops so far.` : `Nothing this time. ${won} drops so far.`) : ""}</p>
    </>
  );
}

export const labsC14 = { "moving-surprise": movingSurprise, "slot-machines": slotMachines, "value-maze": valueMaze, "steps-in-its-head": dreamer, "juice-left-right": { Lab: JuiceLeftRight, best: { rounds: ROUNDS } } };
