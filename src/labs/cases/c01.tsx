import { Chart } from "../../components/Chart";
import { makeLab, pickOne, slider } from "../make";
import * as sim from "./c01.sim";

const show = (n: number, places = 0) => String(Number(n.toFixed(places)));
const people = (all: number) => (all ? sim.withoutLoudest : sim.loudness);

const typicalNeuron = makeLab({
  controls: { mark: slider("Your marker", 200, 0, 400, 2), lines: pickOne("Lines", ["Hide mean and median", "Show mean and median"]), who: pickOne("Neurons", ["All 734", "Without the 30 loudest"]) },
  view: ({ mark, lines, who }) => {
    const v = people(who);
    return <Chart summary={`A histogram of spikes a minute. Most neurons are on the left, and a long tail runs to the right. ${show(sim.below(v, mark))} percent of the neurons are quieter than your marker at ${mark}.`}
      x={{ label: "Spikes a minute (the loudest reach 1990)", min: 0, max: 600, ticks: [0, 200, 400, 600] }} y={{ label: "Neurons", min: 0, max: 160 }}
      bars={sim.bins(v, 25, 24).map((high, i) => ({ from: i * 25, to: (i + 1) * 25, high }))}
      marks={[{ x: mark, label: "marker" }]} lines={lines ? [{ points: [[sim.mean(v), 0], [sim.mean(v), 130]], tone: "other" }, { points: [[sim.median(v), 0], [sim.median(v), 130]], tone: "main", dashed: true }] : []}
      labels={lines ? [{ at: [sim.mean(v) + 14, 134], text: "mean" }, { at: [sim.median(v) - 46, 146], text: "median" }] : []} />;
  },
  read: ({ mark, lines, who }) => ({ "Quieter than your marker": `${show(sim.below(people(who), mark))}%`, Mean: lines ? show(sim.mean(people(who))) : "hidden", Median: lines ? show(sim.median(people(who))) : "hidden" }),
  missions: [
    { text: "Put your marker where half of the neurons are quieter, give or take 2%.", ok: ({ mark, who }) => !who && Math.abs(sim.below(sim.loudness, mark) - 50) <= 2, solve: { mark: 98 }, yes: "The neuron in the middle of the queue fires about 97 times a minute. That is the median.", ask: "Is the marker too far out on the long tail?" },
    { text: "Show the two lines. Move your marker to the mean, and read how many neurons are quieter.", ok: ({ mark, lines, who }) => !who && lines === 1 && Math.abs(mark - sim.mean(sim.loudness)) <= 2, solve: { mark: 148, lines: 1 }, yes: "67% of the neurons are quieter than \"average\". The mean is not in the middle of the crowd.", ask: "Which of the two lines is the mean?" },
    { text: "Take out the 30 loudest neurons. Put the marker on the new mean.", ok: ({ mark, who }) => who === 1 && Math.abs(mark - sim.mean(sim.withoutLoudest)) <= 2, solve: { mark: 122, who: 1 }, yes: "The mean fell by 26, and the median by 7. Thirty of 734 neurons held the mean up.", ask: "Which line moved more when the loud ones left?" },
  ],
  after: "All three are done. Which number would you report for a typical neuron?",
});

const tenSpikes = makeLab({
  controls: { chance: slider("Irregularity", 0.3, 0, 1, 0.05) },
  view: ({ chance }) => {
    const waits = sim.tenWaits(chance);
    return <><Chart tall={120} summary={`Ten spikes in one second, at ${sim.timesOf(waits).map((t) => show(t)).join(", ")} milliseconds.`} x={{ label: "Time in milliseconds", min: 0, max: 1010, ticks: [0, 500, 1000] }} y={{ label: "", min: 0, max: 1, ticks: [] }} bars={sim.timesOf(waits).map((t) => ({ from: t - 3, to: t + 3, high: 1 }))} />
      <Chart tall={210} summary={`The ten waits: ${waits.map((w) => show(w)).join(", ")} milliseconds.`} x={{ label: "Wait number", min: 0, max: 10, ticks: [] }} y={{ label: "Wait in ms", min: 0, max: 400, ticks: [0, 200, 400] }} bars={waits.map((high, i) => ({ from: i + 0.1, to: i + 0.9, high, tone: "other" }))} /></>;
  },
  read: ({ chance }) => { const w = sim.tenWaits(chance); return { Spikes: 10, "Average wait": `${show(sim.mean(w))} ms`, "Longest wait": `${show(Math.max(...w))} ms`, "Spread ÷ average": show(sim.irregularity(w), 2) }; },
  missions: [
    { text: "Make this neuron tick like a clock.", ok: ({ chance }) => chance === 0, solve: { chance: 0 }, yes: "Every wait is 100 milliseconds. The spread is 0.", ask: "What do all the waits look like, if it ticks like a clock?" },
    { text: "Keep the ten spikes. Make its longest wait at least three times the average.", ok: ({ chance }) => Math.max(...sim.tenWaits(chance)) >= 300, solve: { chance: 0.8 }, yes: "Still ten spikes, and still 100 milliseconds on average. Yet it bursts, and falls silent.", ask: "What is three times 100? Which way does the longest wait grow?" },
    { text: "Many real neurons have a spread as large as their average wait. Get to 1 or more.", ok: ({ chance }) => sim.irregularity(sim.tenWaits(chance)) >= 1, solve: { chance: 1 }, yes: "The count never changed. Everything that is different is in the waits.", ask: "The last number is the spread divided by the average. Does it need more chance, or less?" },
  ],
  after: "All three are done. Would a report of \"10 spikes a second\" tell these neurons apart?",
});

