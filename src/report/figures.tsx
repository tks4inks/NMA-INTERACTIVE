import type { ReactNode } from "react";
import { Chart, curve } from "../components/Chart";
import { seeded } from "../engine/random";
import { bins } from "../labs/cases/c01.sim";
import { bestLine, redraw, spikes as cell, squared } from "../labs/cases/c02.sim";
import { trace } from "./sims";

type Figure = { caption: string; Draw: () => ReactNode };

const line = bestLine(cell);
const ends = (l: { slope: number; start: number }) => [[0, l.start], [10, l.start + 10 * l.slope]] as const;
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
};
