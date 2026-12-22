import { Chart, curve } from "../../components/Chart";
import { makeLab, slider } from "../make";
import * as sim from "./sim";

const round = (n: number, places = 1) => n.toFixed(places);
const ms = (v: number) => (v === 1 ? "1 millisecond" : `${v} milliseconds`);
/** A straight line through a point, drawn a little way each side. */
const through = (x: number, y: number, slope: number, reach: number) => [[x - reach, y - slope * reach], [x + reach, y + slope * reach]] as const;

const slopeHere = makeLab({
  controls: { t: slider("Time", 1, 0, 10, 0.5, ms) },
  view: ({ t }) => (
    <Chart summary={`A voltage that rises and falls once. At ${t} milliseconds it changes by ${round(sim.bumpSlope(t))} millivolts per millisecond.`}
      x={{ label: "Time (milliseconds)", min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] }} y={{ label: "Voltage (millivolts)", min: -80, max: -20, ticks: [-80, -60, -40, -20] }}
      lines={[{ points: curve(sim.bump, 0, 10) }, { points: through(t, sim.bump(t), sim.bumpSlope(t), 1.1), tone: "other" }]} dots={[{ at: [t, sim.bump(t)], tone: "other" }]} />
  ),
  read: ({ t }) => ({ "Slope here": `${round(sim.bumpSlope(t)).replace("-0.0", "0.0")} mV per ms` }),
  missions: [
    { text: "Find the moment when the voltage stands still.", ok: ({ t }) => t === 4, solve: { t: 4 }, yes: "At the very top, it is no longer rising and not yet falling. The slope is 0.", ask: "What does the purple line look like when nothing changes?" },
    { text: "Find the moment when it climbs fastest.", ok: ({ t }) => t === 2.5, solve: { t: 2.5 }, yes: "Yes. The steepest place is on the way up, not at the top.", ask: "Where does the slope read highest? Try one step either side." },
    { text: "Now find where it falls fastest.", ok: ({ t }) => t === 5.5, solve: { t: 5.5 }, yes: "A falling line has a slope below zero.", ask: "Going down gives a minus sign. Where is the number furthest below zero?" },
  ],
  after: "All three are done. Notice that a high voltage and a steep one are different things.",
});

const slopeRule = makeLab({
  controls: { n: slider("Power", 2, 1, 3), x: slider("Place", 1, 0, 4), guess: slider("Your slope", 0, 0, 16) },
  data: "none",
  view: ({ n, x, guess }) => (
    <Chart summary={`The curve x to the power ${n}, with your line of slope ${guess} touching it at ${x}.`} x={{ label: "x", min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5] }} y={{ label: `x to the power ${n}`, min: 0, max: 20, ticks: [0, 5, 10, 15, 20] }}
      lines={[{ points: curve((u) => sim.power(u, n), 0, Math.min(5, 20 ** (1 / n))) }, { points: ([[x, sim.power(x, n)]] as [number, number][]).flatMap(([a, b]) => { const up = guess ? Math.min(0.9, (20 - b) / guess) : 0.9; const down = guess ? Math.min(0.9, b / guess, a) : Math.min(0.9, a); return [[a - down, b - guess * down], [a + up, b + guess * up]] as [number, number][]; }), tone: "other" }]}
      dots={[{ at: [x, sim.power(x, n)], tone: "other" }]} />
  ),
  missions: [
    { text: "Keep the power at 2 and go to place 2. Tilt your line until it lies along the curve.", ok: ({ n, x, guess }) => n === 2 && x === 2 && guess === 4, solve: { x: 2, guess: 4 }, yes: "The slope is 4.", ask: "Does your line cut through the curve, or lie along it?" },
    { text: "Same curve, place 4. Can you guess the slope before you look?", ok: ({ n, x, guess }) => n === 2 && x === 4 && guess === 8, solve: { x: 4, guess: 8 }, yes: "8. At 2 it was 4, and at 4 it is 8. For this curve, the slope is always twice the place.", ask: "At place 2, the slope was 4. How does it grow with the place?" },
    { text: "Change the power to 3, and go back to place 2.", ok: ({ n, x, guess }) => n === 3 && x === 2 && guess === 12, solve: { n: 3, x: 2, guess: 12 }, yes: "12, which is 3 × 2 × 2. The power comes down in front, and one is taken off it.", ask: "Try 3 × 2 squared. Does that line lie along the curve?" },
  ],
  button: "Check the slope",
  after: "All three are done. Try the power 1. Why is its slope the same everywhere?",
});

