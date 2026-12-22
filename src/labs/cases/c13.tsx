import { useState } from "react";
import { Chart } from "../../components/Chart";
import { seeded } from "../../engine/random";
import { normal } from "../../report/sims";
import { makeLab, pickOne, slider } from "../make";
import type { LabProps } from "../registry";
import * as sim from "./c13.sim";

const show = (n: number, places = 1) => String(Number(n.toFixed(places))).replace(/^-/, "−").replace(/^−0$/, "0");
const percent = (n: number) => `${show(100 * n, 0)}%`;
const memo = <T,>(f: (...key: number[]) => T) => { const seen = new Map<string, T>(); return (...key: number[]) => { const k = key.join(); if (!seen.has(k)) seen.set(k, f(...key)); return seen.get(k)!; }; };

const clearness = [0.25, 0.5];
const record = memo((clear, limit) => sim.record(clearness[clear!]!, limit!));
const steps = (max: number, step: number) => Array.from({ length: Math.round(max / step) }, (_, i) => (i + 1) * step);
const enough = makeLab({
  controls: { limit: slider("Evidence you ask for", 0.5, 0.5, 6, 0.5), clear: pickOne("The water", ["Murky", "Clear"], 1) },
  view: ({ limit, clear }) => <Chart summary={`Twelve decisions. Each line gathers evidence until it reaches ${show(limit)} above or below. ${percent(record(clear, limit).right)} end on the right side.`} x={{ label: "Looks", min: 0, max: 30, ticks: [0, 10, 20, 30] }} y={{ label: "Evidence", min: -7, max: 7, ticks: [-6, 0, 6] }} marks={[{ y: limit, label: "right" }, { y: -limit, label: "left" }]}
    lines={Array.from({ length: 12 }, (_, i) => sim.decide(clearness[clear]!, limit, 100 + i)).map((p) => ({ points: p.slice(0, 31).map((v, t) => [t, v] as const), tone: p.at(-1)! > 0 ? "main" as const : "other" as const }))} />,
  read: ({ limit, clear }) => { const r = record(clear, limit); return { "Good decisions": percent(r.right), "Looks, on average": show(r.looks), "Fish in ten hours": show(r.fish) }; },
  missions: [
    { text: "The fish are on the right. Each look tells you a little. Ask for so much evidence that 95% of your decisions are good.", ok: ({ limit, clear }) => clear === 1 && record(1, limit).right >= 0.95, solve: { limit: 3 }, yes: "It takes about 7 looks instead of 1 or 2. Patience buys good decisions.", ask: "Move the two dashed lines apart. What happens to the share of good decisions?" },
    { text: "Now the water is murky, and each look tells you less. Get 90% again. What does it cost?", ok: ({ limit, clear }) => clear === 0 && record(0, limit).right >= 0.9, solve: { clear: 0, limit: 5 }, yes: "20 looks for each decision. The weaker the evidence, the more time the same safety costs.", ask: "Did you switch to murky water? Then ask for more evidence." },
    { text: "Clear water again. A look takes a minute, and the walk to the next lake takes ten. Catch as many fish as you can in ten hours.", ok: ({ limit, clear }) => clear === 1 && record(1, limit).fish >= Math.max(...steps(6, 0.5).map((l) => record(1, l).fish)) - 0.05, solve: { clear: 1, limit: 1 }, yes: "The most fish come from about 2 looks, with only 82% good decisions. Being right isn't everything, if time is short.", ask: "Try small and large limits, and compare the fish. Is the safest choice the best one?" },
  ],
  after: "All three are done. When would you take the time to be 99% sure, in spite of the fish?",
});

