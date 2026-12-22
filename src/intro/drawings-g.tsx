import type { Scene } from "../engine/schema";
import { achieve, Arrow, Bench, Beside, Board, Columns, Curve, ease, Knob, low, mix, paint, Pop, Screen, spot, text, turn } from "./kit";
import { track } from "./motion";
import { Card } from "./props";
import { idea, note, type Draw } from "./stage";

const valley = (u: number) => 0.06 + 3.2 * (u - 0.55) ** 2;
const squash = (steep: number, shift = 0) => (u: number) => 0.04 + 0.9 / (1 + Math.exp(-steep * (u - 0.5 - shift)));
const smooth = (u: number) => 0.5 + 0.3 * Math.sin(u * 5.2);
const wild = (u: number) => smooth(u) + 0.24 * Math.sin(u * 27) * (0.4 + u * 0.6);
const seen = [0.04, 0.16, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88, 0.97];
const kept = [0.1, 0.34, 0.58, 0.82];

const Dial = ({ x, y, at, r = 36 }: { x: number; y: number; at: number; r?: number }) => <><circle cx={x} cy={y} r={r} fill={paint.ink} stroke="none" /><path d={`M0 -6 V${-r + 8}`} transform={`translate(${x} ${y}) rotate(${at})`} stroke={paint.coral} strokeWidth="8" strokeLinecap="round" /></>;
const Box = ({ x, y, w = 84, h = 60, words, fill = "#fff", size = 24 }: { x: number; y: number; w?: number; h?: number; words: string; fill?: string; size?: number }) => <g transform={`translate(${x} ${y})`}><Card w={w} h={h} fill={fill}>{text(0, size * 0.35, words, size)}</Card></g>;
const Dots = ({ at, f, small, color = paint.teal, n = 99 }: { at: number[]; f: (u: number) => number; small?: boolean; color?: string; n?: number }) => <>{at.slice(0, Math.max(0, n)).map((u) => <circle key={u} cx={spot(u, f(u), small)[0]} cy={spot(u, f(u), small)[1]} r="9" fill={color} stroke="#fff" strokeWidth="3" />)}</>;
const Walk = ({ path, small }: { path: number[]; small?: boolean }) => <><polyline points={path.map((u) => spot(u, valley(u), small).join(" ")).join(" ")} fill="none" stroke={paint.coral} strokeWidth="5" strokeLinejoin="round" /><Dots at={path} f={valley} small={small} color={paint.coral} /></>;
/** The two inputs, their knobs and the sum. */
const Machine = ({ a, b, sum }: { a: number; b: number; sum: string }) => <><Box x={56} y={112} words="light" /><Box x={56} y={248} words="touch" /><path d="M100 112 H132 M100 248 H132 M206 112 L262 164 M206 248 L262 196" stroke="#8b97a1" strokeWidth="6" strokeLinecap="round" /><Dial x={170} y={112} at={a} /><Dial x={170} y={248} at={b} /><Box x={312} y={180} w={92} h={74} words={sum} fill={paint.amber} size={32} /></>;
const code = ["v = -70", "for t in range(1000):", "    v = step(v, push)", "    if v >= -50:", "        spikes.append(t)"];