const stepSize = makeLab({
  controls: { k: slider("Step size", 0, 0, 15, 1, (k) => (k ? `0.${"0".repeat(k - 1)}1` : "1")) },
  data: "none",
  view: ({ k }, solved) => {
    const shown = solved ? Array.from({ length: 16 }, (_, i) => i) : [k];
    return <Chart summary={`With a step of ten to the minus ${k}, the measured slope is wrong by ${sim.miss(k).toExponential(1)}.`}
      x={{ label: "Zeros in the step (smaller step →)", min: 0, max: 15, ticks: [0, 5, 10, 15] }} y={{ label: "Digits that are right", min: 0, max: 10, ticks: [0, 5, 10] }}
      dots={shown.map((i) => ({ at: [i, Math.max(0, -Math.log10(sim.miss(i)))], tone: i === k ? "other" : "main", small: i !== k }))} />;
  },
  read: ({ k }) => ({ "Measured slope": sim.measured(k).toFixed(9), "True slope": Math.cos(1).toFixed(9) }),
  missions: [
    { text: "Shrink the step until the first six digits after the point are right.", ok: ({ k }) => sim.miss(k) < 1e-6, solve: { k: 8 }, yes: "A smaller step follows the curve more closely.", ask: "Which way should the step go to follow the curve more closely?" },
    { text: "If small is good, tiny must be better. Make the step as small as you can.", ok: ({ k }) => k >= 14, solve: { k: 15 }, yes: "Worse! The two heights are now so close that the computer's rounding swamps the difference.", ask: "How small does the slider go?" },
  ],
  after: "Both are done. The dots show every step size. The best one is in the middle.",
});

const slices = makeLab({
  controls: { end: slider("Stop at", 8, 1, 10, 1, (v) => `${v} seconds`), count: slider("Slices", 3, 1, 60) },
  view: ({ end, count }) => {
    const { bars, total } = sim.sliced(end, count);
    return <Chart summary={`A firing rate cut into ${count} slices up to ${end} seconds. The slices add up to ${round(total, 0)} spikes.`}
      x={{ label: "Time (seconds)", min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] }} y={{ label: "Spikes per second", min: 0, max: 40, ticks: [0, 10, 20, 30, 40] }}
      bars={bars.map((b) => ({ ...b, tone: "faint" }))} lines={[{ points: curve(sim.rate, 0, 10) }]} />;
  },
  read: ({ end, count }) => ({ "Slices add up to": `${round(sim.sliced(end, count).total, 0)} spikes`, "True total": `${round(sim.exactTotal(end), 0)} spikes` }),
  missions: [
    { text: "How many spikes were fired in the first 5 seconds? Use few slices first, then enough to land within 2 spikes of the truth.", ok: ({ end, count }) => end === 5 && Math.abs(sim.sliced(end, count).total - sim.exactTotal(end)) <= 2, solve: { end: 5, count: 8 }, yes: "Thin slices leave almost no gaps, so their sum is close to the true area.", ask: "Is the end at 5 seconds? What happens to the gaps when the slices get thinner?" },
    { text: "Stop at the second where the total is closest to 100 spikes.", ok: ({ end }) => end === 3, solve: { end: 3 }, yes: "91 spikes so far. The total keeps climbing after that, even while the rate falls.", ask: "Move the end and watch the total. Which one comes nearest to 100?" },
  ],
  after: "Both are done. Look: when the rate falls, does the total fall too?",
});

const twoKnobs = makeLab({
  controls: { go: slider("Go messages", 2, 0, 30), stop: slider("Stop messages", 0, 0, 20) },
  view: ({ go, stop }) => (
    <Chart summary={`With ${go} go messages and ${stop} stop messages, the neuron fires ${round(sim.fires(go, stop))} spikes a second.`} x={{ label: "Go messages", min: 0, max: 30, ticks: [0, 10, 20, 30] }} y={{ label: "Spikes per second", min: 0, max: 60, ticks: [0, 20, 40, 60] }}
      lines={[{ points: curve((g) => sim.fires(g, stop), 0, 30) }]} dots={[{ at: [go, sim.fires(go, stop)], tone: "other" }]} />
  ),
  read: ({ go, stop }) => ({ Rate: round(sim.fires(go, stop)), "One more go adds": round(sim.fires(go + 1, stop) - sim.fires(go, stop)), "One more stop adds": round(sim.fires(go, stop + 1) - sim.fires(go, stop)) }),
  missions: [
    { text: "Leave Stop at 0. Find where one more go message makes the biggest difference.", ok: ({ go, stop }) => stop === 0 && (go === 9 || go === 10), solve: { go: 10 }, yes: "Yes. Here the curve is steepest, so the neuron is most sensitive.", ask: "Watch \"One more go adds\". Where is it largest?" },
    { text: "Still at Stop 0, find where one more go message does almost nothing, although the neuron fires at over 55.", ok: ({ go, stop }) => stop === 0 && sim.fires(go, 0) > 55 && sim.fires(go + 1, 0) - sim.fires(go, 0) < 0.5, solve: { go: 22 }, yes: "It is close to its top speed, so more go hardly helps.", ask: "Where does the curve go flat at the top?" },
    { text: "Hold Go at 20. Change only Stop, until one more stop message takes away the most.", ok: ({ go, stop }) => go === 20 && (stop === 12 || stop === 13 || stop === 11), solve: { go: 20, stop: 12 }, yes: "You held one knob still and moved the other. That is all a partial derivative is.", ask: "Is Go at 20? Then where is \"One more stop adds\" furthest below zero?" },
  ],
  after: "All three are done. Notice how Stop slides the whole curve along.",
});

