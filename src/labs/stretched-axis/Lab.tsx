import { useState } from "react";
import { Bars } from "../../components/Bars";
import { Slider } from "../../components/Slider";
import type { LabProps } from "../registry";
import { AFTER, BEFORE, looks, MAX_START, TOP, TRUE_RATIO } from "./sim";

export function StretchedAxis({ report }: LabProps) {
  const [start, setStart] = useState(20);
  const [fooled, setFooled] = useState(false);

  function move(to: number) {
    setStart(to);
    const doubled = fooled || looks(to) >= 2;
    setFooled(doubled);
    report({ seen: doubled ? (to === 0 ? 2 : 1) : 0 });
  }
  return (
    <>
      <p className="tag">Simulated data</p>
      <Bars bars={[{ name: "Before", value: BEFORE }, { name: "After", value: AFTER }]} from={start} to={TOP} />
      <Slider label="Axis starts at" value={start} max={MAX_START} onChange={move} />
      <dl className="readouts">
        <div><dt>Looks</dt><dd>{looks(start).toFixed(2)}×</dd></div>
        <div><dt>Really is</dt><dd>{TRUE_RATIO.toFixed(2)}×</dd></div>
      </dl>
      <p className="lab-reply" aria-live="polite">{!fooled ? "" : start === 0 ? "From zero, the bars show the true sizes." : "You made it look twice as tall. Now bring the start back to 0."}</p>
    </>
  );
}