const flips = [0.01, 0.02, 0.04, 0.1, 0.2, 0.35, 0.5];
const followed = memo((world, flip) => sim.follow(sim.worlds[world!]!.readings, flips[flip!]!));
const which = makeLab({
  controls: { world: pickOne("The world", ["Calm", "Restless"]), flip: slider("How often you expect a switch", 6, 0, 6, 1, (v) => `${show(100 * flips[v]!, 0)}% of moments`) },
  view: ({ world, flip }) => { const w = sim.worlds[world]!; const p = followed(world, flip); return <><Chart tall={200} summary="Sixty noisy readings, and the hidden state behind them, which jumps between 1 and −1." x={{ label: "Moment", min: 0, max: 60, ticks: [0, 30, 60] }} y={{ label: "Reading", min: -5, max: 5, ticks: [-1, 1] }} lines={[{ points: w.states.slice(0, 60).flatMap((s, i) => [[i, s], [i + 1, s]] as [number, number][]), tone: "faint" }]} dots={w.readings.slice(0, 60).map((m, i) => ({ at: [i + 0.5, Math.max(-5, Math.min(5, m))], tone: "other", small: true }))} />
    <Chart tall={190} summary={`Your belief that the state is 1, after each reading. It is on the right side ${percent(sim.hits(p, w.states))} of the time.`} x={{ label: "Moment", min: 0, max: 60, ticks: [0, 30, 60] }} y={{ label: "Belief in 1", min: 0, max: 1, ticks: [0, 0.5, 1] }} marks={[{ y: 0.5 }]} lines={[{ points: p.slice(0, 60).map((v, i) => [i + 0.5, v] as const) }]} /></>; },
  read: ({ world, flip }) => ({ "Right about the state": percent(sim.hits(followed(world, flip), sim.worlds[world]!.states)) }),
  missions: [
    { text: "The pale line is the hidden state. You expect a switch half of the time, so you forget everything at once. Get to 87% or more.", ok: ({ world, flip }) => !world && sim.hits(followed(0, flip), sim.worlds[0]!.states) >= 0.87, solve: { flip: 2 }, yes: "From 75% to 87%, with the same readings. In a calm world, the recent past is worth remembering.", ask: "This world rarely switches. What should you expect, then?" },
    { text: "Keep that expectation, and go into a restless world. How well does it work there?", ok: ({ world, flip }) => world === 1 && flip <= 2, solve: { world: 1 }, yes: "Down to 75% or less. You cling to the past, while the world has long moved on.", ask: "Did you change only the world?" },
    { text: "Find an expectation that suits the restless world: 82% or more.", ok: ({ world, flip }) => world === 1 && sim.hits(followed(1, flip), sim.worlds[1]!.states) >= 0.82, solve: { flip: 5 }, yes: "It switches about every third moment, and so do your thoughts. How much to remember depends on the world.", ask: "Raise the expected number of switches. Where is the best place?" },
  ],
  after: "All three are done. How could you find out how often a world switches, if nobody tells you?",
});

const where = makeLab({
  controls: { trust: slider("How far to move towards a reading", 1, 0, 1, 0.1, (v) => percent(v)), collar: pickOne("The collar", ["Poor collar", "Good collar"]) },
  view: ({ trust, collar }) => { const c = sim.collars[collar]!; const line = (v: readonly number[]) => v.map((y, i) => [i, Math.max(-14, Math.min(14, y))] as const); return <Chart tall={280} summary={`Astrocat's true path, noisy readings, and your estimate, which misses by ${show(sim.missOf(sim.track(c.readings, trust), c.truth))} on average.`} x={{ label: "Time", min: 0, max: 60, ticks: [0, 30, 60] }} y={{ label: "Place", min: -14, max: 14, ticks: [-10, 0, 10] }} lines={[{ points: line(c.truth), tone: "faint" }, { points: line(sim.track(c.readings, trust)) }]} dots={line(c.readings).map((at) => ({ at, tone: "other", small: true }))} />; },
  read: ({ trust, collar }) => { const c = sim.collars[collar]!; return { "Average miss of the collar": show(sim.missOf(c.readings, c.truth)), "Average miss of your estimate": show(sim.missOf(sim.track(c.readings, trust), c.truth), 2) }; },
  missions: [
    { text: "At the moment, you believe every reading. Follow Astrocat's pale path with half of the collar's miss: 1.5 or less.", ok: ({ trust, collar }) => !collar && sim.missOf(sim.track(sim.collars[0]!.readings, trust), sim.collars[0]!.truth) <= 1.5, solve: { trust: 0.2 }, yes: "You predict, measure, and then move only a fifth of the way. That is far better than the collar itself.", ask: "The readings jump about more than a cat does. Should you follow every jump?" },
    { text: "Ignore the collar completely. What happens?", ok: ({ trust }) => trust === 0, solve: { trust: 0 }, yes: "Your estimate rests at 0, while Astrocat floats off. A prediction without a measurement loses touch.", ask: "At how much percent do you not move at all?" },
    { text: "Astrocat gets a good collar. Bring your miss to 0.67 or less.", ok: ({ trust, collar }) => collar === 1 && sim.missOf(sim.track(sim.collars[1]!.readings, trust), sim.collars[1]!.truth) <= 0.67, solve: { collar: 1, trust: 0.7 }, yes: "A better collar deserves more trust: about 70% of the way instead of 20%.", ask: "Did you switch collars? Then trust it more than before." },
  ],
  after: "All three are done. What should you do, if the collar gets better or worse during the flight?",
});

