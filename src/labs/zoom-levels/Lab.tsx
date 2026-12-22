import { useState } from "react";
import { Slider } from "../../components/Slider";
import { Mouse } from "../../intro/cast";
import { Neuron, Stripes, Wheel } from "../../intro/props";
import type { LabProps } from "../registry";
import { questions, zooms } from "./sim";

const views = [
  <g key="molecule">
    <path d="M10 80 H150 M250 80 H390 M10 150 H150 M250 150 H390" strokeWidth="8" />
    <path d="M150 60 Q185 115 150 170 M250 60 Q215 115 250 170" strokeWidth="14" />
    {[[185, 30], [205, 60], [195, 95], [200, 190], [215, 215], [120, 40], [300, 35]].map(([x, y]) => (
      <circle key={`${x}`} cx={x} cy={y} r="7" fill="var(--teal)" stroke="none" />
    ))}
  </g>,
  <Neuron key="cell" x={150} y={115} size={1.8} arm={100} />,
  <g key="circuit">
    {[[80, 70], [230, 60], [310, 150], [160, 180]].map(([x, y]) => <Neuron key={x} x={x!} y={y!} size={0.7} arm={70} />)}
    <path d="M300 60 L325 122 M285 160 L215 175 M100 165 L78 100" strokeDasharray="7 7" />
  </g>,
  <g key="brain">
    <path d="M70 140 Q50 70 130 55 Q170 15 240 40 Q330 40 335 115 Q335 165 270 165 Q250 200 215 170 Q120 195 70 140 Z" fill="var(--sheet)" />
    <path d="M150 52 Q165 100 130 168 M240 40 Q220 100 255 168" strokeDasharray="7 7" />
    <circle cx="290" cy="105" r="24" fill="var(--teal)" opacity="0.5" stroke="none" />
  </g>,
  <g key="behaviour">
    <Stripes x={110} y={60} r={36} />
    <Stripes x={290} y={60} r={36} strength={0.25} />
    <Mouse x={165} y={205} t={0} />
    <Wheel x={255} y={195} turn={-40} />
  </g>,
];
const captions = ["A gate in a cell's wall", "One neuron", "A few linked neurons", "The whole brain", "A mouse making a choice"];

export function ZoomLevels({ report }: LabProps) {
  const [zoom, setZoom] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [reply, setReply] = useState("");
  const index = questions.findIndex((_, i) => !placed.includes(i));
  const question = questions[index];

  function ask() {
    if (!question) return;
    if (question.zoom !== zoom) return setReply(question.ask);
    const next = [...placed, index];
    setPlaced(next);
    setReply(`That view fits. ${next.length} of ${questions.length} placed.`);
    report({ placed: next.length });
  }

  return (
    <>
      <figure className="drawing">
        <svg viewBox="0 0 400 235" role="img" aria-label={`${zooms[zoom]}: ${captions[zoom]}`}>
          {views[zoom]}
        </svg>
        <figcaption>
          <strong>{zooms[zoom]}.</strong> {captions[zoom]}
        </figcaption>
      </figure>
      <Slider label="Zoom" value={zoom} max={4} text={zooms[zoom]} onChange={(z) => { setZoom(z); setReply(""); }} />
      {question ? (
        <div className="ticket">
          <p className="kicker">Question {index + 1} of 5</p>
          <p>{question.text}</p>
          <button type="button" className="action" onClick={ask}>
            Ask it here
          </button>
        </div>
      ) : null}
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
