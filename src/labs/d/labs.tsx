import { Chart, columns, curve } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./sim";

const round = (n: number, places = 1) => n.toFixed(places);
const near = (a: number, b: number, by: number) => Math.abs(a - b) <= by;

const oddOne = makeLab({
  controls: { last: slider("Last wait", 20, 3, 60, 1, (v) => `${v} milliseconds`) },
  view: ({ last }) => {
    const waits = sim.waitsWith(last);
    return <Chart tall={170} summary={`Waits of ${waits.join(", ")} milliseconds. Mean ${round(sim.mean(waits))}, median ${sim.median(waits)}.`}
      x={{ label: "Wait (milliseconds)", min: 0, max: 60, ticks: [0, 10, 20, 30, 40, 50, 60] }} y={{ label: "", min: 0, max: 2, ticks: [] }}
      dots={waits.map((w, i) => ({ at: [w, 0.6], tone: i === 4 ? "other" : "main" }))}
      marks={[{ x: sim.mean(waits), label: "mean" }]} />;
  },
  read: ({ last }) => { const w = sim.waitsWith(last); return { Mean: round(sim.mean(w)), Median: round(sim.median(w)), "Standard deviation": round(sim.deviation(w)) }; },
  missions: [
    { text: "Drag the mean up to 12, twice the median.", ok: ({ last }) => last === 38, solve: { last: 38 }, yes: "One long wait pulled the mean to 12. The median stayed at 6.", ask: "Which way must the last wait go to pull the mean to 12?" },
    { text: "Make the mean and the median equal.", ok: ({ last }) => near(sim.mean(sim.waitsWith(last)), sim.median(sim.waitsWith(last)), 0.001), solve: { last: 8 }, yes: "Yes. When values are balanced around the middle, the two agree.", ask: "What if the last wait sat at the same distance from its neighbour as the others do?" },
    { text: "Bring the standard deviation down to 1.1 or less.", ok: ({ last }) => sim.deviation(sim.waitsWith(last)) <= 1.1, solve: { last: 6 }, yes: "Yes. The closer the values sit to their mean, the smaller the spread.", ask: "Where would the last wait sit if the dots were packed together?" },
  ],
  after: "All three are done. Send the last wait far away and watch which numbers follow it.",
});

const manyDraws = makeLab({
  controls: { draws: slider("Draws", 200, 20, 5000, 20), seed: slider("Seed", 1, 1, 20) },
  view: ({ draws, seed }) => {
    const boxes = sim.evenDraws(draws, seed);
    const top = Math.max(...boxes);
    return <Chart summary={`${draws} draws in ten boxes: ${boxes.join(", ")}.`} x={{ label: "Box", min: 0.5, max: 10.5, ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }}
      y={{ label: "How many draws", min: 0, max: top, ticks: [0, top] }} bars={columns(boxes, "main", 1)} marks={[{ y: draws / 10, label: "a perfectly even share" }]} />;
  },
  read: ({ draws, seed }) => { const b = sim.evenDraws(draws, seed); return { Fullest: Math.max(...b), Emptiest: Math.min(...b) }; },
  missions: [
    { text: "Take only 20 draws. Find a seed that leaves at least two boxes empty.", ok: ({ draws, seed }) => draws === 20 && sim.evenDraws(20, seed).filter((c) => !c).length >= 2, solve: { draws: 20, seed: 4 }, yes: "Every box had the same chance, and some still got nothing.", ask: "Are there 20 draws? Then which seeds leave gaps?" },
    { text: "Now make the bars nearly level. The emptiest box must hold at least 85% of the fullest.", ok: ({ draws, seed }) => { const b = sim.evenDraws(draws, seed); return Math.min(...b) / Math.max(...b) >= 0.85; }, solve: { draws: 5000 }, yes: "Yes. Each draw is still a surprise, but the crowd has a steady shape.", ask: "Does another seed level the bars, or do you need something else?" },
  ],
  after: "Both are done. Try each seed with few draws, and then with many.",
});