const steadyGaze = makeLab({
  controls: { trust: slider("How far to move towards a reading", 0.6, 0.1, 1, 0.1, (v) => percent(v)), leap: pickOne("Leaps", ["No rule for leaps", "Start afresh after two far readings"]) },
  view: ({ trust, leap }) => { const p = sim.steady(trust, leap === 1); return <Chart square summary={`A gaze that rests at four places. The estimate misses it by ${show(sim.gazeMiss(p), 2)} on average.`} x={{ label: "Across the screen", min: 0, max: 10, ticks: [0, 5, 10] }} y={{ label: "Up the screen", min: 0, max: 10, ticks: [0, 5, 10] }} dots={sim.gaze.readings.map((at) => ({ at, tone: "faint", small: true }))} lines={[{ points: p }, { points: sim.gaze.truth, tone: "other", dashed: true }]} />; },
  read: ({ trust, leap }) => ({ "Average miss of the tracker": show(sim.gazeMiss(sim.gaze.readings), 2), "Average miss of your estimate": show(sim.gazeMiss(sim.steady(trust, leap === 1)), 2) }),
  missions: [
    { text: "The dashed line is the true gaze. Find the best trust without a rule for leaps.", ok: ({ trust, leap }) => !leap && sim.gazeMiss(sim.steady(trust, false)) <= 0.65, solve: { trust: 0.4 }, yes: "0.64, down from 0.98. It is a compromise: calm enough for the rests, and quick enough for the leaps.", ask: "Try a little less trust. When does the miss stop falling?" },
    { text: "Smooth hard: 10%. Watch what happens after each leap.", ok: ({ trust, leap }) => !leap && trust === 0.1, solve: { trust: 0.1 }, yes: "It creeps after the gaze and arrives when that has already left. The model expected drifting, and not leaping.", ask: "Is the first slider at 10%, with no rule for leaps?" },
    { text: "Now add the rule for leaps, and bring the miss below 0.5.", ok: ({ trust, leap }) => leap === 1 && sim.gazeMiss(sim.steady(trust, true)) < 0.5, solve: { leap: 1, trust: 0.2 }, yes: "Calm at rest and quick at a leap. A better model of the movement beat a better setting.", ask: "With the rule, you can afford to smooth more. Which trust is best now?" },
  ],
  after: "All three are done. Why did the rule wait for two far readings, and not for one?",
});

const starts = [{ slow: 4, fast: 6, flip: 0.3 }, { slow: 5, fast: 5, flip: 0.3 }, { slow: 8, fast: 2, flip: 0.3 }];
const learned = memo((start, count) => sim.rounds(starts[start!]!, count!));
const learnRules = makeLab({
  controls: { start: pickOne("First guess", ["4 and 6 spikes", "5 and 5 spikes", "8 and 2 spikes"]), rounds: slider("Rounds of learning", 0, 0, 10) },
  view: ({ start, rounds }) => { const l = learned(start, rounds); return <><Chart tall={190} summary="Spike counts of a cell at 100 moments. It has calm and busy stretches." x={{ label: "Moment", min: 0, max: 100, ticks: [0, 50, 100] }} y={{ label: "Spikes", min: 0, max: 18, ticks: [0, 9, 18] }} bars={sim.modes.slice(0, 100).map((m, i) => ({ from: i, to: i + 0.8, high: m.count, tone: "faint" }))} marks={[{ y: l.guess.slow }, { y: l.guess.fast }]} />
    <Chart tall={170} summary="The chance that the cell is in mode B, at each moment." x={{ label: "Moment", min: 0, max: 100, ticks: [0, 50, 100] }} y={{ label: "Mode B?", min: 0, max: 1, ticks: [0, 0.5, 1] }} lines={[{ points: l.chance.slice(0, 100).map((c, i) => [i + 0.4, c] as const) }]} /></>; },
  read: ({ start, rounds }) => { const l = learned(start, rounds); return { "Mode A": `${show(l.guess.slow)} spikes`, "Mode B": `${show(l.guess.fast)} spikes`, "Fit (log-likelihood, bits)": show(l.fit, 0) }; },
  missions: [
    { text: "This cell has two modes, and nobody knows how fast it fires in each. Start with 4 and 6, and learn until the numbers stop moving.", ok: ({ start, rounds }) => !start && rounds >= 3, solve: { rounds: 5 }, yes: "It went to 2.5 and 8.6. Really, the modes were 3 and 9. Nobody had told the computer which moment belongs where.", ask: "Add one round after the other. When do the numbers hardly change any more?" },
    { text: "Start with the same guess for both modes. What happens?", ok: ({ start, rounds }) => start === 1 && rounds >= 3, solve: { start: 1, rounds: 5 }, yes: "It never gets going. If both modes look the same, no moment can be sorted.", ask: "Did you choose 5 and 5, with a few rounds?" },
    { text: "Start with 8 and 2. Compare the end with that of your first start.", ok: ({ start, rounds }) => start === 2 && rounds >= 3, solve: { start: 2 }, yes: "The same two numbers, with swapped names. The computer finds two modes. What they mean is up to you.", ask: "Did you choose 8 and 2, with a few rounds?" },
  ],
  after: "All three are done. How would you choose a first guess, if you know nothing at all?",
});

