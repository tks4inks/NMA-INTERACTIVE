import type { Drawings } from "./drawings-cases";
import { Dots } from "./drawings-cases";
import { achieve, Arrow, Bench, Beside, Board, Columns, Curve, ease, low, mix, paint, Pop, text } from "./kit";
import { track } from "./motion";
import { Mouse, Stripes } from "./props";
import { idea, note } from "./stage";

/** A coach wheel with eight spokes, one of them painted. */
const Spokes = ({ x, y, r, turn }: { x: number; y: number; r: number; turn: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#fff" stroke={paint.ink} strokeWidth={r / 9} />{Array.from({ length: 8 }, (_, i) => { const a = 2 * Math.PI * (turn + i / 8); return <path key={i} d={`M0 0 L${(r * 0.92 * Math.cos(a)).toFixed(1)} ${(r * 0.92 * Math.sin(a)).toFixed(1)}`} stroke={i ? paint.ink : paint.coral} strokeWidth={r / 12} />; })}<circle r={r / 6} fill={paint.ink} /></g>;
const slow = (u: number) => 0.5 + 0.28 * Math.sin(u * 9);
const fast = (u: number) => 0.09 * Math.sin(u * 70) + 0.06 * Math.sin(u * 113);
/** Votes of eight cells, from −1 to 1. */
const votes = [0.8, -0.3, 0.1, 0.9, -0.7, 0.05, 0.4, -0.1];
const Cells = ({ t }: { t: number }) => <>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={48 + (i % 6) * 60} cy={74 + Math.floor(i / 6) * 56} r="19" fill={Math.sin(t * 5 + i * 2.4) > 0.55 ? paint.amber : "#c9d3d8"} stroke={paint.ink} strokeWidth="3" />)}</>;
/** Points on a tilted plate. `side` 0 looks at its edge, and 1 at its face. */
const plate = Array.from({ length: 34 }, (_, i) => { const [a, r] = [i * 2.4, Math.sqrt((i + 0.5) / 34)]; return [r * Math.cos(a), r * Math.sin(a)] as const; });
const shadow = (side: number) => plate.map(([a, b]) => [0.5 + 0.42 * a, 0.5 + 0.42 * b * mix(0.05, 1, side) + 0.12 * a * (1 - side)] as const);

/** Two inputs, one output and, when asked for, two helpers. `mood` lets the weights search for better values. */
function Wires({ k, helpers, mood }: { k: number; helpers: boolean; mood: number }) {
  const ins = [[82, 116], [82, 240]] as const;
  const mids = helpers ? ([[198, 116], [198, 240]] as const) : [];
  const out = [318, 178] as const;
  const wires = helpers ? [...ins.flatMap((a) => mids.map((b) => [a, b] as const)), ...mids.map((a) => [a, out] as const)] : ins.map((a) => [a, out] as const);
  return <>{wires.map(([a, b], i) => <path key={i} d={`M${a[0]} ${a[1]} L${mix(a[0], b[0], k)} ${mix(a[1], b[1], k)}`} stroke={i % 2 ? paint.plum : paint.amber} strokeWidth={6 + 3.5 * Math.sin(i * 2.1 + mood * 2.5)} />)}{[...ins, ...mids, out].map(([x, y], i) => <circle key={`${x} ${y}`} cx={x} cy={y} r="25" fill={i < 2 ? "#fff" : paint.teal} stroke={paint.ink} strokeWidth="5" />)}</>;
}