const ownSize = makeLab({
  controls: { a: slider("Rule: change by", 0.1, -0.5, 0.5, 0.1, (v) => `${v} × itself`), start: slider("Start", 5, 0, 50) },
  data: "none",
  view: ({ a, start }) => (
    <Chart summary={`Starting at ${start}, changing by ${a} times itself. At time 10 it is ${round(sim.grown(start, a, 10))}.`} x={{ label: "Time", min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] }} y={{ label: "Amount", min: 0, max: 100, ticks: [0, 50, 100] }}
      lines={[{ points: curve((t) => sim.grown(start, a, t), 0, a > 0 && start ? Math.min(10, Math.log(100 / start) / a) : 10) }]} dots={[{ at: [0, start], tone: "other" }]} />
  ),
  read: ({ a, start }) => ({ "Change at the start": round(a * start), "Amount at time 10": round(sim.grown(start, a, 10)) }),
  missions: [
    { text: "Make it shrink to about half in 7 units of time, starting from 40.", ok: ({ a, start }) => start === 40 && Math.abs(a + 0.1) < 0.01, solve: { a: -0.1, start: 40 }, yes: "Below zero, it shrinks. And as it gets smaller, it shrinks more slowly.", ask: "Should the rule add, or take away? Then look at time 7." },
    { text: "Set the rule to 0.3, and find a start from which nothing ever changes.", ok: ({ a, start }) => Math.abs(a - 0.3) < 0.01 && start === 0, solve: { a: 0.3, start: 0 }, yes: "0.3 times nothing is nothing. A place where change stops is a resting point.", ask: "The change is 0.3 times the amount. For which amount is that zero?" },
    { text: "From that resting point, move the start by 1. Where does it lead?", ok: ({ a, start }) => Math.abs(a - 0.3) < 0.01 && start === 1, solve: { start: 1 }, yes: "It runs away. The same rule can hold still or explode, depending on where it starts.", ask: "Is the rule still 0.3, and the start at 1?" },
  ],
  after: "All three are done. One rule describes many stories, and the start picks one.",
});

const timeConstant = makeLab({
  controls: { tau: slider("Time constant", 10, 2, 50, 1, ms), push: slider("Push", 10, 0, 30) },
  view: ({ tau, push }) => (
    <Chart summary={`After a push of ${push} with a time constant of ${tau} milliseconds, the voltage is ${round(sim.leaky(20, tau, push))} at 20 milliseconds, and heads for ${-70 + push}.`}
      x={{ label: "Time after the push (milliseconds)", min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] }} y={{ label: "Voltage (millivolts)", min: -72, max: -38, ticks: [-70, -60, -50, -40] }}
      lines={[{ points: curve((t) => sim.leaky(t, tau, push), 0, 100) }]} marks={[{ y: -70 + push, label: "heading here" }]} dots={[{ at: [tau, sim.leaky(tau, tau, push)], tone: "other" }]} />
  ),
  read: ({ tau, push }) => ({ "At 20 ms": round(sim.leaky(20, tau, push)), "After one time constant": push ? `${round((100 * (sim.leaky(tau, tau, push) + 70)) / push, 0)}% of the way` : "no push" }),
  missions: [
    { text: "Make the voltage settle at -50.", ok: ({ push }) => push === 20, solve: { push: 20 }, yes: "The push decides where it ends up: -70 + 20.", ask: "Rest is -70. How big a push leads to -50?" },
    { text: "Same push. Make the cell slower, so that at 20 milliseconds it is only 63% of the way there.", ok: ({ tau, push }) => push === 20 && tau === 20, solve: { tau: 20 }, yes: "After one time constant, any leaky cell is 63% of the way, whatever the push.", ask: "The dot marks 63% of the way. When should it be there?" },
    { text: "Now the cell must reach -55 within 10 milliseconds, still with a push of 20.", ok: ({ tau, push }) => push === 20 && sim.leaky(10, tau, push) >= -55, solve: { tau: 7 }, yes: "A short time constant means a quick answer. But it forgets quickly too.", ask: "What must change if the push may not?" },
  ],
  after: "All three are done. The push sets where, and the time constant sets how fast.",
});