const ROUNDS = 10;
const fresh = (seed: number) => { const r = seeded(seed); return Array.from({ length: ROUNDS }, () => { const side = r() < 0.5 ? -1 : 1; return { side, looks: Array.from({ length: 25 }, () => 0.5 * side + normal(r)) }; }); };
const modelCurve = steps(16, 1).map((n) => [n, 100 * sim.after(n)] as [number, number]);
/** The learner takes looks and decides, ten times. Then their speed and accuracy are set beside the best possible observer. */
function YourOwnSpeed({ report }: LabProps) {
  const [trials] = useState(() => fresh(Math.floor(Math.random() * 1e6)));
  const [done, setDone] = useState<{ looks: number; right: boolean }[]>([]);
  const [seen, setSeen] = useState(1);
  const trial = trials[done.length];
  const decide = (side: number) => { const all = [...done, { looks: seen, right: side === trial!.side }]; setDone(all); setSeen(1); report({ rounds: all.length }); };
  const last = done.at(-1);
  const right = done.filter((d) => d.right).length;
  const looks = done.reduce((s, d) => s + d.looks, 0) / Math.max(1, done.length);
  return (
    <>
      <p className="ticket">{trial ? <><strong>Round {done.length + 1} of {ROUNDS}.</strong> Are the fish left or right? Bars to the right speak for right. Look as often as you like, and then decide.</> : `You looked ${show(looks)} times on average, and ${right} of ${ROUNDS} decisions were good. The line shows the best that anyone could do with a fixed number of looks. Ten rounds are few, so luck plays a part.`}</p>
      <p className="tag">Simulated data</p>
      {trial ? (
        <Chart summary={`Your looks so far: ${trial.looks.slice(0, seen).map((v) => show(v)).join(", ")}. Numbers above 0 speak for right.`} x={{ label: "Speaks for left        Speaks for right", min: -3.5, max: 3.5, ticks: [0] }} y={{ label: "Looks", min: 0, max: Math.max(8, seen), ticks: [] }} marks={[{ x: 0 }]}
          lines={trial.looks.slice(0, seen).map((v, i) => ({ points: [[0, i + 0.5], [Math.max(-3.4, Math.min(3.4, v)), i + 0.5]], tone: v > 0 ? "main" as const : "other" as const }))} dots={trial.looks.slice(0, seen).map((v, i) => ({ at: [Math.max(-3.4, Math.min(3.4, v)), i + 0.5], tone: v > 0 ? "main" as const : "other" as const, small: true }))} />
      ) : (
        <Chart summary={`Good decisions against looks. The best possible curve rises from 69% at one look to 98% at sixteen. You are at ${show(looks)} looks and ${10 * right}%.`} x={{ label: "Looks", min: 0, max: 16, ticks: [0, 4, 8, 12, 16] }} y={{ label: "Good decisions (%)", min: 0, max: 105, ticks: [0, 50, 100] }} marks={[{ y: 50, label: "guessing" }]} lines={[{ points: modelCurve }]} dots={[{ at: [Math.min(16, looks), 10 * right], tone: "other" }]} labels={[{ at: [Math.min(14, looks), Math.max(8, 10 * right - 14)], text: "you" }]} />
      )}
      {trial && <div className="button-row"><button type="button" className="action" disabled={seen >= trial.looks.length} onClick={() => setSeen(seen + 1)}>Look again</button><button type="button" className="action" onClick={() => decide(-1)}>Decide: left</button><button type="button" className="action" onClick={() => decide(1)}>Decide: right</button></div>}
      <p aria-live="polite">{trial && last ? (last.right ? "The last decision was good." : "In the last round, the fish were on the other side.") : ""}</p>
    </>
  );
}

export const labsC13 = { "seen-enough": enough, "hidden-state": which, "where-is-astrocat": where, "steady-gaze": steadyGaze, "learn-the-rules": learnRules, "your-own-speed": { Lab: YourOwnSpeed, best: { rounds: ROUNDS } } };