const walk = makeLab({
  controls: { steps: slider("Steps", 4, 0, 100) },
  view: ({ steps }) => (
    <Chart summary={`Six of ${sim.WALKERS} walkers after ${steps} steps. The typical distance from the start is ${round(sim.typicalDistance(steps))}.`}
      x={{ label: "Step", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }} y={{ label: "Place", min: -25, max: 25, ticks: [-20, -10, 0, 10, 20] }}
      areas={[{ points: curve((s) => sim.typicalDistance(Math.round(s)), 0, Math.max(1, steps), 50) }, { points: curve((s) => -sim.typicalDistance(Math.round(s)), 0, Math.max(1, steps), 50) }]}
      lines={sim.somePaths(steps).map((p) => ({ points: p.map((at, i) => [i, at] as const), tone: "other" }))} />
  ),
  read: ({ steps }) => ({ "Average place": round(sim.averagePlace(steps)).replace("-0.0", "0.0"), "Typical distance": round(sim.typicalDistance(steps)) }),
  missions: [
    { text: "How many steps until the typical distance is about 4?", ok: ({ steps }) => near(sim.typicalDistance(steps), 4, 0.2), solve: { steps: 16 }, yes: "About 16 steps for a distance of 4.", ask: "What does the typical distance read now, and does it need to grow or shrink?" },
    { text: "Now get the crowd twice as far out, to a typical distance of about 8.", ok: ({ steps }) => near(sim.typicalDistance(steps), 8, 0.2), solve: { steps: 64 }, yes: "It took about 64 steps. Twice as far needed four times as many.", ask: "Did twice the steps give twice the distance? Keep going." },
  ],
  after: "Both are done. The shaded band shows how far a typical walker has drifted.",
});

const names = ["Out of a fixed number", "No fixed limit"];
const counting = makeLab({
  controls: {
    model: pickOne("Kind of count", names),
    chance: slider("Chance each time", 50, 5, 95, 5, (v) => `${v}%`),
    average: slider("Average count", 5, 0.5, 9, 0.5),
  },
  view: ({ model, chance, average }, solved) => {
    const data = solved === 0 ? sim.turnData : sim.spikeData;
    const guess = data.map((_, k) => (model === 0 ? sim.binomial(k, sim.TURNS, chance / 100) : sim.poisson(k, average)));
    return <Chart summary={`Bars: ${solved === 0 ? "left turns out of ten, over 1000 sessions" : "spikes in a second, over 1000 seconds"}. The tallest bar is at ${data.indexOf(Math.max(...data))}. The model's highest point is at ${guess.indexOf(Math.max(...guess))}.`}
      x={{ label: solved === 0 ? "Left turns out of 10" : "Spikes in one second", min: -0.5, max: 14.5, ticks: [0, 2, 4, 6, 8, 10, 12, 14] }} y={{ label: "Share", min: 0, max: 0.4, ticks: [0, 0.1, 0.2, 0.3, 0.4] }}
      bars={columns(data, "faint")} lines={[{ points: guess.map((g, k) => [k, g] as const), tone: "main" }]} dots={guess.map((g, k) => ({ at: [k, g] as const, small: true }))} />;
  },
  missions: [
    { text: "In each of 1000 sessions, a mouse turned left or right ten times. The grey bars count the left turns. Make your line fit.", ok: ({ model, chance }) => model === 0 && chance === 70, solve: { chance: 70 }, yes: "Yes. Ten turns, each with a 70% chance of left. It can never pass 10.", ask: "Is there a largest possible count here? And is left favoured, or right?" },
    { text: "New data: spikes in one second from one neuron. Nothing fixes a top number. Fit it.", ok: ({ model, average }) => model === 1 && average === 3, solve: { model: 1, average: 3 }, yes: "Yes. One number, the average, sets the whole shape.", ask: "Could the count go past 10? Then which kind of count is it, and what is its average?" },
  ],
  button: "Check the fit",
  after: "Both kinds of count are matched. Try other averages and watch the shape lean.",
});