const bigSteps = makeLab({
  controls: { dt: slider("Step", 8, 1, 25, 1, ms) },
  view: ({ dt }) => (
    <Chart summary={`A fading voltage, stepped every ${dt} milliseconds. The largest error is ${round(sim.worst(dt))} millivolts.`} x={{ label: "Time (milliseconds)", min: 0, max: 60, ticks: [0, 20, 40, 60] }} y={{ label: "Voltage (millivolts)", min: -120, max: -30, ticks: [-110, -90, -70, -50] }}
      lines={[{ points: curve(sim.fading, 0, 60) }, { points: sim.euler(dt), tone: "other" }]} dots={sim.euler(dt).map((p) => ({ at: p, tone: "other" as const, small: true }))} />
  ),
  read: ({ dt }) => ({ "Largest error": `${round(sim.worst(dt))} mV`, "Sums to do": sim.euler(dt).length - 1 }),
  missions: [
    { text: "Get the largest error under 1 millivolt.", ok: ({ dt }) => sim.worst(dt) < 1, solve: { dt: 2 }, yes: "Small steps keep checking the slope, so they stay close. But look at how many sums they need.", ask: "What happens to the error when the step is halved?" },
    { text: "Now take a step so long that the voltage shoots past rest and comes back.", ok: ({ dt }) => dt > 10 && dt < 20, solve: { dt: 15 }, yes: "It leapt past its goal. The cell never did that. The method did.", ask: "The time constant is 10 milliseconds. What if one step is longer than that?" },
    { text: "Go too far. Make the swings grow instead of fade.", ok: ({ dt }) => dt > 20, solve: { dt: 23 }, yes: "Every leap overshoots by more than the last. The answer has nothing to do with the cell now.", ask: "Is the swing getting smaller or bigger each time? Which step makes it grow?" },
  ],
  after: "All three are done. When a simulation goes wild, suspect the step first.",
});

const linked = makeLab({
  controls: { leak: slider("Leak", 0.3, 0, 1, 0.1), link: slider("Link", 0, 0, 2, 0.5), t: slider("Time", 5, 0, 20) },
  view: ({ leak, link, t }) => {
    const path = Array.from({ length: Math.max(2, t * 12) }, (_, i) => sim.pair(leak, link, (i * t) / Math.max(1, Math.max(2, t * 12) - 1)));
    const [e, i] = sim.pair(leak, link, t);
    return <Chart square summary={`Go activity is ${round(e)} and stop activity is ${round(i)} above normal, after ${t} units of time.`} x={{ label: "Go cells, above normal", min: -12, max: 12, ticks: [-10, -5, 0, 5, 10] }} y={{ label: "Stop cells, above normal", min: -12, max: 12, ticks: [-10, -5, 0, 5, 10] }}
      lines={[{ points: path }]} dots={[{ at: [10, 0], tone: "faint" }, { at: [e, i], tone: "other" }]} />;
  },
  read: ({ leak, link, t }) => { const [e, i] = sim.pair(leak, link, t); return { "Go cells": round(e), "Stop cells": round(i) }; },
  missions: [
    { text: "With no link, the dot slides straight home. Add a link and enough time, so that the path spirals into the middle.", ok: ({ leak, link, t }) => leak > 0 && link > 0 && link * t > 6 && Math.exp(-leak * t) < 0.3, solve: { link: 1, t: 12 }, yes: "Go wakes stop, and stop calms go. Each lap is smaller, because of the leak.", ask: "Are both the leak and the link above 0, with time for a whole lap?" },
    { text: "Make it circle for ever, without fading.", ok: ({ leak, link, t }) => leak === 0 && link > 0 && link * t > 6.2, solve: { leak: 0 }, yes: "A closed loop: go, stop, go, stop. This is one way to get a rhythm.", ask: "What eats away the activity on every lap?" },
  ],
  after: "Both are done. The middle is where neither changes. Everything else is a trip around it.",
});

export const labsE = {
  "slope-here": slopeHere, "slope-rule": slopeRule, "step-size": stepSize, "adding-slices": slices, "two-knobs": twoKnobs,
  "own-size": ownSize, "time-constant": timeConstant, "big-steps": bigSteps, "linked-pair": linked,
};
