import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { LINE, moves, REST } from "./sim";

const LOW = -90;
const HIGH = 10;
const x = (v: number) => 24 + ((v - LOW) / (HIGH - LOW)) * 392;

export function VoltageMeter({ report }: LabProps) {
  const [voltage, setVoltage] = useState(REST);
  const { mission, solved, reply, answer } = useMissions(moves, report);

  function check() {
    if (!mission) return;
    const right = voltage === mission.to;
    answer(right, right ? `Yes, ${voltage} millivolts.` : mission.ask);
    const next = moves[solved + 1];
    if (right && next) setVoltage(next.from);
  }

  return (
    <>
      <p className="ticket">{mission ? <><strong>Move {solved + 1} of {moves.length}.</strong> {mission.text}</> : "All five moves are done. Slide the needle and explore."}</p>
      <figure className="plot">
        <svg viewBox="0 0 440 138" role="img" aria-label={`A voltage line from ${LOW} to ${HIGH}. The needle is at ${voltage}. Rest is at ${REST} and the line is at ${LINE}.`}>
          <rect className="bar" x={x(REST)} width={x(LINE) - x(REST)} y="66" height="14" opacity="0.35" />
          {Array.from({ length: (HIGH - LOW) / 5 + 1 }, (_, i) => LOW + i * 5).map((v) => (
            <g key={v}>
              <path className="axis" d={`M${x(v)} 80 v${v % 10 ? 6 : 12}`} />
              {v % 20 === 10 || v % 20 === -10 || v === 0 ? <text x={x(v)} y="110" textAnchor="middle">{v}</text> : null}
            </g>
          ))}
          <path className="axis" d={`M${x(LOW)} 80 H${x(HIGH)}`} />
          <text className="axis-name" x={x(REST)} y="130" textAnchor="middle">rest</text>
          <text className="axis-name" x={x(LINE)} y="130" textAnchor="middle">the line</text>
          <path className="needle" d={`M${x(voltage)} 76 l-9 -20 h18 Z`} transform="translate(0 -28)" />
          <path className="series" d={`M${x(voltage)} 46 V80`} />
        </svg>
      </figure>
      <Slider label="Voltage" value={voltage} min={LOW} max={HIGH} text={`${voltage} millivolts`} onChange={setVoltage} />
      <button type="button" className="action" onClick={check} aria-disabled={!mission}>Check this spot</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