const leakyBucket = makeLab({
  controls: { inflow: slider("Inflow", 5, 0, 14), leak: slider("Leak", 0, 0, 14), splash: slider("Splashing", 0, 0, 6) },
  view: ({ inflow, leak, splash }) => {
    const { levels, tips, waits } = sim.bucket(inflow, leak, splash);
    return <><Chart tall={200} summary={`The water level over two seconds. The bucket tips over ${tips.length} times.`} x={{ label: "Time in milliseconds", min: 0, max: 2000 }} y={{ label: "Level", min: -0.5, max: 1.2, ticks: [0, 1] }} marks={[{ y: 1, label: "tips over" }]} lines={[{ points: levels.flatMap((v, t) => (t % 4 ? [] : [[t, v] as const])) }]} dots={tips.map((t) => ({ at: [t, 1.1] as const, tone: "other" as const, small: true }))} />
      <Chart tall={160} summary={`A histogram of ${waits.length} waits between tips.`} x={{ label: "Wait in milliseconds", min: 0, max: 600 }} y={{ label: "How many", min: 0, max: 10, ticks: [0, 5, 10] }} bars={sim.bins(waits, 50, 12).map((high, i) => ({ from: i * 50, to: (i + 1) * 50, high: Math.min(10, high), tone: "other" }))} /></>;
  },
  read: ({ inflow, leak, splash }) => { const { tips, waits } = sim.bucket(inflow, leak, splash); return { "Tips in 2 seconds": tips.length, "Spread ÷ average wait": waits.length > 1 ? show(sim.irregularity(waits), 2) : "too few" }; },
  missions: [
    { text: "Without leak or splashing, make the bucket tip 20 times.", ok: ({ inflow, leak, splash }) => !leak && !splash && sim.bucket(inflow, leak, splash).tips.length === 20, solve: { inflow: 10 }, yes: "A steady inflow gives a steady rhythm. All waits are the same.", ask: "It tips 10 times now. What would twice the inflow do?" },
    { text: "Keep that inflow. Open the leak until the bucket never tips.", ok: ({ inflow, leak, splash }) => inflow === 10 && !splash && !sim.bucket(inflow, leak, splash).tips.length, solve: { leak: 10 }, yes: "The leak takes out as much as comes in, before the water reaches the line.", ask: "The leak grows with the level. When does it match the inflow?" },
    { text: "Keep the leak at 10 or more. Get at least 10 tips, with a spread of 0.6 or more.", ok: ({ inflow, leak, splash }) => { const b = sim.bucket(inflow, leak, splash); return leak >= 10 && b.tips.length >= 10 && sim.irregularity(b.waits) >= 0.6; }, solve: { inflow: 9, splash: 5 }, yes: "The water hovers under the line, and a lucky splash tips it over. That gives an irregular rhythm, much like a real neuron's.", ask: "With the level resting below the line, what could push it over now and then?" },
  ],
  after: "All three are done. The bucket makes the rhythm. Does that prove a cell does it this way?",
});

const nextWait = makeLab({
  controls: { a: slider("50 ms", 2, 0, 8), b: slider("100 ms", 4, 0, 8), c: slider("150 ms", 1, 0, 8), d: slider("200 ms", 1, 0, 8) },
  data: "none",
  view: ({ a, b, c, d }) => { const p = sim.shares([a, b, c, d]); return <Chart summary={`The chance of each wait: ${p.map((x, i) => `${show(100 * x)} percent for ${sim.waitLengths[i]} milliseconds`).join(", ")}.`} x={{ label: "Next wait in milliseconds", min: 25, max: 225, ticks: sim.waitLengths }} y={{ label: "Chance", min: 0, max: 1, ticks: [0, 0.5, 1] }} bars={p.map((high, i) => ({ from: 32 + i * 50, to: 68 + i * 50, high }))} />; },
  read: ({ a, b, c, d }) => { const p = sim.shares([a, b, c, d]); return { "Room for news": `${show(sim.entropy(p), 2)} bits`, "Average wait": `${show(sim.averageWait(p))} ms` }; },
  missions: [
    { text: "Make this neuron so predictable that you always know its next wait.", ok: (v) => Object.values(v).filter((n) => n > 0).length === 1, solve: { a: 0, c: 0, d: 0 }, yes: "0 bits. You learn nothing from a wait you already knew.", ask: "How many of the four waits may still happen?" },
    { text: "Now make it as hard to guess as you can: 2 bits.", ok: ({ a, b, c, d }) => sim.entropy(sim.shares([a, b, c, d])) > 1.999, solve: { a: 4, b: 4, c: 4, d: 4 }, yes: "All four are equally likely. It takes two yes-or-no questions to find the answer.", ask: "When is it hardest to guess: with a favourite, or without one?" },
    { text: "Spikes cost energy, so fix the average wait at 100 ms. Get at least 1.8 bits.", ok: ({ a, b, c, d }) => { const p = sim.shares([a, b, c, d]); return Math.abs(sim.averageWait(p) - 100) < 0.5 && sim.entropy(p) >= 1.8; }, solve: { a: 4, b: 3, c: 2, d: 1 }, yes: "Many short waits and a few long ones. That is the shape found in many real neurons.", ask: "Long waits raise the average. What must there be more of, to bring it back to 100?" },
  ],
  after: "All three are done. Does room for news mean that there is news in it?",
});

export const labsC01 = { "typical-neuron": typicalNeuron, "ten-spikes": tenSpikes, "leaky-bucket": leakyBucket, "next-wait": nextWait };
