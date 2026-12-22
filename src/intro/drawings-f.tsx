import type { Scene } from "../engine/schema";
import { achieve, Arrow, Bench, Beside, Board, Curve, ease, low, mix, paint, Pop, text, turn } from "./kit";
import { track } from "./motion";
import { Card } from "./props";
import { idea, note, type Draw } from "./stage";

type V = readonly [number, number];
type M = readonly [V, V];
const U = 26; // one unit of the map
const px = ([x, y]: V, small?: boolean): [number, number] => (small ? [200 + x * U * 0.8, 126 - y * U * 0.8] : [200 + x * U, 178 - y * U]);
const through = (m: M, v: V): V => [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]];
const between = (a: M, b: M, k: number): M => [[mix(a[0][0], b[0][0], k), mix(a[0][1], b[0][1], k)], [mix(a[1][0], b[1][0], k), mix(a[1][1], b[1][1], k)]];
const spin = (deg: number, long = 1): V => [long * Math.cos((deg * Math.PI) / 180), long * Math.sin((deg * Math.PI) / 180)];
const rot = (deg: number): M => { const [c, s] = spin(deg); return [[c, -s], [s, c]]; };
const still: M = [[1, 0], [0, 1]];
const mirror: M = [[-1, 0], [0, 1]];

/** Two faint axes through the middle of the board. */
const Map2 = ({ small, x, y }: { small?: boolean; x?: string; y?: string }) => { const [cx, cy] = px([0, 0], small); return <><path d={small ? `M40 ${cy} H360 M${cx} 40 V214` : `M34 ${cy} H366 M${cx} 66 V290`} stroke="#c9d3d8" strokeWidth="4" />{x && text(346, cy + 28, x, 22)}{y && text(cx + 20, 86, y, 22)}</>; };
const Go = ({ from = [0, 0], to, k = 1, color = paint.teal, small }: { from?: V; to: V; k?: number; color?: string; small?: boolean }) => <Arrow from={px(from, small)} to={px(to, small)} k={k} color={color} width={7} />;
const letter: V[] = [[0, 0], [0, 3], [2, 3], [2, 2.4], [0.6, 2.4], [0.6, 1.8], [1.6, 1.8], [1.6, 1.2], [0.6, 1.2], [0.6, 0]];
const F = ({ m = still, small, faint, color = paint.teal }: { m?: M; small?: boolean; faint?: boolean; color?: string }) => <path d={`M${letter.map((v) => px(through(m, v), small).join(" ")).join(" L")} Z`} fill={faint ? "none" : color} stroke={faint ? "#8b97a1" : color} strokeWidth="4" strokeDasharray={faint ? "8 7" : undefined} strokeLinejoin="round" />;
const Dot = ({ at, small, color = paint.coral }: { at: V; small?: boolean; color?: string }) => <circle cx={px(at, small)[0]} cy={px(at, small)[1]} r="8" fill={color} stroke="#fff" strokeWidth="4" />;
const Table = ({ x, y, cells, lit }: { x: number; y: number; cells: string[]; lit?: number }) => <g transform={`translate(${x} ${y})`} stroke="none">{cells.map((c, i) => <g key={i} transform={`translate(${(i % 2) * 64} ${Math.floor(i / 2) * 64})`}><rect width="58" height="58" rx="8" fill={lit === i ? paint.amber : "#fff"} stroke={paint.ink} strokeWidth="3" />{text(29, 39, c, 28)}</g>)}</g>;
const Cell = ({ x, y, name, color = paint.mint, r = 38 }: { x: number; y: number; name: string; color?: string; r?: number }) => <><circle cx={x} cy={y} r={r} fill={color} stroke={paint.ink} strokeWidth="4" />{text(x, y + 9, name, 26)}</>;
const Loop = ({ t }: { t: number }) => <><Cell x={96} y={178} name="A" color={turn(t, 99, 0.7) % 2 ? "#fff" : paint.amber} /><Cell x={300} y={178} name="B" color={turn(t, 99, 0.7) % 2 ? paint.amber : "#fff"} /><path d="M126 142 Q198 92 268 138" stroke={paint.teal} strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M250 118 L270 140 L242 146" stroke={paint.teal} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M270 216 Q198 264 128 218" stroke={paint.coral} strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M148 212 L126 216 L136 238" stroke={paint.coral} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
const wobble = (g: number) => (u: number) => 0.5 + Math.max(-0.48, Math.min(0.48, 0.2 * Math.exp(g * u))) * Math.cos(u * 22);