export const drawingsCases2: Drawings = {
  "7.1": {
    puzzle: ({ at, t }) => <Beside notes={[note(at(0) - 0.8, "The wheels turn", "backwards"), note(at(0) - 3.4, "The coach", "drives on"), idea(at(1) - 0.2, "The film", "is broken!")]}><rect x="14" y="56" width="368" height="240" rx="14" fill={paint.ink} />{Array.from({ length: 9 }, (_, i) => [66, 270].map((y) => <rect key={`${i}${y}`} x={30 + i * 39} y={y} width="22" height="16" rx="4" fill="#fff" />))}<rect x="30" y="92" width="336" height="168" rx="8" fill="#dff1f7" /><Spokes x={122} y={184} r={58} turn={-Math.floor(t * 8) / 90} /><Spokes x={276} y={184} r={58} turn={-Math.floor(t * 8) / 90} /></Beside>,
    principle: ({ at }) => { const wide = track(at(2), [[1, 0.06], [2.4, 0.3], [4, 0.12]]); return <Beside notes={[note(at(0) - 0.8, "Only snapshots"), note(at(1) - 0.6, "Slow, fast", "and noise"), note(at(2) - 0.6, "How wide a", "window?")]}><Board>{at(1) < 0 ? <><Curve f={(u) => 0.5 + 0.38 * Math.sin(u * 44)} color="#c9d3d8" width={4} /><Dots at={Array.from({ length: 9 }, (_, i) => { const u = 0.03 + i * 0.118; return [u, 0.5 + 0.38 * Math.sin(u * 44)] as const; }).slice(0, Math.floor(9 * ease(at(0) - 0.8, 3)))} /></> : <>{at(2) > 0 && <rect x={200 - wide * 296} y="64" width={wide * 592} height="196" rx="10" fill={paint.amber} opacity="0.4" />}<Curve f={(u) => slow(u) + fast(u)} color={at(1) > 1.6 ? "#c9d3d8" : paint.teal} width={4} />{at(1) > 1.6 && <Curve f={slow} k={ease(at(1) - 1.6, 1.6)} color={paint.plum} />}</>}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.4, 0.75]]); return <Bench notes={[note(t - 0.6, "Film a wheel"), note(t - 2.4, "Unmix a chord"), note(t - 4, "Slide a window")]} at={k} label="Window"><Curve f={(u) => slow(u) + mix(1, 0.05, k) * fast(u)} {...low} /></Bench>; },
    achieve: achieve("Snapshots", "Slow and fast", "Honest filters"),
  },
  "8.1": {
    puzzle: ({ at, t }) => <Beside notes={[note(at(0) - 0.8, "200 cells fire"), note(at(0) - 2.4, "Left or right?"), idea(at(1) - 0.2, "Right every", "time!")]}><Cells t={t} /></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Each cell gets", "a vote"), note(at(1) - 0.6, "Add up, then", "make a chance"), note(at(2) - 0.6, "And tomorrow?")]}><Board>{at(1) < 0 ? <><path d="M46 178 H350" stroke={paint.ink} strokeWidth="4" />{votes.map((v, i) => { const h = Math.abs(v) * 100 * ease(at(0) - 0.4 - i * 0.12); return <rect key={i} x={52 + i * 37} y={v > 0 ? 176 - h : 180} width="28" height={h} rx="4" fill={v > 0 ? paint.teal : paint.plum} />; })}</> : at(2) < 0 ? <><Curve f={(u) => 1 / (1 + Math.exp(-9 * (u - 0.5)))} k={ease(at(1) - 0.4, 1.6)} /><Dots at={[[0.68, 1 / (1 + Math.exp(-1.62))]]} color={paint.coral} r={13} /></> : <Columns x={90} y={262} w={210} h={180} gap={40} heights={[1, 0.62 * ease(at(2) - 1.4) + 0.02]} grow={ease(at(2) - 0.4)} color={paint.amber} />}</Board>{at(2) > 0.6 && <>{text(142, 296, "past", 20)}{text(254, 296, "new", 20)}</>}</Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.4, 0.8]]); return <Bench notes={[note(t - 0.6, "Spikes from light"), note(t - 2.4, "Cells vote"), note(t - 4, "Votes cost", "something")]} at={k} label="Price"><path d="M52 140 H348" stroke={paint.ink} strokeWidth="4" />{votes.map((v, i) => { const h = Math.max(0, Math.abs(v) - 0.6 * k) * 80; return <rect key={i} x={56 + i * 37} y={v > 0 ? 138 - h : 142} width="28" height={h} rx="4" fill={v > 0 ? paint.teal : paint.plum} />; })}</Bench>; },
    achieve: achieve("Cells that vote", "A fair price", "Tested unseen"),
  },
  "9.1": {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "300 cells"), note(at(0) - 2.6, "Two axes"), idea(at(1) - 0.2, "Draw two, and", "forget the rest")]}><Board>{at(0) > 0.6 && Array.from({ length: Math.min(26, Math.floor((at(0) - 0.6) * 9)) }, (_, i) => { const a = (i / 26) * Math.PI * 2; return <Arrow key={i} from={[198, 178]} to={[198 + 150 * Math.cos(a), 178 + 104 * Math.sin(a)]} width={4} color={at(1) > 0 && i > 1 ? "#dfe5e8" : [paint.teal, paint.plum, paint.coral][i % 3]!} />; })}</Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "A shadow can", "be a thin line"), note(at(1) - 0.4, "Or the whole", "shape"), note(at(2) - 0.6, "What does it", "hide?")]}><Board><Dots at={shadow(ease(at(1) - 0.2, 1.8))} color={paint.teal} r={8} />{at(2) > 1.6 && <Pop t={at(2) - 1.6} x={198} y={196}>{text(0, 0, "?", 90, paint.coral)}</Pop>}</Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0], [2.4, 0.9], [4.4, 0.5]]); return <Bench notes={[note(t - 0.6, "Turn a cloud"), note(t - 2.4, "Rebuild a", "picture"), note(t - 4, "Test a map")]} at={k} label="Turn"><Dots at={shadow(k)} small color={paint.teal} r={7} /></Bench>; },
    achieve: achieve("The best side", "A few pieces", "Honest maps"),
  },
  "10.1": {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Neural network"), note(at(0) - 2.6, "It costs", "a fortune"), idea(at(1) - 0.2, "Nobody can", "understand it!")]}><path d="M198 66 L352 124 V252 L198 312 L44 252 V124 Z" fill={paint.amber} stroke={paint.ink} strokeWidth="6" /><path d="M44 124 L198 184 L352 124 M198 184 V312" fill="none" stroke={paint.ink} strokeWidth="6" /><g transform="translate(120 224) skewY(21)">{text(0, 10, "NEURAL", 30)}</g><Pop t={at(0) - 2.4} x={276} y={228}>{text(0, 12, "?", 56, paint.coral)}</Pop></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Add up,", "then squash"), note(at(1) - 0.6, "Helpers for", "other voters"), note(at(2) - 0.6, "How do they", "get better?")]}><Board><Wires k={at(1) > 0 ? 1 : ease(at(0) - 0.6)} helpers={at(1) > 0.5} mood={at(2) > 0 ? at(2) : 0} /></Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.1], [4.4, 0.75]]); return <Bench notes={[note(t - 0.6, "Set one voter"), note(t - 2.4, "Call in helpers"), note(t - 4, "Find who is", "to blame")]} at={k} label="Weight"><Dots at={[[0.16, 0.2], [0.28, 0.34], [0.22, 0.5], [0.4, 0.2]]} small /><Dots at={[[0.62, 0.8], [0.76, 0.6], [0.84, 0.86], [0.6, 0.62]]} small color={paint.amber} /><Curve f={(u) => mix(0.2, 1.12, k) + mix(0.4, -1.25, k) * (u - 0.1)} axes={false} {...low} width={5} /></Bench>; },
    achieve: achieve("Sum and squash", "Helpers", "Stop in time"),
  },
  "11.1": {
    puzzle: ({ at, t }) => <Beside notes={[note(at(0) - 0.8, "The same", "stripes"), note(at(0) - 3, "Left or right?"), idea(at(1) - 0.2, "They see in the", "same way!")]}><Stripes x={196} y={112} r={62} tilt={24} /><Mouse x={96} y={270} t={t} size={0.8} /><rect x="238" y="216" width="116" height="78" rx="10" fill={paint.teal} stroke={paint.ink} strokeWidth="5" /><rect x="254" y="232" width="84" height="46" rx="4" fill="#dff1f7" /><path d="M270 294 H322" stroke={paint.ink} strokeWidth="10" /></Beside>,
    principle: ({ at }) => { const step = Math.min(24, Math.floor(at(0) * 7)); return <Beside notes={[note(at(0) - 0.8, "One small", "stencil"), note(at(1) - 0.6, "Favourite", "angles"), note(at(2) - 0.4, "Thousands", "against ten?")]}><Board>{at(1) < 0 ? <>{Array.from({ length: 35 }, (_, i) => { const [c, r] = [i % 7, Math.floor(i / 7)]; return <rect key={i} x={72 + c * 36} y={86 + r * 36} width="34" height="34" fill={c >= 2 && c <= 4 && r >= 1 ? paint.plum : "#e6ecee"} />; })}<rect x={71 + (step % 5) * 36} y={85 + Math.min(2, Math.floor(step / 5)) * 36} width="108" height="108" fill="none" stroke={paint.coral} strokeWidth="6" /></> : at(2) < 0 ? <><Curve f={(u) => 0.1 + 0.8 * Math.exp(-(((u - 0.3) / 0.13) ** 2))} k={ease(at(1) - 0.4, 1.4)} /><Curve f={(u) => 0.1 + 0.7 * Math.exp(-(((u - 0.7) / 0.15) ** 2))} k={ease(at(1) - 1.2, 1.4)} color={paint.plum} /></> : <>{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={50 + (i % 10) * 18} cy={90 + Math.floor(i / 10) * 28} r="6" fill={paint.plum} />)}{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={282 + (i % 2) * 44} cy={92 + Math.floor(i / 2) * 42} r="14" fill={paint.teal} />)}</>}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.15], [4.4, 0.8]]); return <Bench notes={[note(t - 0.6, "Slide a stencil"), note(t - 2.4, "Turn stripes"), note(t - 4, "Lay two grids", "side by side")]} at={k} label="Angle"><Stripes x={198} y={126} r={62} tilt={mix(-60, 60, k)} /></Bench>; },
    achieve: achieve("One stencil", "Favourite angles", "Fair comparison"),
  },
};
