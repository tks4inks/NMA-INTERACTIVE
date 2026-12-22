import type { Scene } from "../engine/schema";
import { achieve, Arrow, Bench, Beside, Board, Columns, Curve, ease, low, mix, paint, Pop, Rows, Screen, spot, text, turn } from "./kit";
import { track } from "./motion";
import { Card } from "./props";
import { idea, note, type Draw } from "./stage";

export type Drawings = Record<string, Record<Scene["kind"], Draw>>;
export const Box = ({ x, y, w = 110, h = 60, words, fill = "#fff", size = 24 }: { x: number; y: number; w?: number; h?: number; words: string; fill?: string; size?: number }) => <g transform={`translate(${x} ${y})`}><Card w={w} h={h} fill={fill}>{text(0, size * 0.35, words, size)}</Card></g>;
export const Dots = ({ at, small, color = paint.plum, r = 9 }: { at: readonly (readonly [number, number])[]; small?: boolean; color?: string; r?: number }) => <>{at.map(([u, v], i) => <circle key={i} cx={spot(u, v, small)[0]} cy={spot(u, v, small)[1]} r={r} fill={color} stroke="#fff" strokeWidth="3" />)}</>;
/** A picture card with a small title, which pops in. */
export const Tile = ({ t, x, y, words, fill = "#fff", w = 118, h = 64, size = 24 }: { t: number; x: number; y: number; words: string; fill?: string; w?: number; h?: number; size?: number }) => t > 0 ? <Pop t={t} x={x} y={y}><Card w={w} h={h} fill={fill}>{text(0, size * 0.35, words, size)}</Card></Pop> : null;

const times = [0.05, 0.11, 0.3, 0.36, 0.41, 0.63, 0.7, 0.93];
const gaps = [0.95, 0.68, 0.48, 0.33, 0.22, 0.15, 0.1];
const cloud = [[0.06, 0.16], [0.18, 0.34], [0.3, 0.24], [0.42, 0.46], [0.54, 0.42], [0.66, 0.66], [0.78, 0.62], [0.92, 0.9]] as const;
/** A curve through every point of the cloud. */
const through = (u: number) => cloud.reduce((sum, [a, v], i) => sum + v * cloud.reduce((p, [b], j) => (i === j ? p : (p * (u - b)) / (a - b)), 1), 0);
const line = (tilt: number) => (u: number) => 0.48 + tilt * (u - 0.5);

/** A train wagon with windows. */
const Wagon = ({ x, y, fill }: { x: number; y: number; fill: string }) => <g transform={`translate(${x} ${y})`} stroke="none"><rect width="250" height="92" rx="16" fill={fill} />{[20, 78, 136, 194].map((w) => <rect key={w} x={w} y="16" width="40" height="34" rx="5" fill="#dff1f7" />)}<rect y="62" width="250" height="8" fill="#fff" opacity="0.6" />{[50, 200].map((w) => <circle key={w} cx={w} cy="94" r="13" fill={paint.ink} />)}</g>;

