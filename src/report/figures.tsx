import type { ReactNode } from "react";
import { Chart, curve } from "../components/Chart";
import { seeded } from "../engine/random";
import { bins, irregularity } from "../labs/cases/c01.sim";
import { bestLine, redraw, spikes as cell, squared } from "../labs/cases/c02.sim";
import { decide } from "../labs/cases/c04.sim";
import { recorded, run } from "../labs/cases/c05.sim";
import { crowd } from "../labs/cases/c06.sim";
import { recording, smooth } from "../labs/cases/c07.sim";
import { population } from "../labs/cases/c09.sim";
import { after, record } from "../labs/cases/c13.sim";
import { twoSides } from "../labs/cases/c14.sim";
import { compare, grid, mouse, shuffled, systems } from "../labs/cases/c11.sim";
import { accuracy, commoner, fitVote, hidden, training } from "../labs/cases/recording";
import { decoders, luck, score, train } from "../labs/finale/sim";
import { trace } from "./sims";

/** The scores of a decoder with 20 neurons, and of new ones trained without its largest voters. */
function dropLargest() {
  const votes = fitVote(training, 20).w;
  const order = votes.map((_, i) => i).sort((a, b) => Math.abs(votes[b]!) - Math.abs(votes[a]!));
  return [0, 2, 4, 6, 8].map((drop) => {
    const keep = order.slice(drop);
    const only = (d: typeof training) => ({ ...d, x: d.x.map((x) => keep.map((i) => x[i]!)) });
    return 100 * accuracy(fitVote(only(training), keep.length), only(hidden));
  });
}
let without: number[] | undefined;

/** Hidden scores of each decoder from the finale, with 20 neurons and with 200. */
const finals = () => [20, 200].map((n) => decoders.map((_, kind) => score(train(kind, training, n), hidden)));
let final: number[][] | undefined;

type Figure = { caption: string; Draw: () => ReactNode };