export const drawingsG: Record<string, Record<Scene["kind"], Draw>> = {
  G1: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Light, touch"), note(at(0) - 3, "How many", "spikes?"), idea(at(1) - 0.2, "Read out", "the answers")]}><Box x={76} y={120} words="light" /><Box x={76} y={240} words="touch" /><Arrow from={[126, 126]} to={[196, 164]} k={ease(at(0) - 0.8)} /><Arrow from={[126, 234]} to={[196, 196]} k={ease(at(0) - 1.2)} /><circle cx="250" cy="180" r="46" fill={paint.mint} stroke={paint.ink} strokeWidth="4" />{at(0) > 3 && <Pop t={at(0) - 3} x={346} y={180}>{text(0, 18, "?", 60, paint.coral)}</Pop>}</Beside>,
    principle: ({ at }) => { const a = track(at(0), [[1, 0], [2.6, 70]]); const b = track(at(0), [[1.6, 0], [3.2, -50]]); return <Beside notes={[note(at(0) - 0.8, "A knob for", "each input"), note(at(1) - 0.8, "Add up,", "then compare"), note(at(2) - 0.6, "The gap is", "the error")]}><Machine a={a} b={b} sum={at(1) > 1 ? "5" : "…"} />{at(1) > 2.6 && <Pop t={at(1) - 2.6} x={312} y={90}><Card w={110} h={44} fill="#fff">{text(0, 8, "truth: 3", 22, paint.tealDark)}</Card></Pop>}{at(2) > 0.4 && <Pop t={at(2) - 0.4} x={312} y={270}>{text(0, 8, "error: 2", 26, paint.coral)}</Pop>}</Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.2], [4.2, 0.75]]); return <Beside notes={[note(t - 0.6, "Turn two knobs"), note(t - 3, "Then a noisy day")]}><Columns x={90} y={190} w={210} h={120} heights={[0.65, 0.2, 0.45, 0.85]} side="spikes" /><g>{[0.65, 0.2, 0.45, 0.85].map((v, i) => <circle key={i} cx={116 + i * 52} cy={190 - 120 * mix(v * 0.4, v, k / 0.75)} r="9" fill={paint.coral} stroke="#fff" strokeWidth="3" />)}</g><Knob x={78} y={290} at={k} label="Weight for light" /></Beside>; },
    achieve: achieve("Name every part", "Make a prediction", "Measure its error"),
  },
  G2: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "Two knobs:", "by hand"), note(at(0) - 2.6, "A million?"), idea(at(1) - 0.2, "Giant steps!")]}>{at(0) < 2.6 ? <><Dial x={130} y={180} at={50} r={52} /><Dial x={270} y={180} at={-40} r={52} /></> : Array.from({ length: 40 }, (_, i) => <Dial key={i} x={48 + (i % 8) * 43} y={84 + Math.floor(i / 8) * 46} at={i * 47} r={17} />)}</Beside>,
    principle: ({ at }) => { const steps = at(1) > 0 ? Math.min(5, 1 + Math.floor(at(1) / 0.7)) : 1; const path = Array.from({ length: steps }, (_, i) => 0.55 - 0.5 * 0.62 ** i); return <Beside notes={[note(at(0) - 1, "Error: a valley", "in fog"), note(at(1) - 0.6, "Step downhill,", "feel again"), note(at(2) - 0.8, "How big a step?")]}><Board><g opacity={at(1) > 0 ? 1 : 0.45}><Curve f={valley} k={ease(at(0) - 0.4, 1.4)} /></g>{at(0) > 1.6 && <Walk path={path} />}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.15], [4.6, 0.55]]); const path = Array.from({ length: 6 }, (_, i) => 0.55 - 0.5 * (1 - k) ** i); return <Bench notes={[note(t - 0.6, "Choose the", "step size"), note(t - 3, "Reach the bottom")]} at={k} label="Step size"><Curve f={valley} {...low} /><Walk path={path} small /></Bench>; },
    achieve: achieve("Step downhill", "Write it in code", "Spot a big step"),
  },
  G3: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Through every", "point"), note(at(0) - 2.8, "Error: 0"), idea(at(1) - 0.2, "The best model!")]}><Board><Curve f={wild} k={ease(at(0) - 0.4, 2.2)} /><Dots at={seen} f={wild} color={paint.plum} /></Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Pattern, plus", "noise"), note(at(1) - 0.6, "Bending follows", "both"), note(at(2) - 0.6, "Hidden points:", "the exam")]}><Board>{at(1) < 0 ? <><Curve f={smooth} k={ease(at(0) - 0.4, 1.2)} />{seen.map((u) => <path key={u} d={`M${spot(u, smooth(u)).join(" ")} L${spot(u, wild(u)).join(" ")}`} stroke={paint.coral} strokeWidth="4" />)}</> : <Curve f={wild} k={ease(at(1) - 0.4, 1.6)} />}<Dots at={seen} f={wild} color={paint.plum} />{at(2) > 0.6 && kept.map((u, i) => <Pop key={u} t={at(2) - 0.6 - i * 0.2} x={spot(u, 0)[0]} y={78}><circle r="16" fill={paint.amber} />{text(0, 8, "?", 22)}</Pop>)}</Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.8, 0.95]]); return <Bench notes={[note(t - 0.6, "Add flexibility"), note(t - 3, "Test on hidden", "points")]} at={k} label="Flexibility"><Curve f={(u) => mix(k < 0.4 ? mix(0.5, smooth(u), k / 0.4) : smooth(u), wild(u), Math.max(0, (k - 0.4) / 0.6))} {...low} /><Dots at={seen} f={wild} small color={paint.plum} /></Bench>; },
    achieve: achieve("Split the data", "Test it fairly", "Spot memorising"),
  },
  G4: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Evidence for", "right"), note(at(0) - 2.8, "Total: 3.7"), idea(at(1) - 0.2, "3.7 times right?")]}><Box x={196} y={180} w={200} h={110} words={(3.7 * ease(at(0) - 1, 2)).toFixed(1)} fill={paint.amber} size={64} /></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "How many?", "Or which one?"), note(at(1) - 0.8, "A chance:", "0 to 1"), note(at(2) - 0.8, "Bend the total")]}>{at(1) < 0 ? <><Pop t={at(0) - 0.6} x={198} y={116}><Card w={230} h={72} fill={paint.mint}>{text(0, 9, "how many?", 28)}</Card></Pop><Pop t={at(0) - 2} x={136} y={236}><Card w={110} h={72} fill={paint.amber}>{text(0, 9, "left", 28)}</Card></Pop><Pop t={at(0) - 2.4} x={262} y={236}><Card w={110} h={72} fill={paint.amber}>{text(0, 9, "right", 28)}</Card></Pop></> : <Board><path d="M52 100 H348 M52 250 H348" stroke={paint.coral} strokeWidth="4" strokeDasharray="10 9" />{text(330, 90, "1", 26, paint.coral)}{text(330, 282, "0", 26, paint.coral)}{at(2) < 0.6 ? <path d={`M80 292 L${mix(80, 320, ease(at(1) - 0.4, 1.2))} ${mix(292, 62, ease(at(1) - 0.4, 1.2))}`} stroke={paint.teal} strokeWidth="7" strokeLinecap="round" /> : <Pop t={at(2) - 0.6} x={200} y={196}>{text(0, 0, "?", 90, paint.teal)}</Pop>}</Board>}</Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.1], [4.6, 0.8]]); return <Bench notes={[note(t - 0.6, "Set weight", "and bias"), note(t - 3, "Read the chance")]} at={k} label="Weight"><Curve f={squash(2 + k * 22)} {...low} /></Bench>; },
    achieve: achieve("Amount or kind?", "Total to chance", "Name the bias"),
  },
  Q: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "An empty page"), note(at(0) - 2.4, "Soon: a cell", "that works"), idea(at(1) - 0.2, "Only a genius", "could do that")]}><Screen lines={["", "", "", "", ""]}>{Math.floor(at(0) * 2) % 2 === 0 && <path d="M22 34 V60" stroke="#fff" strokeWidth="4" />}</Screen></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Cells, loops,", "chance, slopes"), note(at(1) - 0.8, "They click", "together"), note(at(2) - 0.6, "A check at", "every step")]}>{["A", "B", "C", "D", "E", "F", "G"].map((l, i) => { const k = ease(at(1) - 0.4 - i * 0.12, 0.6); const [x, y] = [mix(70 + (i % 4) * 88, 62 + i * 45, k), mix(110 + Math.floor(i / 4) * 120, 180, k)]; return <g key={l} transform={`translate(${x} ${y})`}><rect x="-22" y="-32" width="44" height="64" rx={mix(12, 2, k)} fill={[paint.amber, paint.mint, paint.rose][i % 3]} stroke={paint.ink} strokeWidth="4" />{text(0, 10, l, 28)}</g>; })}{at(2) > 0.4 && <Pop t={at(2) - 0.4} x={198} y={268}><Card w={160} h={48} fill="#fff">{text(0, 9, "✓ it works", 24, paint.tealDark)}</Card></Pop>}</Beside>,
    do: ({ t }) => <Beside notes={[note(t - 0.6, "Write it,", "measure it"), note(t - 2.8, "Join two cells"), note(t - 4.6, "Let a machine", "learn from it")]}><Screen lines={code} shown={turn(t, 6, 0.8)} size={21} /></Beside>,
    achieve: achieve("A cell you wrote", "Investigator rank", "Report, page one"),
  },
};
