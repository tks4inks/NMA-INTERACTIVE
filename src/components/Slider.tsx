import { useId } from "react";

export function Slider(props: { label: string; value: number; min?: number; max: number; step?: number; text?: string; onChange: (v: number) => void }) {
  const id = useId();
  const text = props.text ?? String(props.value);
  return (
    <div className="slider">
      <label htmlFor={id}>{props.label}</label>
      <output htmlFor={id}>{text}</output>
      <input id={id} type="range" min={props.min ?? 0} max={props.max} step={props.step ?? 1} value={props.value} aria-valuetext={text}
        onChange={(e) => props.onChange(Number(e.target.value))} />
    </div>
  );
}
