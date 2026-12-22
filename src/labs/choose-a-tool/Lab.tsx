import { useState } from "react";
import type { LabProps } from "../registry";
import { missions, tools, type ToolId } from "./sim";

const W = 440;
const H = 300;
const px = (s: number) => 66 + ((Math.log10(s) + 3.5) / 4.3) * (W - 90);
const py = (mm: number) => H - 58 - ((Math.log10(mm) + 2.3) / 4.3) * (H - 80);
// Labels sit beside their dots, moved where two would touch.
const place: Record<ToolId, [number, number, "start" | "end"]> = {
  spikes: [12, 5, "start"], lfp: [12, 5, "start"], calcium: [12, 5, "start"], eeg: [12, 0, "start"], meg: [12, 9, "start"], fmri: [0, -14, "end"],
};

export function ChooseATool({ report }: LabProps) {
  const [solved, setSolved] = useState(0);
  const [reply, setReply] = useState("");
  const mission = missions[solved];

  function choose(id: ToolId) {
    if (!mission) return;
    if (!mission.fits.includes(id)) return setReply(mission.ask[id]);
    setSolved(solved + 1);
    setReply(`${tools.find((t) => t.id === id)!.name} fits that mission.`);
    report({ solved: solved + 1 });
  }

  return (
    <>
      <figure className="plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A chart of six tools. Spike recording and calcium imaging see single cells. LFP hears a small spot. fMRI, MEG and EEG see wider areas. Spike recording, EEG, MEG and LFP are fast, calcium imaging is slower, and fMRI is slowest.">
          <path className="axis" d={`M58 10 V${H - 50} H${W - 10}`} />
          <text className="axis-name" x={W / 2 + 20} y={H - 8} textAnchor="middle">Time for one look</text>
          <text className="axis-name" transform={`translate(15 ${H / 2 - 20}) rotate(-90)`} textAnchor="middle">Size of what it can tell apart</text>
          <text x="64" y={H - 30}>1 ms</text>
          <text x={W - 12} y={H - 30} textAnchor="end">seconds</text>
          <text x="52" y={H - 56} textAnchor="end">cell</text>
          <text x="52" y="24" textAnchor="end">cm</text>
          {tools.map((t) => {
            const [dx, dy, anchor] = place[t.id];
            return (
              <g key={t.id} transform={`translate(${px(t.seconds)} ${py(t.mm)})`}>
                {t.surgery ? <circle className="dot" r="7" /> : <rect className="dot open" x="-7" y="-7" width="14" height="14" />}
                <text className="strong" x={anchor === "end" ? 40 : dx} y={dy} textAnchor={anchor}>{t.name}</text>
              </g>
            );
          })}
        </svg>
        <figcaption>Round dots need surgery. Squares don’t. Positions are rough, because real equipment varies.</figcaption>
      </figure>
      {mission && (
        <div className="ticket">
          <p className="kicker">Mission {solved + 1} of {missions.length}</p>
          <p><strong>{mission.text}</strong> {mission.needs}</p>
          <ul className="tool-buttons" aria-label="Tools">
            {tools.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => choose(t.id)}>
                  <strong>{t.name}</strong>
                  <span>{t.about}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