const bell = makeLab({
  controls: { centre: slider("Centre", 0, -3, 3, 0.5), sd: slider("Standard deviation", 1, 0.25, 2.5, 0.25), reach: slider("Window", 1, 0, 5, 0.25, (v) => (v ? `${v} each side` : "no width")) },
  data: "none",
  view: ({ centre, sd, reach }) => (
    <Chart summary={`A bell curve centred on ${centre} with a standard deviation of ${sd}. Its peak is ${round(sim.density(0, 0, sd), 2)} high. The window reaches ${reach} each side of the centre.`}
      x={{ label: "Value", min: -6, max: 6, ticks: [-6, -4, -2, 0, 2, 4, 6] }} y={{ label: "Density", min: 0, max: 1.75, ticks: [0, 0.5, 1, 1.5] }}
      areas={reach ? [{ points: curve((x) => sim.density(x, centre, sd), Math.max(-6, centre - reach), Math.min(6, centre + reach)) }] : []}
      lines={[{ points: curve((x) => sim.density(x, centre, sd), -6, 6, 240) }]} />
  ),
  read: ({ centre, sd, reach }) => ({ "Chance of landing in the window": `${round(100 * sim.chanceBetween(centre - reach, centre + reach, centre, sd), 0)}%`, "Height of the peak": round(sim.density(0, 0, sd), 2) }),
  missions: [
    { text: "Keep the standard deviation at 1. Widen the window until it catches 95% of values.", ok: ({ sd, reach }) => sd === 1 && reach === 2, solve: { reach: 2 }, yes: "Yes. About 95% of values lie within two standard deviations of the centre.", ask: "Is the standard deviation still 1? Does the window catch too few, or too many?" },
    { text: "Make the curve's peak rise above 1.", ok: ({ sd }) => sd < 0.4, solve: { sd: 0.25 }, yes: "The height went past 1, and that is allowed. Height is not a chance. The shaded area is.", ask: "What happens to the peak when the values are squeezed together?" },
    { text: "What is the chance of hitting one exact value? Shrink the window to no width at all.", ok: ({ reach }) => reach === 0, solve: { reach: 0 }, yes: "The chance is 0. With no width, there is no area.", ask: "Is there still some width left in the window?" },
  ],
  after: "All three are done. Double the standard deviation, and see how far the window must reach for 95%.",
});

const table = makeLab({
  controls: { among: pickOne("Look among", ["All 100", "Vertical fans", "Horizontal fans"]), count: pickOne("Count those that like", ["Vertical", "Horizontal", "Both"]) },
  view: ({ among, count }) => {
    const cell = (kind: keyof typeof sim.neurons) => (
      <td className={sim.isAmong(among, kind) && sim.isCounted(count, kind) ? "lit" : undefined} style={{ opacity: sim.isAmong(among, kind) ? 1 : 0.55 }}>{sim.neurons[kind]}</td>
    );
    return (
      <table className="grid-table">
        <caption className="sr-only">100 neurons, sorted by the stripes they answer to</caption>
        <thead><tr><td /><th scope="col">Likes horizontal</th><th scope="col">Doesn't</th></tr></thead>
        <tbody>
          <tr><th scope="row">Likes vertical</th>{cell("both")}{cell("onlyVertical")}</tr>
          <tr><th scope="row">Doesn't</th>{cell("onlyHorizontal")}{cell("neither")}</tr>
        </tbody>
      </table>
    );
  },
  read: ({ among, count }) => ({ Share: `${sim.hits(among, count)} of ${sim.groupSize(among)}`, Percentage: `${round((100 * sim.hits(among, count)) / sim.groupSize(among))}%` }),
  missions: [
    { text: "What share of all 100 neurons like horizontal stripes?", ok: ({ among, count }) => among === 0 && count === 1, solve: { among: 0, count: 1 }, yes: "40 of 100. You added a whole column and ignored the other question.", ask: "Which neurons are you looking among, and which boxes hold the horizontal fans?" },
    { text: "Among the neurons that like vertical stripes, what share also like horizontal?", ok: ({ among, count }) => among === 1 && count !== 0, solve: { among: 1 }, yes: "3 of 30, which is 10%. You shrank the crowd first, then counted.", ask: "The word \"among\" picks the crowd. Which neurons are in it?" },
    { text: "Turn it round. Among those that like horizontal, what share also like vertical?", ok: ({ among, count }) => among === 2 && count !== 1, solve: { among: 2, count: 0 }, yes: "3 of 40, which is 7.5%. The same 3 neurons, but a different crowd.", ask: "Who is in the crowd now?" },
  ],
  after: "All three are done. Try the question \"what share like both?\" with each crowd.",
});

