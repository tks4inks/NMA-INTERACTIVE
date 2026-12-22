import type { Scene } from "../engine/schema";
import { achieve, Arrow, Bench, Beside, Board, Curve, ease, Knob, low, paint, Pop, spot, text, Touch, turn } from "./kit";
import { track } from "./motion";
import { Card } from "./props";
import { idea, note, type Draw } from "./stage";

const bump = (u: number) => 0.08 + 0.85 * Math.exp(-(((u - 0.42) / 0.15) ** 2) / 2);
const square = (u: number) => u * u;
const wave = (u: number) => 0.55 + 0.35 * Math.sin(u * 7);
const rate = (u: number) => 0.52 + 0.36 * Math.sin(u * 2 * Math.PI);
const grow = (u: number, start = 0.12) => start * Math.exp(2 * u);
const settle = (tau: number, goal = 0.8) => (u: number) => goal * (1 - Math.exp(-u / tau));
const swirl = (n: number, fade = 0.07) => Array.from({ length: n }, (_, i) => { const a = i * 0.16; const r = 88 * Math.exp(-fade * a); return `${200 + r * Math.cos(a)} ${176 - r * Math.sin(a)}`; });
const at2 = (n: number, fade?: number) => swirl(Math.max(1, n), fade).at(-1)!.split(" ").map(Number) as [number, number];

/** Slices under a curve. */
const Slices = ({ f, n, shown = n, small }: { f: (u: number) => number; n: number; shown?: number; small?: boolean }) => <>{Array.from({ length: n }, (_, i) => {
  if (i >= shown) return null;
  const [x, y] = spot(i / n, f(i / n), small);
  return <rect key={i} x={x} y={y} width={296 / n - 2} height={(small ? 200 : 262) - y} fill={paint.amber} stroke="none" />;
})}</>;
const Steps = ({ n, over = 0 }: { n: number; over?: number }) => {
  const points = Array.from({ length: 7 }, (_, i) => [i / 6, 0.42 + (over ? 0.1 * (-1.35) ** i : 0.42 * 0.5 ** i)] as const).slice(0, n + 1);
  return <><polyline points={points.map(([u, v]) => spot(u, v).join(" ")).join(" ")} fill="none" stroke={paint.coral} strokeWidth="5" strokeLinejoin="round" />{points.map(([u, v], i) => <circle key={i} cx={spot(u, v)[0]} cy={spot(u, v)[1]} r="7" fill={paint.coral} stroke="none" />)}</>;
};
const Group = ({ x, name, lit, color }: { x: number; name: string; lit: number; color: string }) => <><circle cx={x} cy="180" r={46 + lit * 10} fill={color} opacity={0.35 + lit * 0.65} stroke="none" />{text(x, 188, name, 26)}</>;

