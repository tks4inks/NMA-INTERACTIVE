import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { events, HIGH, LOW, raised, sizeOf } from "./sim";

const powers = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);

export function PowersOfTen({ report }: LabProps) {
  const [power, setPower] = useState(0);
  const { mission, solved, reply, clear, answer } = useMissions(events, report);
  const size = sizeOf(power);

  function place() {
    if (!mission) return;
    const right = power === mission.power;
    answer(right, right ? `Yes. ${raised(power)} is ${size.seconds} seconds.` : mission.ask);
  }

  return (
    <>
      <p className="ticket">{mission ? <><strong>{solved + 1} of {events.length}.</strong> {mission.text}</> : "Everything has a place. Move the slider and explore."}</p>
      <figure className="plot">
        <svg viewBox="0 0 440 96" role="img" aria-label={`A ladder of times. Each step is ten times longer. You are at ${size.seconds} seconds.`}>
          <path className="axis" d="M30 52 H410" />
          {powers.map((p) => (
            <g key={p}>
              <circle className={p === power ? "dot" : "dot open"} cx={40 + (p - LOW) * 60} cy="52" r={p === power ? 13 : 7} />
              <text className="axis-name" x={40 + (p - LOW) * 60} y="86" textAnchor="middle">{raised(p)}</text>
            </g>
          ))}
          {powers.slice(1).map((p) => <text key={p} x={10 + (p - LOW) * 60} y="26" textAnchor="middle">×10</text>)}
        </svg>
      </figure>
      <Slider label="Power of ten" value={power} min={LOW} max={HIGH} text={raised(power)} onChange={(p) => { setPower(p); clear(); }} />
      <dl className="readouts">
        <div><dt>Seconds</dt><dd>{size.seconds}</dd></div>
        <div><dt>Milliseconds</dt><dd>{size.milliseconds}</dd></div>
      </dl>
      <button type="button" className="action" onClick={place} aria-disabled={!mission}>Place it here</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
