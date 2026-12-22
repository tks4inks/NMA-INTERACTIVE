import type { ReactNode } from "react";
import { Chart } from "../components/Chart";
import { trace } from "./sims";

type Figure = { caption: string; Draw: () => ReactNode };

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
};