export const drawingsE: Record<string, Record<Scene["kind"], Draw>> = {
  E1: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 1, "Voltage, up", "and down"), idea(at(1) - 0.2, "Most happens", "at the peak")]}><Board><Curve f={bump} k={at(0) / 3} />{at(1) > 0 && <Pop t={at(1)} x={spot(0.42, 0.93)[0]} y={spot(0.42, 0.93)[1]}><circle r="13" fill={paint.coral} stroke="#fff" strokeWidth="4" /></Pop>}</Board></Beside>,
    principle: ({ at }) => {
      const u = at(2) > 0 ? track(at(2), [[0.4, 0.3], [2.2, 0.4]]) : track(at(1), [[0.5, 0.12], [3.5, 0.3]]);
      return <Beside notes={[note(at(0) - 1, "High is", "not steep"), note(at(1) - 0.8, "Slope: gain", "per step"), note(at(2) - 0.8, "And at the top?")]}><Board><Curve f={bump} />{at(1) > 0 ? <Touch f={bump} u={u} /> : <><Arrow from={[spot(0.42, 0)[0], 256]} to={[spot(0.42, 0)[0], 110]} k={ease(at(0) - 0.6, 0.8)} /><Arrow from={[spot(0.16, 0.1)[0], 220]} to={[spot(0.29, 0.6)[0], 146]} k={ease(at(0) - 2.4, 0.8)} color={paint.coral} /></>}</Board></Beside>;
    },
    do: ({ t }) => { const k = track(t, [[0.8, 0.08], [4.6, 0.8]]); return <Bench notes={[note(t - 0.6, "Slide the time"), note(t - 3, "Read the slope")]} at={k} label="Time"><Curve f={bump} {...low} /><Touch f={bump} u={k} small /></Bench>; },
    achieve: achieve("Read a slope", "Rising or falling?", "Name a derivative"),
  },
  E2: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "One slope for", "every place?"), idea(at(1) - 0.2, "Slope = height")]}><Board><Curve f={square} />{[0.2, 0.4, 0.6, 0.8].map((u, i) => at(0) > 0.6 + i * 0.8 && <Touch key={u} f={square} u={u} reach={0.09} />)}</Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 1, "Slope 4 here"), note(at(1) - 0.8, "Steeper there"), note(at(2) - 1, "A pattern makes", "a short rule")]}><Board><Curve f={square} /><Touch f={square} u={at(1) > 0 ? track(at(1), [[0.3, 0.4], [2.2, 0.8]]) : 0.4} />{at(1) < 0 && text(130, 196, "4", 40, paint.coral)}{at(1) > 1.6 && at(2) < 1 && text(210, 140, "?", 60, paint.coral)}{at(2) > 1 && <Pop t={at(2) - 1} x={150} y={96}><Card w={150} h={52} fill={paint.amber}>{text(0, 9, "one rule", 26)}</Card></Pop>}</Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [3.4, 0.75], [4.6, 0.55]]); return <Bench notes={[note(t - 0.6, "Tilt the line"), note(t - 3, "Hunt for", "the rule")]} at={k} label="Your slope"><Curve f={square} {...low} /><Touch f={square} u={0.6} small tilt={k * 2.2} /></Bench>; },
    achieve: achieve("Power rule", "Product rule", "Chain rule"),
  },
  E3: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Recorded data,", "no formula"), idea(at(1) - 0.2, "The tiniest step", "is the best")]}><Board>{Array.from({ length: 24 }, (_, i) => at(0) * 9 > i && <circle key={i} cx={spot(i / 23, wave(i / 23))[0]} cy={spot(i / 23, wave(i / 23))[1]} r="6" fill={paint.teal} stroke="none" />)}<Curve f={wave} k={0} /></Board></Beside>,
    principle: ({ at }) => {
      const f = (u: number) => 0.2 + 0.7 * u * u;
      const w = at(2) > 0 ? track(at(2), [[0.5, 0.45], [4, 0.03]]) : 0.45;
      const [[x1, y1], [x2, y2]] = [spot(0.4, f(0.4)), spot(0.4 + w, f(0.4 + w))];
      return <Beside notes={[note(at(0) - 1, "Two heights"), note(at(1) - 0.4, "Difference ÷", "step"), note(at(2) - 1, "Rounding bites", "tiny differences")]}><Board><Curve f={f} />{at(0) > 1 && <><circle cx={x1} cy={y1} r="10" fill={paint.coral} stroke="none" /><circle cx={x2} cy={y2} r="10" fill={paint.coral} stroke="none" /></>}{at(1) > 0 && <><path d={`M${x1} ${y1} H${x2}`} stroke={paint.plum} strokeWidth="6" strokeLinecap="round" /><path d={`M${x2} ${y1} V${y2}`} stroke={paint.amber} strokeWidth="6" strokeLinecap="round" />{w > 0.3 && text((x1 + x2) / 2, y1 + 28, "step", 22, paint.plum)}</>}</Board></Beside>;
    },
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.8, 0.9]]); const digits = "0.540302305".split("").map((c, i) => (i < 3 + turn(t, 4, 1.1) ? c : "?")).join(""); return <Bench notes={[note(t - 0.6, "Shrink the step"), note(t - 3, "Count the", "right digits")]} at={k} label="Smaller step"><g>{text(198, 142, digits, 44)}</g></Bench>; },
    achieve: achieve("Measure slopes", "Pick a good step"),
  },
  E4: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "The rate", "was saved"), note(at(0) - 3.4, "How many spikes?"), idea(at(1) - 0.2, "The total is lost")]}><Board><Curve f={rate} k={at(0) / 2.4} />{at(0) > 3.4 && text(200, 236, "?", 70, paint.coral)}</Board></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "A short slice:", "steady rate"), note(at(1) - 0.8, "Rate × time", "= spikes"), note(at(2) - 0.8, "Thick or thin?")]}><Board><Slices f={rate} n={at(2) > 2.4 ? 24 : 8} shown={at(2) > 0 ? 24 : at(1) > 0 ? 1 + at(1) * 2.4 : 1} /><Curve f={rate} /></Board></Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.8, 0.7]]); return <Bench notes={[note(t - 0.6, "Choose the", "slices"), note(t - 3, "Compare with", "the truth")]} at={k} label="Slices"><Slices f={rate} n={Math.round(3 + k * 30)} small /><Curve f={rate} {...low} /></Bench>; },
    achieve: achieve("Add up slices", "Find a total", "Name an integral"),
  },
  E5: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Both turned up", "together"), note(at(0) - 3, "Rate: hardly", "changed"), idea(at(1) - 0.2, "Go does almost", "nothing")]}><Knob x={78} y={120} at={track(at(0), [[0.6, 0.2], [2.4, 0.8]])} label="Go" /><Knob x={78} y={230} at={track(at(0), [[0.6, 0.2], [2.4, 0.8]])} label="Stop" /></Beside>,
    principle: ({ at }) => <Beside notes={[note(at(0) - 1, "Two changes,", "one result"), note(at(1) - 0.8, "Move one,", "hold the other"), note(at(2) - 1, "A slope for", "each knob")]}><Knob x={78} y={120} at={at(1) > 0 ? track(at(1), [[0.5, 0.3], [2.4, 0.7]]) : 0.3 + 0.25 * Math.sin(Math.max(0, at(0)) * 2)} label="Go" /><g opacity={at(1) > 0 ? 0.45 : 1}><Knob x={78} y={230} at={at(1) > 0 ? 0.3 : 0.3 + 0.25 * Math.sin(Math.max(0, at(0)) * 2)} label="Stop" /></g>{at(1) > 0.6 && <Pop t={at(1) - 0.6} x={198} y={300}><Card w={150} h={44} fill={paint.amber}>{text(0, 8, "held still", 23)}</Card></Pop>}</Beside>,
    do: ({ t }) => { const k = track(t, [[0.8, 0.05], [4.8, 0.85]]); const s = (u: number) => 0.05 + 0.85 / (1 + Math.exp(-11 * (u - 0.45))); return <Bench notes={[note(t - 0.6, "Turn one knob"), note(t - 3, "Where does it", "matter most?")]} at={k} label="Go messages"><Curve f={s} {...low} /><circle cx={spot(k, s(k), true)[0]} cy={spot(k, s(k), true)[1]} r="11" fill={paint.coral} stroke="#fff" strokeWidth="4" /></Bench>; },
    achieve: achieve("Hold one still", "Read both slopes", "Find the gain"),
  },
  E6: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 1, "Each day: a tenth", "is added"), idea(at(1) - 0.2, "Day ten is", "a mystery")]}>{Array.from({ length: Math.min(40, Math.floor(8 * Math.exp(Math.max(0, at(0)) * 0.3))) }, (_, i) => <circle key={i} cx={52 + (i % 8) * 42} cy={90 + Math.floor(i / 8) * 42} r="15" fill={paint.mint} stroke={paint.tealDark} strokeWidth="4" />)}</Beside>,
    principle: ({ at }) => { const n = at(1) > 0 ? 1 + turn(at(1) - 0.6, 7, 0.55) : 1; return <Beside notes={[note(at(0) - 0.8, "Size gives", "the change"), note(at(1) - 0.8, "Add it, and", "do it again"), note(at(2) - 0.6, "Another start?")]}><Board>{Array.from({ length: n + 1 }, (_, i) => { const v = grow(i / 8); const [x, y] = spot(i / 8, v); const prev = spot(0, i ? grow((i - 1) / 8) : 0)[1]; return <g key={i} stroke="none"><rect x={x + 4} y={y} width="28" height={262 - y} fill={paint.teal} />{i > 0 && <rect x={x + 4} y={y} width="28" height={prev - y} fill={paint.amber} />}</g>; })}<Curve f={grow} k={0} />{at(2) > 0.4 && [0.05, 0.09].map((s) => <Curve key={s} f={(u) => grow(u, s)} k={at(2)} axes={false} color={paint.plum} />)}</Board></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.9], [4.8, 0.15]]); const a = (k - 0.5) * 3; return <Bench notes={[note(t - 0.6, "Set the rule"), note(t - 3, "See the", "whole path")]} at={k} label="Rule"><Curve f={(u) => Math.min(1, 0.4 * Math.exp(a * u))} {...low} /></Bench>; },
    achieve: achieve("Read it aloud", "Sketch the path", "Find where it rests"),
  },
  E7: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Same push"), note(at(0) - 2.4, "One quick,", "one slow"), idea(at(1) - 0.2, "Slow needs a", "stronger push")]}><Board><Curve f={settle(0.06)} k={(at(0) - 1.4) / 3} /><Curve f={settle(0.3)} k={(at(0) - 1.4) / 3} axes={false} color={paint.plum} /></Board></Beside>,
    principle: ({ at }) => { const h = 110 * (1 - Math.exp(-Math.max(0, at(0) - 0.5) * 0.7)); return <Beside notes={[note(at(0) - 1, "A leaky bucket"), note(at(1) - 0.6, "Push, and", "speed of the leak"), note(at(2) - 0.8, "Which one", "sets what?")]}>
      <path d="M96 78 H190 V104" stroke="#7b8794" strokeWidth="20" fill="none" strokeLinejoin="round" /><path d={`M190 112 V${268 - h}`} stroke={paint.sky} strokeWidth="12" strokeLinecap="round" />
      <path d={`M${124 - h * 0.1} ${270 - h} L124 270 H256 L${256 + h * 0.1} ${270 - h} Z`} fill={paint.sky} stroke="none" /><path d="M108 140 L124 272 H256 L272 140" stroke={paint.ink} strokeWidth="7" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M190 276 V${280 + 34 * ease(at(0) - 1)}`} stroke={paint.sky} strokeWidth={3 + h / 22} strokeLinecap="round" />
      {at(1) > 0.4 && text(300, 90, "push", 25, paint.plum)}{at(1) > 1.6 && text(300, 304, "leak", 25, paint.plum)}</Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0.1], [4.8, 0.75]]); return <Bench notes={[note(t - 0.6, "Set the push"), note(t - 3, "Set the time", "constant")]} at={k} label="Time constant"><Curve f={settle(0.04 + k * 0.4)} {...low} /></Bench>; },
    achieve: achieve("Where it settles", "How fast", "What it remembers"),
  },
  E8: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.8, "Small steps,", "many sums"), idea(at(1) - 0.2, "Giant steps,", "done early!")]}><Board><Curve f={(u) => 0.84 * Math.exp(-3 * u)} />{Array.from({ length: 25 }, (_, i) => at(0) * 7 > i && <circle key={i} cx={spot(i / 24, 0)[0]} cy={spot(0, 0.84 * Math.exp(-3 * (i / 24)))[1]} r="6" fill={paint.coral} stroke="none" />)}</Board></Beside>,
    principle: ({ at }) => { const f = (u: number) => 0.9 * Math.exp(-3 * u); const long = at(2) > 0 ? track(at(2), [[0.4, 0.2], [3, 0.34]]) : 0.2; const [a, b] = [spot(0, 0.9), spot(long, 0.9 - 2.7 * long)]; return <Beside notes={[note(at(0) - 0.8, "Look, then", "go straight"), note(at(1) - 0.4, "The true path", "bends"), note(at(2) - 0.8, "Longer step,", "older slope")]}><Board><Curve f={f} k={at(1) > 0 ? 1 : 0} /><Arrow from={a} to={b} k={ease(at(0) - 0.8, 1)} color={paint.coral} /><circle cx={a[0]} cy={a[1]} r="9" fill={paint.coral} stroke="none" />{at(1) > 0.8 && <path d={`M${b[0]} ${b[1]} V${spot(0, f(long))[1]}`} stroke={paint.plum} strokeWidth="6" strokeDasharray="8 8" />}</Board></Beside>; },
    do: ({ t }) => <Bench notes={[note(t - 0.6, "Stretch the step"), note(t - 3, "Watch what", "breaks")]} at={track(t, [[0.8, 0.1], [4.8, 0.85]])} label="Step"><g transform="translate(0 -42)"><Steps n={turn(t - 0.6, 7, 0.55)} over={1} /></g></Bench>,
    achieve: achieve("Step a rule", "Choose the step", "Spot a bad one"),
  },
  E9: {
    puzzle: ({ at }) => <Beside notes={[note(at(0) - 0.6, "One kick"), note(at(0) - 2, "Up, down,", "and up again"), idea(at(1) - 0.2, "One side wins")]}><Board><Curve f={(u) => 0.45 + 0.42 * Math.exp(-1.6 * u) * Math.sin(u * 15)} k={(at(0) - 0.4) / 3.6} />{at(0) > 0.4 && <Arrow from={[70, 96]} to={[60, 150]} color={paint.coral} />}</Board></Beside>,
    principle: ({ at }) => { if (at(2) > 0) { const n = 1 + Math.floor(Math.max(0, at(2) - 0.8) * 3); const [x, y] = at2(n); return <Beside notes={[note(1, "Go wakes stop"), note(1, "Stop calms go"), note(at(2) - 0.8, "Both on", "one map")]}><Board><path d="M80 176 H330 M200 74 V290" stroke="#c9d3d8" strokeWidth="4" />{text(306, 200, "go", 22)}{text(232, 88, "stop", 22)}<polyline points={swirl(n).join(" ")} fill="none" stroke={paint.teal} strokeWidth="6" /><circle cx={x} cy={y} r="11" fill={paint.coral} stroke="#fff" strokeWidth="4" /></Board></Beside>; }
      const second = at(1) > 0; return <Beside notes={[note(at(0) - 0.8, "Go wakes stop"), note(at(1) - 0.6, "Stop calms go")]}><Group x={100} name="go" color={paint.mint} lit={second ? 1 - ease(at(1) - 0.8, 1) : 1} /><Group x={296} name="stop" color={paint.rose} lit={second ? 1 : ease(at(0) - 0.8, 1)} /><Arrow from={[150, 130]} to={[246, 130]} k={ease(at(0) - 0.4, 0.8)} color={paint.teal} /><Arrow from={[246, 236]} to={[150, 236]} k={ease(at(1) - 0.3, 0.8)} color={paint.coral} /></Beside>; },
    do: ({ t }) => { const k = track(t, [[0.8, 0], [4.8, 0.6]]); const n = 1 + Math.floor(Math.max(0, t - 1) * 12); return <Bench notes={[note(t - 0.6, "Set the link"), note(t - 3, "Trace the path")]} at={k} label="Link"><g transform="translate(60 5) scale(0.7)"><path d="M80 176 H330 M200 74 V290" stroke="#c9d3d8" strokeWidth="4" /><polyline points={swirl(Math.min(n, 14)).join(" ")} fill="none" stroke={paint.teal} strokeWidth="7" /></g>{n > 14 && text(330, 90, "?", 60, paint.coral)}</Bench>; },
    achieve: achieve("Step two rules", "Draw their path", "Spot a rhythm"),
  },
};
