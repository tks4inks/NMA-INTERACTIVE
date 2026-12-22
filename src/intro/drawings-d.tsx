import type { Scene } from "../engine/schema";
import { Arrow, Beside, Board, Cells, Columns, Knob, Rows, achieve, ease, mix, paint, Pop, turn } from "./kit";
import { track } from "./motion";
import { Card, Label } from "./props";
import { idea, note, type Draw } from "./stage";

const text = (x: number, y: number, words: string, size = 24, color: string = paint.ink) => <Label x={x} y={y} size={size} bold color={color}>{words}</Label>;

/** A bell curve standing on a line at y, filled between two places. Widths are in picture units. */
export function Bell({ x, y, sd, high, k = 1, from, to, color = paint.teal }: { x: number; y: number; sd: number; high: number; k?: number; from?: number; to?: number; color?: string }) {
  const at = (u: number) => `${x + u} ${y - high * k * Math.exp((-u * u) / (2 * sd * sd))}`;
  const line = (a: number, b: number) => Array.from({ length: 41 }, (_, i) => at(a + ((b - a) * i) / 40)).join(" L");
  return (
    <g strokeLinecap="round">
      {from !== undefined && to !== undefined && to > from && <path d={`M${x + from} ${y} L${line(from, to)} L${x + to} ${y} Z`} fill={paint.amber} stroke="none" />}
      <path d={`M${line(-3.2 * sd, 3.2 * sd)}`} fill="none" stroke={color} strokeWidth="6" />
    </g>
  );
}
const base = (y = 260) => <path d={`M40 ${y} H360`} stroke={paint.ink} strokeWidth="4" strokeLinecap="round" />;
const Dots = ({ at, y = 238, shown = 99 }: { at: number[]; y?: number; shown?: number }) => <>{at.map((x, i) => i < shown && <circle key={i} cx={x} cy={y} r="11" fill={i === at.length - 1 ? paint.coral : paint.teal} stroke="none" />)}</>;
const Mark = ({ x, name, y = 260, color = paint.plum }: { x: number; name: string; y?: number; color?: string }) => <><path d={`M${x} 118 V${y}`} stroke={color} strokeWidth="5" strokeDasharray="8 8" />{text(x, 106, name, 22, color)}</>;
const walkers = Array.from({ length: 5 }, (_, w) => Array.from({ length: 22 }).reduce<number[]>((p, _u, i) => [...p, p.at(-1)! + (Math.sin(w * 12.9 + i * 78.2) > 0 ? 1 : -1)], [0]));
const Walk = ({ w, k, color }: { w: number; k: number; color: string }) => {
  const p = walkers[w]!;
  return <polyline points={p.slice(0, 1 + Math.floor(k * 22)).map((v, i) => `${46 + i * 14} ${180 - v * 13}`).join(" ")} fill="none" stroke={color} strokeWidth="4" strokeLinejoin="round" />;
};
/** Neurons as a block of dots, ten across. */
const Crowd = ({ lit, count = 60, x = 40, y = 70 }: { lit: (i: number) => string; count?: number; x?: number; y?: number }) => <>{Array.from({ length: count }, (_, i) => <circle key={i} cx={x + (i % 10) * 35} cy={y + Math.floor(i / 10) * 35} r="12" fill={lit(i)} stroke="none" />)}</>;
const State = ({ x, name, lit, y = 180 }: { x: number; name: string; lit: boolean; y?: number }) => <><circle cx={x} cy={y} r="54" fill={lit ? paint.amber : "#fff"} stroke={paint.ink} strokeWidth="4" />{text(x, y + 8, name, 24)}</>;
const levels = [4, 6, 5, 5, 4, 6, 5, 5];
const lumps = [2, 0, 4, 1, 3, 0, 5, 1];