export const drawingsF: Record<string, Record<Scene["kind"], Draw>> = {
  F1: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "A: 4 above"), note(at(0) - 2.8, "B: 3 below"), idea(at(1) - 0.2, "Two numbers,", "two pictures")]}><Board><path d="M60 178 H340" stroke={paint.ink} strokeWidth="4" /><rect x="96" y={178 - 88 * ease(at(0) - 0.8)} width="64" height={88 * ease(at(0) - 0.8)} fill={paint.teal} stroke="none" /><rect x="236" y="178" width="64" height={66 * ease(at(0) - 2.8)} fill={paint.plum} stroke="none" />{text(128, 206, "A", 26)}{text(268, 166, "B", 26)}</Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 1, "Sideways, and", "up or down"), note(at(1) - 0.8, "One arrow"), note(at(2) - 0.6, "Length?", "Direction?")]}><Board><Map2 x="A" y="B" /><Go to={[4, 0]} k={at(1) > 0.6 ? 0 : ease(at(0) - 0.6, 0.8)} color={paint.amber} /><Go from={[4, 0]} to={[4, -3]} k={at(1) > 0.6 ? 0 : ease(at(0) - 2, 0.8)} color={paint.plum} /><Go to={[4, -3]} k={ease(at(1) - 0.4, 0.8)} /></Board></Beside>,
    do: ({ t }) => { const a = track(t, [[0.8, 10], [4.8, 120]]); return <Bench notes={[note(t - 0.6, "Move the tip"), note(t - 3, "Read numbers", "and length")]} at={1 - a / 160} label="Neuron A"><Map2 small /><Go to={spin(a, 4)} small /></Bench>; },
    achieve: achieve("Draw a vector", "Find its length", "Scale it to one"),
  },
  F2: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Two arrows"), note(at(0) - 2.8, "The goal is", "on neither"), idea(at(1) - 0.2, "Out of reach")]}><Board><Map2 /><Go to={[2, 1]} k={ease(at(0) - 0.6)} /><Go to={[-1, 2]} k={ease(at(0) - 1.2)} color={paint.plum} />{at(0) > 2.8 && <Dot at={[3, 4]} />}</Board></Beside>,
    principle: ({ at }) => { const twice = at(1) > 0; const far = twice ? 1 + ease(at(1) - 0.6, 1) : 1; return <Beside notes={[note(at(0) - 0.8, "Tip to tail"), note(at(1) - 0.6, "More of each,", "or backwards"), note(at(2) - 0.8, "Where can", "you get?")]}><Board><Map2 /><Go to={[2 * far, far]} k={ease(at(0) - 0.4, 0.7)} /><Go from={[2 * far, far]} to={[2 * far - 1, far + 2]} k={ease(at(0) - 1.6, 0.7)} color={paint.plum} />{at(2) > 0.8 && text(110, 130, "?", 66, paint.coral)}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.5], [2.6, 0.95], [4.8, 0.2]]); const a = (k - 0.5) * 4; return <Bench notes={[note(t - 0.6, "Mix two arrows"), note(t - 3, "Which places", "stay empty?")]} at={k} label="Amount of the first"><Map2 small /><Go to={[2 * a, a]} small /><Go from={[2 * a, a]} to={[2 * a - 1, a + 2]} color={paint.plum} small /></Bench>; },
    achieve: achieve("Mix vectors", "Know the span", "Spot a copy"),
  },
  F3: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "Same neurons,", "same moment"), note(at(0) - 3, "Two lab books"), idea(at(1) - 0.2, "One is wrong")]}><Pop t={at(0) - 1.4} x={108} y={178}><Card w={150} h={120} fill="#fff">{text(0, 12, "(4, 2)", 34, paint.tealDark)}</Card></Pop><Pop t={at(0) - 3.2} x={284} y={178}><Card w={150} h={120} fill="#fff">{text(0, 12, "(3, −1)", 34, paint.plum)}</Card></Pop></Beside>,
    principle: ({ at }) => { const slanted = at(1) > 0.5; return <Beside notes={[note(at(0) - 0.8, "Directions", "describe a place"), note(at(1) - 0.6, "New directions,", "new numbers"), note(at(2) - 0.6, "And the place?")]}><Board><Map2 />{slanted ? <><Go to={[3, 3]} k={ease(at(1) - 0.6, 0.7)} color={paint.amber} /><Go from={[3, 3]} to={[4, 2]} k={ease(at(1) - 1.4, 0.6)} color={paint.plum} /></> : <><Go to={[4, 0]} k={ease(at(0) - 0.8, 0.7)} /><Go from={[4, 0]} to={[4, 2]} k={ease(at(0) - 1.6, 0.6)} /></>}<Dot at={[4, 2]} /></Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.1], [4, 0.75]]); return <Bench notes={[note(t - 0.6, "One point,", "two descriptions"), note(t - 3, "Count the steps")]} at={k} label="Along the first"><Map2 small /><Go to={[k * 4, k * 4]} color={paint.amber} small /><Dot at={[4, 2]} small /></Bench>; },
    achieve: achieve("Use a new basis", "Translate back"),
  },
  F4: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Strong input,", "no answer"), note(at(0) - 3, "Weak input,", "big answer"), idea(at(1) - 0.2, "It is broken")]}><Cell x={300} y={178} r={50} name="" color={at(0) > 3.4 ? paint.amber : "#fff"} />{at(0) < 2.6 ? <path d="M60 178 H216" stroke={paint.plum} strokeWidth="26" strokeLinecap="round" /> : <path d="M60 178 H226" stroke={paint.teal} strokeWidth="8" strokeLinecap="round" />}{at(0) > 3.4 && [0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M62 0 H80" transform={`translate(300 178) rotate(${a})`} stroke={paint.coral} strokeWidth="7" strokeLinecap="round" />)}</Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Weights are", "like votes"), note(at(1) - 0.8, "Weights are", "an arrow too"), note(at(2) - 0.8, "What if they", "line up?")]}>{at(1) < 0 ? <><Cell x={80} y={110} name="A" /><Cell x={80} y={250} name="B" /><Cell x={300} y={180} name="" color={paint.amber} r={48} /><path d="M122 122 L250 166" stroke={paint.teal} strokeWidth="20" strokeLinecap="round" /><path d="M122 238 L250 196" stroke={paint.teal} strokeWidth="6" strokeLinecap="round" /></> : <Board><Map2 x="A" y="B" /><Go to={spin(30, 4)} k={ease(at(1) - 0.6, 0.8)} color={paint.plum} />{at(2) > 0 && <Go to={spin(track(at(2), [[0.5, 130], [3, 50]]), 4)} />}</Board>}</Beside>,
    do: ({ t }) => { const a = track(t, [[0.8, 200], [4.8, 60]]); return <Bench notes={[note(t - 0.6, "Turn the input"), note(t - 3, "Watch the", "response")]} at={1 - a / 250} label="Direction"><Map2 small /><Go to={spin(30, 3.6)} color={paint.plum} small /><Go to={spin(a, 3.6)} small /></Bench>; },
    achieve: achieve("Dot product", "Best input", "Silent input"),
  },
  F5: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Two listeners,", "two inputs"), note(at(0) - 3, "Four weights"), idea(at(1) - 0.2, "Only a table to", "look things up")]}><Table x={135} y={114} cells={["2", "0", "1", "3"]} lit={at(0) > 2.6 ? turn(at(0) - 2.6, 4, 0.5) : undefined} /></Beside>,
    principle: ({ at }) => { const goal: M = [[1.2, 0.5], [0.3, 0.9]]; const k = ease(at(1) - 1.2, 1.6); return <Beside notes={[note(at(0) - 1, "Arrow in,", "arrow out"), note(at(1) - 1, "A whole picture", "moves"), note(at(2) - 0.8, "Which numbers", "do what?")]}><Board><Map2 />{at(1) < 0 ? <><Go to={[3, 1]} color="#8b97a1" k={ease(at(0) - 0.4)} /><Go to={through(goal, [3, 1])} k={ease(at(0) - 1.8, 0.7)} /></> : <><F faint /><F m={between(still, goal, k)} /></>}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.5], [2.6, 0.9], [4.8, 0.55]]); return <Bench notes={[note(t - 0.6, "Set four", "numbers"), note(t - 3, "Stretch, flip,", "turn")]} at={k} label="Top left"><g transform="translate(0 40)"><Map2 small /></g><g transform="translate(0 40)"><F faint small /><F m={[[(k - 0.25) * 3, 0], [0, 1]]} small /></g></Bench>; },
    achieve: achieve("Table × arrow", "Read its columns", "Foresee the move"),
  },
  F6: {
    puzzle: ({ at }) => { const s = ease(at(0) - 1, 1.2); return <Beside notes={[note(at(0) - 0.8, "Two tables", "swapped"), note(at(0) - 3, "Other results"), idea(at(1) - 0.2, "3 × 5 = 5 × 3")]}>{["one", "two"].map((n, i) => <g key={n} transform={`translate(${108 + (i ? 1 - s : s) * 180} ${178 + (i ? 1 : -1) * Math.sin(s * Math.PI) * 60})`}><Card w={140} h={100} fill={i ? paint.amber : paint.mint}>{text(0, 10, n, 30)}</Card></g>)}</Beside>; },
    principle: ({ at }) => { const m = at(1) > 0 ? ease(at(1) - 0.8, 1) : 0; const first = between(still, mirror, ease(at(0) - 0.8, 1)); const now = rot(90 * m); const both: M = [[now[0][0] * first[0][0] + now[0][1] * first[1][0], now[0][0] * first[0][1] + now[0][1] * first[1][1]], [now[1][0] * first[0][0] + now[1][1] * first[1][0], now[1][0] * first[0][1] + now[1][1] * first[1][1]]]; return <Beside notes={[note(at(0) - 0.8, "First move"), note(at(1) - 0.8, "Second move,", "on the result"), note(at(2) - 0.6, "Who goes first?")]}><Board><Map2 /><F faint /><F m={both} /></Board></Beside>; },
    do: ({ t }) => <Beside notes={[note(t - 0.6, "Put two moves", "in a row"), note(t - 3, "Then swap them")]}>{["mirror", "turn"].map((n, i) => { const up = (turn(t - 2.6, 2, 1.6) + i) % 2; return <g key={n} transform={`translate(198 ${116 + (t > 3.4 ? 1 - up : i) * 120})`}><Card w={220} h={80} fill={i ? paint.amber : paint.mint}>{text(0, 9, n, 30)}</Card></g>; })}</Beside>,
    achieve: achieve("Table × table", "Mind the order"),
  },
  F7: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "Known: weights", "and answers"), note(at(0) - 3.2, "Wanted: inputs"), idea(at(1) - 0.2, "Always works", "backwards")]}><Pop t={1} x={76} y={178}><Card w={92} h={92} fill="#fff">{text(0, 22, "?", 64, paint.coral)}</Card></Pop><Table x={150} y={116} cells={["2", "1", "1", "3"]} /><Pop t={1} x={342} y={178}><Card w={70} h={92} fill={paint.mint}>{text(0, -8, "5", 30)}{text(0, 30, "10", 30)}</Card></Pop></Beside>,
    principle: ({ at }) => { const flat = at(1) > 0 ? ease(at(1) - 0.6, 1.4) : 0; const grow = at(1) > 0 ? 0 : Math.sin(Math.min(Math.PI, Math.max(0, at(0) - 0.6) * 1.1)); const m = between(between(still, [[1.5, 0], [0, 1.4]], grow), [[1, 0.5], [0.5, 0.25]], flat); return <Beside notes={[note(at(0) - 0.8, "Stretched: shrink", "it back"), note(at(1) - 1, "Squashed onto", "one line"), note(at(2) - 0.8, "Can you", "unfold it?")]}><Board><Map2 /><F faint /><F m={m} /></Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.5], [2.6, 0.85], [4.8, 0.2]]); return <Bench notes={[note(t - 0.6, "Change the table"), note(t - 3, "Watch the area")]} at={k} label="Bottom right"><g transform="translate(0 40)"><Map2 small /><path d={`M200 126 h62 v${-k * 124} h-62 Z`} fill={paint.amber} stroke={paint.ink} strokeWidth="4" /></g></Bench>; },
    achieve: achieve("Determinant", "Can it be undone?", "Find the inputs"),
  },
  F8: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "Both knobs", "turned"), note(at(0) - 2.6, "Both neurons:", "no change"), idea(at(1) - 0.2, "Nothing happened")]}>{[110, 250].map((y, i) => <g key={y}><circle cx="96" cy={y} r="38" fill={paint.ink} stroke="none" /><path d="M0 0 V-28" transform={`translate(96 ${y}) rotate(${(i ? -1 : 1) * 70 * ease(at(0) - 0.6, 1.4)})`} stroke={paint.coral} strokeWidth="9" strokeLinecap="round" /><path d={`M144 ${y} L240 110 M144 ${y} L240 250`} stroke="#9aa9a6" strokeWidth="6" /><Cell x={290} y={y} name={i ? "8" : "4"} color={paint.mint} r={40} /></g>)}</Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "A witness who", "repeats"), note(at(1) - 0.6, "Same story,", "only louder"), note(at(2) - 0.8, "What do both", "miss?")]}><Board><Map2 /><Go to={[2, 1]} k={ease(at(0) - 0.4)} /><g transform="translate(5 -9)"><Go to={at(1) > 0 ? [mix(2, 4, ease(at(1) - 0.6, 1)), mix(1, 2, ease(at(1) - 0.6, 1))] : [2, 1]} k={ease(at(0) - 1.8)} color={paint.plum} /></g>{at(2) > 0.6 && <><Go to={[-1.4, 2.8]} k={ease(at(2) - 0.8, 0.8)} color={paint.coral} />{text(130, 112, "?", 44, paint.coral)}</>}</Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.2], [4.8, 0.75]]); return <Bench notes={[note(t - 0.6, "Hide a change"), note(t - 3, "Then fix the gap")]} at={k} label="Input B"><Map2 small />{[-3, -2, -1, 0, 1, 2, 3].map((i) => <Dot key={i} at={[i, i]} small color="#b8c4ca" />)}<Dot at={[k * 5 - 2.5, k * 5 - 2.5]} small /></Bench>; },
    achieve: achieve("Count the rank", "Find what is lost"),
  },
  F9: {
    puzzle: ({ at }) => { const m: M = [[2, 1], [1, 2]]; const k = ease(at(0) - 1.2, 1.4) * 0.45; return <Beside notes={[note(at(0) - 1, "Arrows change", "direction"), note(at(0) - 3.4, "One keeps", "its line"), idea(at(1) - 0.2, "That was luck")]}><Board><Map2 />{[5, 45, 90, 160].map((a) => { const w = through(between(still, m, k), spin(a, 2)); return <Go key={a} to={w} color={a === 45 && at(0) > 3 ? paint.coral : paint.teal} />; })}</Board></Beside>; },
    principle: ({ at }) => { const s = 1 + 0.45 * ease(at(0) - 0.8, 1.4); return <Beside notes={[note(at(0) - 0.8, "Pull a", "rubber sheet"), note(at(1) - 0.6, "Along the pull:", "only longer"), note(at(2) - 0.8, "Which lines", "stay?")]}><g transform={`translate(198 178) scale(${s} ${1 / Math.sqrt(s)})`}><rect x="-110" y="-80" width="220" height="160" rx="10" fill={paint.rose} stroke={paint.ink} strokeWidth="4" />{at(1) < 0.4 && <path d="M-70 50 L60 -54" stroke={paint.ink} strokeWidth="7" strokeLinecap="round" />}{at(1) > 0.4 && <path d="M-84 0 H84" stroke={paint.coral} strokeWidth="9" strokeLinecap="round" />}{at(2) > 1 && text(40, -24, "?", 50, paint.ink)}</g></Beside>; },
    do: ({ t }) => { const a = track(t, [[0.8, 0], [4.8, 80]]); return <Bench notes={[note(t - 0.6, "Turn the arrow"), note(t - 3, "Does it keep", "its line?")]} at={a / 110} label="Direction"><Map2 small /><Go to={through([[1.3, 0.7], [0.7, 1.3]], spin(a, 2.2))} color={paint.plum} small /><Go to={spin(a, 2.2)} small /></Bench>; },
    achieve: achieve("Spot eigenvectors", "Read eigenvalues"),
  },
  F10: {
    puzzle: ({ at, t }) => <Beside notes={[note(at(0) - 0.8, "A talks to B,", "B talks to A"), note(at(0) - 3, "How will it end?"), idea(at(1) - 0.2, "10,000 steps!")]}><Loop t={t} /></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "Same table,", "every step"), note(at(1) - 0.8, "Above 1:", "it explodes"), note(at(2) - 0.8, "Below 1:", "it fades")]}>{at(1) < 0 ? <Loop t={at(0)} /> : <Board>{Array.from({ length: 9 }, (_, i) => { const up = at(2) < 0; const h = up ? 18 * 1.32 ** i : 176 * 0.72 ** i; const shown = up ? at(1) * 2.4 : at(2) * 2.4; return i < shown && <rect key={i} x={58 + i * 32} y={264 - h} width="26" height={h} fill={up ? paint.coral : paint.teal} stroke="none" />; })}<path d="M50 264 H352" stroke={paint.ink} strokeWidth="4" strokeLinecap="round" /></Board>}</Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.85], [4.8, 0.3]]); return <Bench notes={[note(t - 0.6, "Set the links"), note(t - 3, "Steer the ending")]} at={k} label="A to B"><Curve f={wobble((k - 0.55) * 5)} {...low} /></Bench>; },
    achieve: achieve("Grow or fade?", "Taking turns?", "Know it early"),
  },
};
