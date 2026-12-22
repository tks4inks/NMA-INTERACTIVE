import { useContext, useState, type ReactNode } from "react";
import { LitSlider, Slider } from "../components/Slider";
import { MissionFrame, type Mission } from "./MissionFrame";
import type { LabProps } from "./registry";

type SliderControl = { kind: "slider"; label: string; start: number; min: number; max: number; step: number; text?: (v: number) => string };
type PickControl = { kind: "pick"; label: string; start: number; options: string[] };
export type Control = SliderControl | PickControl;

export const slider = (label: string, start: number, min: number, max: number, step = 1, text?: (v: number) => string): SliderControl => ({ kind: "slider", label, start, min, max, step, text });
/** Buttons, of which one is always pressed. Its value is the number of that button, from 0. */
export const pickOne = (label: string, options: string[], start = 0): PickControl => ({ kind: "pick", label, options, start });

export type Values<K extends string = string> = Record<K, number>;
/** `solve` is one way to meet the request. The tests use it, and check that the request isn't met beforehand. */
type Ask<K extends string> = Mission & { ok: (v: Values<K>) => boolean; solve: Partial<Values<K>> };

export type LabSpec<K extends string = string> = {
  controls: Record<K, Control>;
  view: (v: Values<K>, solved: number) => ReactNode; // `solved` is how many requests are done
  /** The numbers worth reading out, under the picture. */
  read?: (v: Values<K>, solved: number) => Record<string, string | number>;
  data?: "simulated" | "none"; // "none" when the lab shows ideas rather than data
  missions: Ask<K>[];
  button?: string;
  after: string;
};
export type MadeLab = { Lab: (p: LabProps) => ReactNode; best: { solved: number }; spec: LabSpec };

export const startOf = <K extends string>(controls: Record<K, Control>) =>
  Object.fromEntries(Object.entries<Control>(controls).map(([k, c]) => [k, c.start])) as Values<K>;

function Choice({ label, options, value, onChange }: PickControl & { value: number; onChange: (i: number) => void }) {
  return (
    <div className={useContext(LitSlider) === label ? "button-row lit" : "button-row"} role="group" aria-label={label}>
      {options.map((o, i) => <button key={o} type="button" className="action" aria-pressed={i === value} onClick={() => onChange(i)}>{o}</button>)}
    </div>
  );
}

/** Builds a lab from its controls, its picture and its requests. */
export function makeLab<K extends string>(spec: LabSpec<K>): MadeLab {
  const entries = Object.entries<Control>(spec.controls) as [K, Control][];
  function Lab({ report }: LabProps) {
    const [v, setV] = useState(() => startOf(spec.controls));
    const [solved, setSolved] = useState(0);
    const set = (k: K) => (to: number) => setV({ ...v, [k]: to });
    const read = spec.read?.(v, solved);
    return (
      <MissionFrame missions={spec.missions} report={report} button={spec.button ?? "Check"} after={spec.after} right={(m) => m.ok(v)} onSolved={() => setSolved(solved + 1)}>
        {spec.data !== "none" && <p className="tag">Simulated data</p>}
        {spec.view(v, solved)}
        {entries.map(([k, c]) =>
          c.kind === "slider" ? (
            <Slider key={k} label={c.label} value={v[k]} min={c.min} max={c.max} step={c.step} text={c.text?.(v[k])} onChange={set(k)} />
          ) : (
            <Choice key={k} {...c} value={v[k]} onChange={set(k)} />
          ),
        )}
        {read && (
          <dl className="readouts" aria-live="polite">
            {Object.entries(read).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{String(value).replace(/^-/, "−")}</dd></div>)}
          </dl>
        )}
      </MissionFrame>
    );
  }
  return { Lab, best: { solved: spec.missions.length }, spec: spec as unknown as LabSpec };
}
