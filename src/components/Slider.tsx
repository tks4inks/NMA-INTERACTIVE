import { createContext, useContext, useId } from "react";

/** The label of the slider that an equation is pointing at, if any. */
export const LitSlider = createContext<string | undefined>(undefined);

export function Slider(props: { label: string; value: number; min?: number; max: number; step?: number; text?: string; disabled?: boolean; onChange: (v: number) => void }) {
  const id = useId();
  const lit = useContext(LitSlider) === props.label;
  const text = props.text ?? String(props.value);
  return (
    <div className={lit ? "slider lit" : "slider"}>
      <label htmlFor={id}>{props.label}</label>
      <output htmlFor={id}>{text}</output>
      <input id={id} type="range" min={props.min ?? 0} max={props.max} step={props.step ?? 1} value={props.value} disabled={props.disabled} aria-valuetext={text}
        onChange={(e) => props.onChange(Number(e.target.value))} />
    </div>
  );
}