export const drawingsD: Record<string, Record<Scene["kind"], Draw>> = {
  D1: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Four short waits,", "one long"), note(at(0) - 5, "Average: 16"), idea(at(1) - 0.2, "Always typical")]}>
        {base()}<Dots at={[62, 74, 86, 98, 344]} shown={at(0) * 2.2} />{at(0) > 4.6 && <Mark x={150} name="average" />}
      </Beside>
    ),
    principle: ({ at }) => {
      const far = track(at(0), [[1.4, 200], [3, 330]]);
      const mean = (90 + 120 + 150 + 180 + far) / 5;
      return (
        <Beside notes={[note(at(0) - 1.4, "Mean: every", "value pulls"), note(at(1) - 0.8, "Median: the", "one in the middle"), note(at(2) - 0.8, "Spread: distance", "from the mean")]}>
          {base()}<Dots at={[90, 120, 150, 180, far]} />
          {at(1) < 0 || at(2) > 0 ? <Mark x={mean} name="mean" /> : <Mark x={150} name="median" color={paint.tealDark} />}
          {at(2) > 0.6 && [90, 120, 150, 180, far].map((x, i) => <path key={i} d={`M${mean} ${280 + i * 11} H${mix(mean, x, ease(at(2) - 0.6 - i * 0.15, 0.6))}`} stroke={paint.amber} strokeWidth="7" strokeLinecap="round" />)}
        </Beside>
      );
    },
    do: ({ t }) => {
      const k = track(t, [[0.8, 0.1], [3, 0.95], [4, 0.95], [5.4, 0.4]]);
      return <Beside notes={[note(t - 0.6, "Drag the", "last wait"), note(t - 3, "Which numbers", "follow it?")]}>{base(180)}<Dots at={[62, 80, 98, 116, 80 + k * 250]} y={158} /><Knob x={78} y={280} at={k} label="Last wait" /></Beside>;
    },
    achieve: achieve("Find the middle", "Measure the spread", "Mean or median?"),
  },
  D2: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "Same chance", "for every box"), note(at(0) - 4, "Some stay empty"), idea(at(1) - 0.2, "Fair means", "equal results")]}>
        <Board><Columns x={64} y={262} w={290} h={170} heights={lumps.map((v) => v / 5)} grow={ease(at(0) - 1, 2)} side="Draws" bottom="Box" /></Board>
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1, "One draw:", "a surprise"), note(at(1) - 1, "Many draws:", "a shape"), note(at(2) - 0.8, "And only a few?")]}>
        <Board>
          {at(1) < 0.6 ? <Pop t={at(0) - 0.4} x={198} y={176}><rect x="-52" y="-52" width="104" height="104" rx="16" fill={paint.amber} stroke="none" />{text(0, 20, at(0) < 2.4 ? "?" : "4", 58)}</Pop>
            : <Columns x={64} y={262} w={290} h={170} heights={levels.map((v, i) => (at(2) > 0.6 ? 0 : v + Math.sin(i) * 0.3) / 7)} grow={ease(at(1) - 0.6, 1.6)} side="Draws" bottom="Box" />}
          {at(2) > 0.6 && text(212, 190, "?", 90, paint.coral)}
        </Board>
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "From 20 draws", "to 5000"), note(t - 3, "Look for", "the shape")]}>
        <Board y={24} h={206}><Columns x={64} y={192} w={290} h={130} heights={lumps.map((v, i) => (v * 0.13 + 0.1) * (1 + Math.sin(turn(t, 9, 0.7) * 3 + i * 2) * 0.35))} bottom="Box" /></Board>
        <Knob x={78} y={296} at={track(t, [[0.8, 0], [5, 0.6]])} label="Draws" />
      </Beside>
    ),
    achieve: achieve("Make chance", "Read its shape", "Expect some luck"),
  },
  D3: {
    puzzle: ({ at }) => {
      const p = walkers[0]![turn(at(0) - 0.8, 9, 0.6)]!;
      return (
        <Beside notes={[note(at(0) - 0.8, "Left or right,", "by coin toss"), idea(at(1) - 0.2, "They cancel out,", "so no progress")]}>
          <path d="M30 220 H366" stroke={paint.ink} strokeWidth="6" strokeLinecap="round" />
          <path d="M198 206 V234" stroke={paint.plum} strokeWidth="5" />{text(198, 262, "start", 22, paint.plum)}
          <Pop t={1} x={198 + p * 34} y={196}><ellipse rx="26" ry="16" fill={"#8b97a1"} stroke="none" /><circle cx="22" cy="-6" r="10" fill={"#8b97a1"} stroke="none" /><path d="M-24 2 Q-46 -10 -50 8" stroke={"#8b97a1"} strokeWidth="4" fill="none" /></Pop>
          <Arrow from={[180, 130]} to={[110, 130]} color={paint.amber} /><Arrow from={[216, 130]} to={[286, 130]} color={paint.teal} />
        </Beside>
      );
    },
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.8, "Chance added", "to chance"), note(at(1) - 0.6, "The crowd", "balances"), note(at(2) - 0.8, "And one walker?")]}>
        <Board><path d="M46 180 H362" stroke={paint.plum} strokeWidth="3" strokeDasharray="8 8" />
          {at(2) > 0 ? <Walk w={2} k={0.45} color={paint.coral} /> : <>{at(1) > 0 && [1, 2, 3, 4].map((w) => <Walk key={w} w={w} k={Math.min(0.5, at(1) / 3)} color={[paint.amber, paint.coral, paint.violet, paint.mint][w - 1]!} />)}<Walk w={0} k={at(1) > 0 ? 0.5 : at(0) / 8} color={paint.teal} /></>}
          {at(2) > 1 && text(270, 150, "?", 70, paint.coral)}</Board>
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Set how many", "steps"), note(t - 3, "Measure the", "spread")]}>
        <Board y={24} h={206}><path d="M46 126 H362" stroke={paint.plum} strokeWidth="3" strokeDasharray="8 8" />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={198 + Math.sin(i * 5.1) * 16 * Math.min(3, t * 0.7)} cy={76 + i * 9} r="8" fill={paint.teal} stroke="none" />)}</Board>
        <Knob x={78} y={296} at={track(t, [[0.8, 0], [4, 0.5]])} label="Steps" />
      </Beside>
    ),
    achieve: achieve("Build a walk", "Predict its spread"),
  },
  D4: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "7 lefts out of 10"), note(at(0) - 3.4, "7 spikes in", "one second"), idea(at(1) - 0.2, "Seven is seven")]}>
        <Cells x={20} y={90} values={["L", "R", "L", "L", "L", "R", "L", "L", "R", "L"]} size={31} numbers={false} lit={(i) => [0, 2, 3, 4, 6, 7, 9].includes(i)} shown={at(0) * 4} />
        {at(0) > 3.2 && <Rows x={30} y={220} w={336} rows={[[0.06, 0.2, 0.26, 0.45, 0.61, 0.66, 0.9]]} />}
        {at(0) > 3.2 && text(198, 262, "one second", 22)}
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 1, "Fixed tries:", "a top limit"), note(at(1) - 0.8, "No fixed tries:", "no fixed limit"), note(at(2) - 0.8, "Each has its", "own shape")]}>
        {at(1) < 0 ? <><Cells x={20} y={140} values={Array(10).fill("")} size={31} numbers={false} lit={(i) => i < at(0) * 3} />{at(0) > 3.6 && <><path d="M372 116 V196" stroke={paint.coral} strokeWidth="7" strokeLinecap="round" />{text(330, 102, "stop: 10", 22, paint.coral)}</>}</>
          : at(2) < 0 ? <><Rows x={24} y={170} w={320} rows={[[0.04, 0.1, 0.22, 0.31, 0.36, 0.5, 0.58, 0.7, 0.83, 0.88, 0.97]]} drawn={at(1) / 3} /><Arrow from={[330, 210]} to={[376, 210]} k={ease(at(1) - 2, 0.6)} /></>
          : <Board><Columns x={50} y={250} w={140} h={150} heights={[0.05, 0.2, 0.6, 1, 0.8, 0.3]} grow={ease(at(2) - 0.4, 0.8)} bottom="fixed" /><Columns x={220} y={250} w={140} h={150} heights={[0.5, 1, 0.9, 0.6, 0.3, 0.12, 0.05]} grow={ease(at(2) - 1, 0.8)} color={paint.plum} bottom="no limit" /></Board>}
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Pick a kind"), note(t - 2.6, "Slide until", "it fits")]}>
        <Board y={24} h={206}><Columns x={64} y={196} w={290} h={140} heights={[0.1, 0.3, 0.7, 1, 0.8, 0.45, 0.2, 0.1]} color="#aebbc3" /><Bell x={track(t, [[1, 140], [4.6, 194]])} y={196} sd={52} high={140} /></Board>
        <Knob x={78} y={296} at={track(t, [[1, 0.2], [4.6, 0.45]])} label="Average" />
      </Beside>
    ),
    achieve: achieve("Spot a top limit", "Pick a model", "Draw its counts"),
  },
  D5: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 1.6, "A bell shape"), note(at(0) - 4.4, "0.4 high"), idea(at(1) - 0.2, "A 40% chance")]}>
        <Board>{base()}<Bell x={200} y={260} sd={50} high={150} k={ease(at(0) - 1, 1.6)} />{at(0) > 4.2 && <><path d="M200 110 H76" stroke={paint.coral} strokeWidth="4" strokeDasharray="7 7" />{text(64, 100, "0.4", 26, paint.coral)}</>}</Board>
      </Beside>
    ),
    principle: ({ at }) => {
      const w = at(2) > 0 ? track(at(2), [[0.4, 44], [3, 4]]) : 44 * ease(at(1) - 1, 0.8);
      return (
        <Beside notes={[note(at(0) - 0.8, "Height: how", "crowded"), note(at(1) - 1, "Chance: an area", "with a width"), note(at(2) - 0.8, "Narrower,", "narrower…")]}>
          <Board>{base()}<Bell x={200} y={260} sd={50} high={150} {...(at(1) > 0 ? { from: -w, to: w } : {})} />
            {at(1) < 0 && Array.from({ length: 60 }, (_, i) => { const u = Math.sin(i * 7.3) * 46 + Math.sin(i * 3.1) * 46; return <circle key={i} cx={200 + u} cy={250 - ((i * 37) % 100) * 0.0125 * 100 * Math.exp((-u * u) / 5000)} r="5" fill={paint.amber} stroke="none" opacity={ease(at(0) * 12 - i, 1)} />; })}</Board>
        </Beside>
      );
    },
    do: ({ t }) => {
      const k = track(t, [[0.8, 0.2], [3, 0.7], [5, 0.45]]);
      return <Beside notes={[note(t - 0.6, "Set a window"), note(t - 3, "Measure", "the area")]}><Board y={24} h={206}>{base(200)}<Bell x={200} y={200} sd={46} high={140} from={-k * 130} to={k * 130} /></Board><Knob x={78} y={296} at={k} label="Window" /></Beside>;
    },
    achieve: achieve("Use its two numbers", "Read an area", "Height isn’t chance"),
  },
  D6: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "1 in 10 vertical", "fans likes both"), note(at(0) - 4, "And the other", "way round?"), idea(at(1) - 0.2, "Same thing,", "backwards")]}>
        <Cells x={20} y={150} values={Array(10).fill("|")} size={31} numbers={false} lit={(i) => i === 0} /><Arrow from={[110, 240]} to={[290, 240]} k={ease(at(0) - 0.6, 0.8)} /><Arrow from={[290, 270]} to={[110, 270]} k={ease(at(0) - 4, 0.8)} color={paint.coral} />
      </Beside>
    ),
    principle: ({ at }) => {
      const flip = at(2) > 0.6;
      const v = (i: number) => i < 20;
      const h = (i: number) => i >= 16 && i < 46;
      return (
        <Beside notes={[note(at(0) - 0.6, "“If” picks", "a crowd"), note(at(1) - 0.4, "Count inside it"), note(at(2) - 0.6, "Turned round:", "another crowd")]}>
          <Crowd lit={(i) => { const inside = flip ? h(i) : v(i); if (at(0) < 1) return paint.teal; if (!inside) return "#dbe5e2"; return at(1) > 0.4 && v(i) && h(i) ? paint.coral : flip ? paint.violet : paint.teal; }} />
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Choose a crowd"), note(t - 3, "Count inside it")]}>
        {["likes both", "vertical only", "horizontal only", "neither"].map((n, i) => <g key={n} transform={`translate(${108 + (i % 2) * 182} ${120 + Math.floor(i / 2) * 110})`}><Card w={172} h={96} fill={turn(t - 1, 4, 1.4) % 2 === 0 ? (i < 2 ? paint.amber : "#fff") : i % 2 === 0 ? paint.amber : "#fff"}>{text(0, 8, n, 21)}</Card></g>)}
      </Beside>
    ),
    achieve: achieve("Read a table", "Pick the crowd", "Turn it round"),
  },
  D7: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "One starts asleep"), note(at(0) - 2.4, "One starts", "running"), idea(at(1) - 0.2, "The start lasts", "for ever")]}>
        <Pop t={at(0) - 0.4} x={110} y={170}><Card w={150} h={110} fill={paint.violet}>{text(0, -4, "z z z", 34, "#fff")}{text(0, 36, "resting", 22, "#fff")}</Card></Pop>
        <Pop t={at(0) - 2.2} x={284} y={170}><Card w={150} h={110} fill={paint.amber}><Arrow from={[-44, -16]} to={[44, -16]} color={paint.ink} />{text(0, 36, "running", 22)}</Card></Pop>
      </Beside>
    ),
    principle: ({ at }) => {
      const now = at(1) > 0 ? 1 : turn(at(0) - 1, 4, 0.9) % 2;
      return (
        <Beside notes={[note(at(0) - 1, "Now decides", "what comes next"), note(at(1) - 0.4, "No memory of", "earlier steps"), note(at(2) - 0.8, "How long does", "the start matter?")]}>
          <State x={100} name="resting" lit={now === 0} /><State x={296} name="running" lit={now === 1} />
          <path d="M130 130 Q198 80 262 128" stroke={paint.plum} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M246 112 L264 130 L240 134" stroke={paint.plum} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M264 232 Q198 280 132 232" stroke={paint.teal} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M152 230 L130 230 L142 250" stroke={paint.teal} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Beside>
      );
    },
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Set the rules"), note(t - 2.6, "Step both", "forward")]}>
        <Board y={24} h={206}><circle cx="56" cy="60" r="9" fill={paint.violet} stroke="none" /><circle cx="56" cy="196" r="9" fill={paint.amber} stroke="none" />{t > 2.6 && text(210, 150, "?", 80, paint.coral)}</Board>
        <Knob x={78} y={296} at={track(t, [[0.8, 0.2], [3, 0.8]])} label="Stay resting" />
      </Beside>
    ),
    achieve: achieve("Step a chain", "Find where it settles"),
  },
  D8: {
    puzzle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "Eight guesses,", "no answer"), idea(at(1) - 0.2, "The answer", "is lost")]}>
        <Board>{base()}{[80, 120, 140, 160, 180, 200, 220, 260].map((x, i) => <Pop key={x} t={at(0) - 0.6 - i * 0.2} x={x} y={260}><path d="M0 -12 L-9 -36 H9 Z" fill={paint.teal} stroke="none" /></Pop>)}{text(170, 160, "?", 80, paint.coral)}</Board>
      </Beside>
    ),
    principle: ({ at }) => {
      const x = at(2) > 0 ? track(at(2), [[0.5, 256], [3, 150]]) : 256;
      return (
        <Beside notes={[note(at(0) - 0.8, "Suppose it", "was here"), note(at(1) - 0.8, "How surprising", "are the guesses?"), note(at(2) - 0.8, "Score each story", "and compare")]}>
          <Board>{base()}<Dots at={[90, 120, 140, 150, 170, 190]} y={246} />{at(0) > 0.6 && <Bell x={x} y={260} sd={34} high={130} k={ease(at(0) - 0.6, 0.8)} color={paint.plum} />}
            {at(1) > 1 && <Pop t={at(1) - 1} x={120} y={110}><Card w={150} h={44} fill={paint.amber}>{text(0, 8, at(2) > 1.6 ? "better" : "surprising!", 22)}</Card></Pop>}</Board>
        </Beside>
      );
    },
    do: ({ t }) => {
      const k = track(t, [[0.8, 0.1], [3, 0.8], [5, 0.5]]);
      return <Beside notes={[note(t - 0.6, "Slide the bell"), note(t - 3, "Hunt for the", "highest score")]}><Board y={24} h={206}>{base(200)}<Dots at={[130, 160, 180, 200, 240]} y={186} /><Bell x={90 + k * 200} y={200} sd={36} high={120} color={paint.plum} /></Board><Knob x={78} y={296} at={k} label="Centre" /></Beside>;
    },
    achieve: achieve("Score a story", "Search for the best"),
  },
  D9: {
    puzzle: ({ at, t }) => (
      <Beside notes={[note(at(0) - 0.6, "Catches 9 of 10"), note(at(0) - 3, "Now it rings"), idea(at(1) - 0.2, "90% sure!")]}>
        <g transform={`translate(198 190) rotate(${at(0) > 3 ? Math.sin(t * 30) * 9 : 0})`} stroke="none"><path d="M-70 44 Q-52 28 -52 -14 A52 52 0 0 1 52 -14 Q52 28 70 44 Z" fill={paint.amber} /><circle cy="54" r="13" fill={paint.ink} /><rect x="-7" y="-82" width="14" height="20" rx="5" fill={paint.ink} /></g>
        {at(0) > 3 && [-1, 1].map((s) => <path key={s} d={`M${198 + s * 92} 130 Q${198 + s * 116} 170 ${198 + s * 92} 210`} stroke={paint.coral} strokeWidth="7" fill="none" strokeLinecap="round" />)}
      </Beside>
    ),
    principle: ({ at }) => (
      <Beside notes={[note(at(0) - 0.6, "Real rings and", "false alarms"), note(at(1) - 0.8, "How common", "are spikes?"), note(at(2) - 1, "Before + now", "= belief")]}>
        {at(2) < 0 ? <Crowd lit={(i) => (i < 4 ? paint.coral : at(1) > 0 ? "#dbe5e2" : at(0) > 1.6 && i % 9 === 0 ? paint.violet : "#dbe5e2")} />
          : <>{[["before", 100, paint.violet], ["evidence", 100, paint.amber]].map(([n, , c], i) => <Pop key={String(n)} t={at(2) - 1.2 - i * 1.4} x={108} y={110 + i * 130}><Card w={150} h={64} fill={String(c)}>{text(0, 9, String(n), 25, i ? paint.ink : "#fff")}</Card></Pop>)}<Arrow from={[192, 116]} to={[252, 160]} k={ease(at(2) - 3.4, 0.5)} /><Arrow from={[192, 234]} to={[252, 190]} k={ease(at(2) - 3.4, 0.5)} /><Pop t={at(2) - 3.8} x={320} y={175}><Card w={120} h={64} fill={paint.mint}>{text(0, 9, "belief", 25)}</Card></Pop></>}
      </Beside>
    ),
    do: ({ t }) => (
      <Beside notes={[note(t - 0.6, "Count both", "kinds of ring"), note(t - 3, "Fix the alarm")]}>
        <Board y={24} h={206}>{base(196)}<rect x="90" y="120" width="80" height="76" fill={paint.teal} stroke="none" /><rect x="230" y={196 - track(t, [[0.8, 130], [4.6, 60]])} width="80" height={track(t, [[0.8, 130], [4.6, 60]])} fill={paint.violet} stroke="none" />{text(130, 222, "real", 20)}{text(270, 222, "false", 20)}</Board>
        <Knob x={78} y={296} at={track(t, [[0.8, 0.7], [4.6, 0.3]])} label="False alarms" />
      </Beside>
    ),
    achieve: achieve("Count both rings", "Use Bayes’ rule", "Update again"),
  },
};