const nextState = makeLab({
  controls: { rest: slider("Stay resting", 50, 5, 95, 5, (v) => `${v}%`), run: slider("Stay running", 80, 5, 95, 5, (v) => `${v}%`), steps: slider("Steps", 5, 1, 30) },
  view: ({ rest, run, steps }) => {
    const [a, b] = [sim.resting(rest, run, true, steps), sim.resting(rest, run, false, steps)];
    return <Chart summary={`After ${steps} steps, the chance of resting is ${round(a.at(-1)!)}% if it began resting, and ${round(b.at(-1)!)}% if it began running.`}
      x={{ label: "Step", min: 0, max: 30, ticks: [0, 10, 20, 30] }} y={{ label: "Chance of resting (%)", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }}
      lines={[{ points: a.map((p, i) => [i, p] as const) }, { points: b.map((p, i) => [i, p] as const), tone: "other" }]}
      dots={[...a.map((p, i) => ({ at: [i, p] as const, small: true })), ...b.map((p, i) => ({ at: [i, p] as const, small: true, tone: "other" as const }))]} />;
  },
  read: ({ rest, run, steps }) => ({ "Began resting": `${round(sim.resting(rest, run, true, steps).at(-1)!)}%`, "Began running": `${round(sim.resting(rest, run, false, steps).at(-1)!)}%` }),
  missions: [
    { text: "Set both sliders. A resting mouse should still be resting one step later 90% of the time. A running mouse should be resting one step later 20% of the time.", ok: ({ rest, run }) => rest === 90 && run === 80, solve: { rest: 90 }, yes: "Yes. Two numbers, and the whole future follows.", ask: "If it stays running 80% of the time, what does it do in the other 20%?" },
    { text: "Leave both. Add steps until the two starts differ by less than 1 percentage point.", ok: ({ rest, run, steps }) => rest === 90 && run === 80 && Math.abs(sim.resting(rest, run, true, steps).at(-1)! - sim.resting(rest, run, false, steps).at(-1)!) < 1, solve: { steps: 14 }, yes: "The start is forgotten. Both settle at resting two thirds of the time.", ask: "Are the two lines still apart at the last step?" },
    { text: "Make the mouse settle at resting half of the time.", ok: ({ rest, run, steps }) => near(sim.resting(rest, run, true, steps).at(-1)!, 50, 0.6) && near(sim.resting(rest, run, false, steps).at(-1)!, 50, 0.6), solve: { rest: 80, run: 80, steps: 30 }, yes: "Yes. If it leaves both states equally often, it shares its time equally.", ask: "How does the chance of leaving rest compare with the chance of leaving running?" },
  ],
  after: "All three are done. Try making the mouse almost never change its mind.",
});