const line = bestLine(cell);
const ends = (l: { slope: number; start: number }) => [[0, l.start], [10, l.start + 10 * l.slope]] as const;
const choices = Array.from({ length: 40 }, (_, i) => decide(1, 1, 300 + i, 2000));
const gaps = (spikes: number[]) => spikes.slice(1).map((s, i) => s - spikes[i]!);
const shareOf = (waits: number[]) => bins(waits, 15, 20).map((n) => (100 * n) / waits.length);
const model = run(13, 6);
const smoothed = smooth(recording, 60);
const raised = (values: readonly number[], up: number) => values.map((v, i) => [i * 2, v + up] as const);
const scoresOf = () => [commoner, ...[fitVote(training, 20), fitVote(training, 200), fitVote(training, 200, { plain: 0.05 })].map((v) => accuracy(v, hidden))].map((s) => 100 * s);
let scores: number[] | undefined;
let models: ReturnType<typeof record>[] | undefined;
/** The share of a bell curve that lies below z. */
const share = (z: number) => 1 / (1 + Math.exp(-1.7 * z));
const qualifying = trace(18, 30, 1);
/** The picture on each page of the Case Report. All of them come from simulated data. */
export const figures: Record<string, Figure> = {
  qualifying: {
    caption: `Simulated data. A model neuron with a push of 18 and a noise of 30, over half a second. It fires ${qualifying.spikes.filter((t) => t < 500).length} times.`,
    Draw: () => (
      <Chart summary="The voltage climbs unevenly from −70 to −50 millivolts, fires, drops back and starts again." x={{ label: "Time in milliseconds", min: 0, max: 500 }} y={{ label: "Voltage in millivolts", min: -80, max: -40, ticks: [-70, -50] }}
        marks={[{ y: -50, label: "threshold" }]} lines={[{ points: qualifying.volts.slice(0, 500).map((v, t) => [t, v] as const) }]} dots={qualifying.spikes.filter((t) => t < 500).map((t) => ({ at: [t, -46], tone: "other", small: true }))} />
    ),
  },
  c01: {
    caption: "Simulated data. How long one neuron waited between spikes, 400 times. The line is a model: a curve that falls by the same share at every step.",
    Draw: () => {
      const rng = seeded(12);
      const waits = Array.from({ length: 400 }, () => 5 - 70 * Math.log(1 - rng()));
      return <Chart summary="A histogram with many short waits and a few long ones. A smoothly falling curve follows the tops of the bars." x={{ label: "Wait in milliseconds", min: 0, max: 400 }} y={{ label: "How often", min: 0, max: 120 }}
        bars={bins(waits, 20, 20).map((high, i) => ({ from: i * 20, to: (i + 1) * 20, high, tone: "faint" }))} lines={[{ points: curve((x) => (400 * 20 * Math.exp(-(x - 5) / 70)) / 70, 5, 400) }]} />;
    },
  },
  c02: {
    caption: `Simulated data. Nine measurements of one cell, with the best line and 30 lines from redrawn data. The average squared miss of the best line is ${squared(cell, line.slope, line.start).toFixed(1)}.`,
    Draw: () => (
      <Chart summary="Spikes rise with brightness. A bundle of thin lines around the best line spreads out at both ends." x={{ label: "Brightness", min: 0, max: 10 }} y={{ label: "Spikes", min: 0, max: 26, ticks: [0, 13, 26] }}
        lines={[...Array.from({ length: 30 }, (_, i) => ({ points: ends(bestLine(redraw(cell, 40 + i))), tone: "faint" as const })), { points: ends(line) }]} dots={cell.map((at) => ({ at, tone: "other" as const }))} />
    ),
  },
  c03: {
    caption: "A claim that can fail. If brighter pictures on the right really pull the mouse to the right, its choices follow the solid line. If the claim is mistaken, they stay near the dashed one.",
    Draw: () => (
      <Chart summary="Two predictions. The solid curve rises from a low to a high share of right turns. The dashed line stays at one half." x={{ label: "How much stronger the right picture is", min: -3, max: 3, ticks: [-3, 0, 3] }} y={{ label: "Share of right turns", min: 0, max: 1, ticks: [0, 0.5, 1] }}
        lines={[{ points: curve((x) => 1 / (1 + Math.exp(-1.6 * x)), -3, 3) }, { points: [[-3, 0.5], [3, 0.5]], tone: "other", dashed: true }]} />
    ),
  },
  c04: {
    caption: `Simulated data. Forty decisions with the same drift. ${choices.filter((c) => c.at(-1)![1] >= 1).length} end at the upper line, and ${choices.filter((c) => c.at(-1)![1] <= -1).length} at the lower one.`,
    Draw: () => (
      <Chart summary="Many jagged lines start at zero, wander, and stop at an upper line, or now and then at a lower one." x={{ label: "Time in milliseconds", min: 0, max: 2000, ticks: [0, 1000, 2000] }} y={{ label: "Evidence", min: -1.2, max: 1.2, ticks: [-1, 0, 1] }}
        marks={[{ y: 1, label: "right" }, { y: -1, label: "left" }]} lines={choices.slice(0, 14).map((points, i) => ({ points, tone: i === 3 ? "main" : "faint" }))} />
    ),
  },
  c05: {
    caption: `Simulated data. Above the line: waits of a recorded neuron, which fires ${(recorded.length / 60).toFixed(0)} times a second with an irregularity of ${irregularity(gaps(recorded)).toFixed(1)}. Below it: the tuned model, with ${model.rate.toFixed(0)} spikes a second and an irregularity of ${model.irregular.toFixed(1)}.`,
    Draw: () => (
      <Chart summary="Two histograms of waits, one above the line and one below it. The recorded neuron has more very short and more very long waits than the model." x={{ label: "Wait in milliseconds", min: 0, max: 300, ticks: [0, 100, 200, 300] }} y={{ label: "Model, recorded (%)", min: -30, max: 30, ticks: [-30, 0, 30] }}
        bars={[...shareOf(gaps(recorded)).map((high, i) => ({ from: i * 15, to: (i + 1) * 15, high, tone: "other" as const })), ...shareOf(gaps(model.spikes)).map((low, i) => ({ from: i * 15, to: (i + 1) * 15, high: 0, low: -low }))]} />
    ),
  },
  c06: {
    caption: "Simulated data. One crowd that excites itself, from eleven starts. It always ends at one of two levels.",
    Draw: () => (
      <Chart summary="Eleven lines that start at different heights. Those that start above 0.45 end near 0.9, and the others near 0.04." x={{ label: "Time", min: 0, max: 12, ticks: [0, 6, 12] }} y={{ label: "Activity", min: 0, max: 1, ticks: [0, 0.5, 1] }}
        marks={[{ y: 0.447, label: "tipping point" }]} lines={Array.from({ length: 11 }, (_, i) => ({ points: crowd(5, 0.5, i / 10), tone: i / 10 > 0.447 ? "main" : "other" }))} />
    ),
  },
  c07: {
    caption: "Simulated data. One recording, three times. Top: as the electrode heard it. Middle: after a smoothing window of 60 milliseconds. Bottom: what the smoothing took away.",
    Draw: () => (
      <Chart tall={330} summary="Three lines above each other. The top one is a noisy wave with three tall spikes. The middle one is a smooth wave. The bottom one is flat hiss with the three spikes." x={{ label: "Time in milliseconds", min: 0, max: 1000, ticks: [0, 500, 1000] }} y={{ label: "Voltage, moved apart", min: -40, max: 260, ticks: [] }}
        lines={[{ points: raised(recording, 180), tone: "faint" }, { points: raised(smoothed, 90) }, { points: raised(recording.map((v, i) => v - smoothed[i]!), 0), tone: "other" }]}
        labels={[{ at: [860, 236], text: "heard" }, { at: [860, 122], text: "slow" }, { at: [860, 58], text: "fast" }]} />
    ),
  },
  c08: {
    caption: "Simulated data. Scores on 400 hidden trials. From left to right: always guessing the commoner side, 20 neurons, 200 neurons, and 200 neurons with a price on each vote. The thin lines show how far luck could move each score.",
    Draw: () => {
      const all = (scores ??= scoresOf());
      const luck = (s: number) => 1.96 * Math.sqrt((s * (100 - s)) / 400);
      return <Chart summary={`Four bars: ${all.map((s) => `${s.toFixed(0)}%`).join(", ")}.`} x={{ label: "Decoder", min: 0, max: 4, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 0, max: 100 }}
        bars={all.map((high, i) => ({ from: i + 0.2, to: i + 0.8, high, tone: i ? "main" : "faint" }))} lines={all.map((s, i) => ({ points: [[i + 0.5, s - luck(s)], [i + 0.5, s + luck(s)]], tone: "other" }))}
        labels={all.map((_, i) => ({ at: [i + 0.5, 8], text: ["always", "20", "200", "priced"][i]! }))} />;
    },
  },
  c09: {
    caption: `Simulated data. Thirty neurons as one moving point, for one second. The two directions keep ${population.kept.toFixed(0)}% of the variation. The large dot is the start.`,
    Draw: () => (
      <Chart square summary="Two paths leave the same place, travel side by side for a while, and then part: one for left trials, one for right trials." x={{ label: "First component", min: -18, max: 18, ticks: [-18, 0, 18] }} y={{ label: "Second component", min: -17, max: 10, ticks: [-10, 0, 10] }}
        lines={[{ points: population.left }, { points: population.right, tone: "other" }]} dots={[{ at: population.left[0]! }]}
        labels={[{ at: population.left[25]!, text: "left" }, { at: population.right[25]!, text: "right" }]} />
    ),
  },
  c10: {
    caption: "A network with two inputs, two helpers and one output. Each line carries a weight. The helpers and the output add up what comes in, and squash the total.",
    Draw: () => {
      const inputs = [70, 190].map((y) => [70, y] as const);
      const helpers = [70, 190].map((y) => [220, y] as const);
      const wires = [...inputs.flatMap((a) => helpers.map((b) => [a, b] as const)), ...helpers.map((a) => [a, [370, 130] as const] as const)];
      return (
        <figure className="plot chart">
          <svg viewBox="0 0 440 270" role="img" aria-label="Two inputs on the left are each joined to two helpers in the middle. Both helpers are joined to one output on the right.">
            {wires.map(([a, b]) => <path key={`${a} ${b}`} className="line other" d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} fill="none" />)}
            {[...inputs, ...helpers, [370, 130] as const].map(([x, y], i) => <circle key={`${x} ${y}`} className={i < 2 ? "fill other" : "fill main"} cx={x} cy={y} r="24" />)}
            {[[70, "inputs"], [220, "helpers"], [370, "output"]].map(([x, word]) => <text key={word} x={x} y="250" textAnchor="middle">{word}</text>)}
          </svg>
        </figure>
      );
    },
  },
  c11: {
    caption: "Simulated data. How well the grid of each part of the machine matches the grid of the mouse. The pale bars show the match after its pictures were shuffled.",
    Draw: () => {
      const real = grid(mouse);
      const bars = systems.flatMap(({ rows }, i) => [{ from: i + 0.15, to: i + 0.5, high: compare(real, grid(rows)), tone: "main" as const }, { from: i + 0.5, to: i + 0.85, high: compare(real, grid(shuffled(rows))), tone: "faint" as const }]);
      return <Chart summary={systems.map((s, i) => `${s.name}: ${bars[2 * i]!.high.toFixed(2)}, shuffled ${bars[2 * i + 1]!.high.toFixed(2)}`).join(". ")} x={{ label: "Part of the machine", min: 0, max: 3, ticks: [] }} y={{ label: "Match with the mouse", min: -0.5, max: 1, ticks: [-0.5, 0, 0.5, 1] }} bars={bars} labels={["picture", "first", "last"].map((text, i) => ({ at: [i + 0.5, -0.42], text }))} />;
    },
  },
  c12: {
    caption: "A calculation, and no data. How often an ideal mouse turns right, if the right side has paid off on 80% of trials. Solid line: clear pictures. Dashed line: faint ones.",
    Draw: () => {
      /** The mouse turns right if its noisy view and its expectation together speak for right. */
      const turns = (d: number, noise: number) => share((d + (Math.log(4) / 2) * noise ** 2) / noise);
      return <Chart summary="With clear pictures, the share of right turns climbs steeply around zero. With faint ones, it is above 90% at zero, and falls only for much stronger left pictures." x={{ label: "How much stronger the right picture is", min: -4, max: 4, ticks: [-4, 0, 4] }} y={{ label: "Share of right turns", min: 0, max: 1, ticks: [0, 0.5, 1] }} marks={[{ x: 0 }]}
        lines={[{ points: curve((d) => turns(d, 0.5), -4, 4) }, { points: curve((d) => turns(d, 2), -4, 4), tone: "other", dashed: true }]} />;
    },
  },
  c13: {
    caption: "Simulated data. Good decisions against looks. The line is the best possible with a fixed number of looks. The dots are a model that stops once it has enough evidence. Where was your own point?",
    Draw: () => (
      <Chart summary="A curve rises from 69% at one look to 98% at sixteen. The dots of the model lie on it or a little above." x={{ label: "Looks", min: 0, max: 16, ticks: [0, 4, 8, 12, 16] }} y={{ label: "Good decisions (%)", min: 40, max: 105, ticks: [50, 75, 100] }} marks={[{ y: 50, label: "guessing" }]}
        lines={[{ points: Array.from({ length: 16 }, (_, i) => [i + 1, 100 * after(i + 1)] as const) }]} dots={(models ??= [1, 2, 3, 4].map((limit) => record(0.5, limit, 600))).map((r) => ({ at: [r.looks, 100 * r.right], tone: "other" as const }))} />
    ),
  },
  c14: {
    caption: "Simulated data. How often 400 learning agents choose the better side, trial by trial. After trial 50, the sides swap. Solid line: a learning rate of 0.3. Dashed line: 0.05.",
    Draw: () => (
      <Chart summary="Both groups climb above 80%, fall below 40% at the swap, and climb again. The faster learners are back at 80% within 30 trials. The slower ones are still near 25% at the end." x={{ label: "Trial", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }} y={{ label: "Chose the better side (%)", min: 0, max: 100, ticks: [0, 50, 100] }} marks={[{ x: 50, label: "swap" }]}
        lines={[0.3, 0.05].map((rate, i) => ({ points: twoSides(rate, 0.1, 100).good.map((v, t) => [t + 1, 100 * v] as const), tone: i ? "other" as const : "main" as const, dashed: i === 1 }))} />
    ),
  },
  c15: {
    caption: "Simulated data. Your decoder from Case 8 with 20 neurons, on 400 hidden trials. Then again, trained without the 2, 4, 6 and 8 neurons that had the largest votes. Dashed line: always guessing right.",
    Draw: () => {
      const all = (without ??= dropLargest());
      return <Chart summary={`Five bars. With all 20 neurons, the decoder is right on ${all[0]!.toFixed(0)}% of hidden trials. Without the largest voters, it gets ${all.slice(1).map((s) => `${s.toFixed(0)}%`).join(", ")}.`} x={{ label: "Neurons taken away, largest votes first", min: 0, max: 5, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 0, max: 100 }} marks={[{ y: 100 * commoner }]}
        bars={all.map((high, i) => ({ from: i + 0.2, to: i + 0.8, high }))} labels={all.map((_, i) => ({ at: [i + 0.5, 8], text: i ? `−${2 * i}` : "none" }))} />;
    },
  },
  finale: {
    caption: "Simulated data. Three decoders on 400 hidden trials: a straight vote, components with a vote, and a small network. Round dots: 20 neurons. Small dots: 200 neurons. The lines show how far luck could move each score.",
    Draw: () => {
      const all = (final ??= finals());
      return <Chart summary={`With 20 neurons, the straight vote, the components and the network get ${all[0]!.map((s) => `${Math.round(100 * s)}%`).join(", ")}. With 200, they get ${all[1]!.map((s) => `${Math.round(100 * s)}%`).join(", ")}. Always guessing right gets 57%.`} x={{ label: "Decoder", min: 0, max: 3, ticks: [] }} y={{ label: "Right on hidden trials (%)", min: 30, max: 100, ticks: [40, 60, 80, 100] }} marks={[{ y: 100 * commoner, label: "always \"right\"" }]}
        dots={all.flatMap((row, g) => row.map((s, i) => ({ at: [i + 0.35 + 0.3 * g, 100 * s] as const, small: g === 1, tone: g ? "other" as const : "main" as const })))}
        lines={all.flatMap((row, g) => row.map((s, i) => { const l = luck(s, 400); return { points: [[i + 0.35 + 0.3 * g, 100 * (s - l)], [i + 0.35 + 0.3 * g, 100 * (s + l)]] as const, tone: g ? "other" as const : "main" as const }; }))}
        labels={["vote", "components", "network"].map((text, i) => ({ at: [i + 0.5, 36] as const, text }))} />;
    },
  },
};