export const drawingsCases: Drawings = {
  "1.1": {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "When one", "cell fired"), idea(at(1) - 0.2, "It fits, so it", "is explained")]}><Screen y={60} lines={["0.052", "0.110", "0.301", "0.364"]} shown={turn(at(0), 5, 0.7)} w={150} /><Rows x={186} y={160} w={190} rows={[times]} drawn={ease(at(0) - 1, 3)} /></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "What does it do?"), note(at(1) - 0.4, "How does it", "work?"), note(at(2) - 0.4, "Why does it", "make sense?")]}><Tile t={at(0) - 0.4} x={96} y={94} words="What" fill={paint.mint} /><Tile t={at(1) - 0.2} x={96} y={184} words="How" fill={paint.amber} /><Tile t={at(2) - 0.2} x={96} y={274} words="Why" fill={paint.rose} />{at(0) > 0.8 && <Columns x={200} y={122} w={150} h={64} heights={gaps} grow={ease(at(0) - 0.8)} />}{at(1) > 0.6 && <><circle cx="226" cy="184" r="24" fill={paint.teal} stroke={paint.ink} strokeWidth="4" /><Arrow from={[258, 184]} to={[344, 184]} k={ease(at(1) - 0.8)} /></>}{at(2) > 0.6 && <Pop t={at(2) - 0.6} x={274} y={274}>{text(0, 18, "?", 56, paint.coral)}</Pop>}</Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.2], [4.4, 0.8]]); return <Bench notes={[note(t - 0.6, "Measure its gaps"), note(t - 2.4, "Build its parts"), note(t - 4, "Ask for its", "purpose")]} at={k} label="Input"><g transform="translate(60 0)"><Columns x={0} y={198} w={290} h={140} heights={gaps.map((g, i) => g ** mix(0.5, 1.6, k) * (i ? 1 : 0.9))} /></g></Bench>; },
    achieve: achieve("What, how, why", "Three models", "First case closed"),
  },
  "2.1": {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Error: 0"), note(at(0) - 2.6, "Ready to print"), idea(at(1) - 0.2, "We'll be famous!")]}><Board><Curve f={(u) => Math.min(1.1, Math.max(-0.05, through(0.06 + u * 0.86)))} k={ease(at(0) - 0.4, 2.2)} /><Dots at={cloud.map(([u, v]) => [(u - 0.06) / 0.86, v] as const)} /></Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Score the misses"), note(at(1) - 0.6, "Another day,", "another answer?"), note(at(2) - 0.6, "Test on data", "it never saw")]}><Board>{at(1) < 0 ? <><Curve f={line(0.25)} />{cloud.map(([u, v]) => <path key={u} d={`M${spot(u, v).join(" ")} L${spot(u, line(0.25)(u)).join(" ")}`} stroke={paint.coral} strokeWidth="5" opacity={ease(at(0) - 0.8)} />)}</> : at(2) < 0 ? [0.5, 0.62, 0.7, 0.78, 0.88, 1].map((s, i) => at(1) > i * 0.5 && <Curve key={s} f={line(s)} width={3} />) : <><Curve f={line(0.78)} />{[0.13, 0.48, 0.86].map((u, i) => <Pop key={u} t={at(2) - 0.5 - i * 0.3} x={spot(u, 0)[0]} y={spot(0, line(0.78)(u) + (i === 1 ? -0.16 : 0.14))[1]}><circle r="15" fill={paint.amber} />{text(0, 8, "?", 22)}</Pop>)}</>}{at(2) < 0 && <Dots at={cloud} />}</Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.1], [4.2, 0.7]]); return <Bench notes={[note(t - 0.6, "Fit a line"), note(t - 2.6, "Catch it out")]} at={k} label="Slope"><Curve f={line(mix(-0.2, 1.15, k))} {...low} /><Dots at={cloud} small /></Bench>; },
    achieve: achieve("Fit a model", "Say how sure", "Test it fairly"),
  },
  "3.1": {
    puzzle: ({ at }) => { const go = ease(at(0) - 0.8, 4) * 190; return <Beside notes={[note(at(0) - 0.8, "The next train", "pulls out"), note(at(0) - 3, "You feel that", "you move"), idea(at(1) - 0.2, "Model the", "whole brain!")]}><clipPath id="station"><rect x="0" y="40" width="392" height="290" /></clipPath><g clipPath="url(#station)"><Wagon x={70 + go} y={70} fill={paint.amber} /><path d="M0 178 H392 M0 310 H392" stroke={paint.ink} strokeWidth="5" /><Wagon x={70} y={202} fill={paint.teal} /></g></Beside>; },
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "A question can", "turn out wrong"), note(at(1) - 0.6, "A model leaves", "things out"), note(at(2) - 0.4, "What must stay?")]}>{at(1) < 0 ? <><ellipse cx="198" cy="180" rx={mix(170, 60, ease(at(0) - 1.4, 1.6))} ry={mix(110, 44, ease(at(0) - 1.4, 1.6))} fill={paint.mint} stroke={paint.ink} strokeWidth="4" />{text(198, 190, at(0) < 2.2 ? "topic" : "question?", at(0) < 2.2 ? 36 : 22)}</> : <>{["eyes", "seats", "noise", "ears", "trees", "balance"].map((w, i) => <g key={w} opacity={at(2) > 0.4 ? 1 : i % 2 && i !== 5 ? mix(1, 0.2, ease(at(1) - 1)) : 1}><Box x={108 + (i % 2) * 180} y={90 + Math.floor(i / 2) * 90} w={150} words={at(2) > 0.4 ? `${w}?` : w} fill={[paint.amber, "#fff"][i % 2]} /></g>)}</>}</Beside>,
    do: ({ t }) => <Beside notes={[note(t - 0.6, "Repair a", "question"), note(t - 2.8, "Pack a model")]}>{["What changes?", "What to count?", "What sinks it?"].map((w, i) => <Tile key={w} t={t - 0.6 - i * 0.8} x={198} y={92 + i * 88} w={270} h={68} words={w} fill={[paint.mint, paint.amber, paint.rose][i]} size={28} />)}</Beside>,
    achieve: achieve("Ask to be wrong", "Leave things out", "My own question"),
  },
};