const fit = makeLab({
  controls: { centre: slider("Centre", 2, 0, 15, 0.5), sd: slider("Standard deviation", 2, 0.5, 6, 0.25) },
  view: ({ centre, sd }) => (
    <Chart summary={`Eight pointing directions, and a bell curve centred on ${centre} with a standard deviation of ${sd}. The score is ${round(sim.logLikelihood(centre, sd))}.`}
      x={{ label: "Direction pointed (degrees)", min: -2, max: 17, ticks: [0, 5, 10, 15] }} y={{ label: "Density", min: 0, max: 0.4, ticks: [0, 0.2, 0.4] }}
      lines={[{ points: curve((x) => Math.min(0.42, sim.density(x, centre, sd)), -2, 17) }]} dots={sim.pointed.map((p) => ({ at: [p, Math.min(0.4, sim.density(p, centre, sd))] as const, tone: "other" }))}
      bars={sim.pointed.map((p) => ({ from: p - 0.12, to: p + 0.12, high: Math.min(0.4, sim.density(p, centre, sd)), tone: "other" }))} />
  ),
  read: ({ centre, sd }) => ({ Score: round(sim.logLikelihood(centre, sd), 2) }),
  missions: [
    { text: "Leave the standard deviation at 2. Slide the centre until the score is as high as it goes.", ok: ({ centre, sd }) => sd === 2 && centre === 7.5, solve: { centre: 7.5 }, yes: "7.5, which is the average of the eight directions.", ask: "The scores are negative, so higher means closer to 0. Does a small move left or right improve it?" },
    { text: "Now adjust the standard deviation too. Find the best pair.", ok: ({ centre, sd }) => centre === 7.5 && sd === 2.75, solve: { sd: 2.75 }, yes: "The best pair explains these eight directions better than any other bell curve on the sliders.", ask: "Try a little wider, then a little narrower. Which way does the score climb?" },
  ],
  button: "Check the score",
  after: "Both are done. Move away from the best pair and watch the score fall, slowly and then fast.",
});

const belief = makeLab({
  controls: { common: slider("Moments with a spike", 5, 1, 50, 1, (v) => `${v} in 100`), caught: slider("Spikes caught", 90, 10, 100, 5, (v) => `${v}%`), fake: slider("False alarms", 10, 0, 50, 1, (v) => `${v}%`) },
  view: ({ common, caught, fake }) => {
    const a = sim.alarms(common, caught, fake);
    const top = Math.max(100, a.real, a.fake);
    return <Chart tall={220} summary={`In 1000 moments, there are ${a.spikes} spikes. The alarm goes off for ${round(a.real, 0)} of them, and ${round(a.fake, 0)} times for nothing.`}
      x={{ label: "What set the alarm off", min: 0, max: 4, ticks: [] }} y={{ label: "Alarms in 1000 moments", min: 0, max: top, ticks: [0, top / 2, top] }}
      bars={[{ from: 0.5, to: 1.5, high: a.real }, { from: 2.5, to: 3.5, high: a.fake, tone: "other" }]}
      labels={[{ at: [1, Math.min(top * 0.92, a.real + top * 0.04)], text: `a real spike: ${round(a.real, 0)}` }, { at: [3, Math.min(top * 0.92, a.fake + top * 0.04)], text: `nothing: ${round(a.fake, 0)}` }]} />;
  },
  read: ({ common, caught, fake }) => ({ "When it goes off, a spike is really there": `${round(sim.alarms(common, caught, fake).believe, 0)}%` }),
  missions: [
    { text: "Improve the alarm so that you can believe it more often than not. Only touch the false alarms.", ok: ({ common, caught, fake }) => common === 5 && caught === 90 && sim.alarms(common, caught, fake).believe > 50, solve: { fake: 4 }, yes: "Now most alarms are real. There are so many quiet moments that even a small false alarm rate matters.", ask: "Which bar must shrink before real alarms are the majority?" },
    { text: "Put the false alarms back to 10%. Now pass 50% again, by watching a busier neuron.", ok: ({ common, caught, fake }) => fake === 10 && caught === 90 && sim.alarms(common, caught, fake).believe > 50, solve: { fake: 10, common: 11 }, yes: "The same alarm, and now you believe it. How common spikes were beforehand changed the answer.", ask: "Is the alarm itself back to how it was? Then what else can change?" },
  ],
  after: "Both are done. Try a neuron that hardly ever fires, and see whether any alarm can be trusted.",
});

export const labsD = {
  "odd-one-out": oddOne, "many-draws": manyDraws, "random-walk": walk, "kinds-of-count": counting, "bell-curve": bell,
  "two-questions": table, "next-state": nextState, "best-story": fit, "spike-alarm": belief,
};
