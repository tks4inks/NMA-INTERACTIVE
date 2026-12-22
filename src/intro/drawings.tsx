import type { ReactNode } from "react";
import type { Scene } from "../engine/schema";
import { Mouse, Person, type PersonProps } from "./cast";
import { beat, ease, mix, paint, spring, track } from "./motion";
import { Bubble, Card, Confetti, Graph, Label, Magnifier, Neuron, Pop, Stripes, Wheel, Whiteboard } from "./props";
import { Camera, Inside, Lab, Stadium } from "./sets";

/**
 * `t` is seconds since the scene began. `at(n)` is seconds since its line n began, and is negative before.
 * `voice` is how open the speaker's mouth is, from 0 to 1.
 */
export type Moment = { t: number; at: (line: number) => number; who?: "guide" | "assistant"; voice: number };
export type Draw = (m: Moment) => ReactNode;

const bell = (u: number, middle: number, width: number) => Math.exp(-(((u - middle) / width) ** 2));
const climb = (u: number) => 0.04 + 0.92 / (1 + Math.exp(-(u - 0.5) * 12));

/** Voltage in a leaky cell that fires each time it fills, as a height from 0 to 1. */
function filling(u: number, cycles: number) {
  const phase = (u * cycles) % 1;
  if (phase > 0.93) return phase < 0.965 ? mix(0.6, 1, (phase - 0.93) / 0.035) : mix(1, 0.1, (phase - 0.965) / 0.035);
  return 0.12 + 0.5 * (1 - Math.exp(-phase * 3));
}

type Extra = Partial<PersonProps>;
/** One character, already talking, listening and looking at the right moments. */
function Actor({ m, who, ...rest }: { m: Moment; who: "guide" | "assistant" } & Extra) {
  const home = who === "guide" ? { x: 78 } : { x: 562, flip: true };
  const talking = m.who === who;
  return <Person {...home} who={who} t={m.t} voice={talking ? m.voice : 0} mood={talking ? "happy" : "calm"} look={[0.8, -0.1]} {...rest} />;
}
function Duo({ m, guide, assistant }: { m: Moment; guide?: Extra; assistant?: Extra }) {
  return (
    <>
      <Actor m={m} who="guide" {...guide} />
      <Actor m={m} who="assistant" {...assistant} />
    </>
  );
}

const Threshold = ({ w, y }: { w: number; y: number }) => <path d={`M0 ${y} H${w}`} strokeDasharray="9 9" strokeWidth="3.5" stroke={paint.coral} />;

/** The closing scene: what the learner will be able to do, ticked off one by one. */
function Achieve({ m, items }: { m: Moment; items: string[] }) {
  const { t } = m;
  const h = items.length * 50 + 44;
  const done = 0.7 + items.length * 0.75;
  const jump = (o: number) => (t > done ? Math.abs(Math.sin((t - done) * 5 + o)) * 16 * Math.exp(-(t - done) * 0.7) : 0);
  return (
    <>
      <Lab t={t} calm />
      <Confetti t={t - done} />
      <g transform={`translate(150 ${172 - h / 2 + (1 - spring(t + 0.1)) * -60})`} stroke="none">
        <rect x="4" y="7" width="340" height={h} rx="12" fill={paint.ink} opacity="0.18" />
        <rect width="340" height={h} rx="12" fill="#c08a55" />
        <rect x="11" y="11" width="318" height={h - 22} rx="6" fill={paint.paper} />
        <rect x="126" y="-11" width="88" height="28" rx="8" fill="#7b8794" />
        <circle cx="170" cy="-6" r="7" fill="#cfd6dd" />
        {items.map((item, i) => {
          const k = ease(t - 0.7 - i * 0.75, 0.35);
          return (
            <g key={item} transform={`translate(34 ${54 + i * 50})`}>
              <rect y="-23" width="30" height="30" rx="8" fill={k > 0 ? paint.teal : "#d9e2df"} />
              {k > 0 && <path d="M7 -8 L13 -1 L24 -16" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" pathLength={1} strokeDasharray={`${k} 2`} />}
              <text x="44" y="1" fontSize="25" fontWeight="600" fill={paint.ink}>{item}</text>
            </g>
          );
        })}
      </g>
      <Actor m={m} who="guide" x={70} pose="cheer" from="open" since={t - done} mood="happy" hop={jump(0)} />
      <Actor m={m} who="assistant" x={570} pose="cheer" from="rest" since={t - done} mood="happy" hop={jump(1.2)} />
    </>
  );
}

const levelIcons: [string, ReactNode][] = [
  ["Molecule", <g key="m"><path d="M-14 9 L0 -11 L16 7" stroke="#7b8794" strokeWidth="5" /><circle cx="-14" cy="9" r="9" fill={paint.coral} /><circle cy="-11" r="11" fill={paint.teal} /><circle cx="16" cy="7" r="9" fill={paint.amber} /></g>],
  ["Cell", <Neuron key="c" x={-4} y={0} size={0.45} arm={52} />],
  ["Circuit", <g key="n"><path d="M-20 -10 L18 -14 L4 17 Z" stroke={paint.violet} strokeWidth="4" fill="none" /><circle cx="-20" cy="-10" r="10" fill={paint.cell} /><circle cx="18" cy="-14" r="10" fill="#83d3bd" /><circle cx="4" cy="17" r="10" fill={paint.violet} /></g>],
  ["Brain", <g key="b"><path d="M-28 8 Q-37 -13 -16 -20 Q-5 -32 11 -22 Q32 -20 30 2 Q28 17 9 15 Q-7 24 -28 8 Z" fill={paint.rose} /><path d="M-12 -18 Q-3 -7 -14 3 M11 -20 Q4 -5 18 5 M-2 8 Q4 0 0 -8" stroke="#cf6a75" strokeWidth="3.5" fill="none" strokeLinecap="round" /></g>],
  ["Behaviour", <Mouse key="a" x={0} y={18} t={0} size={0.5} />],
];

const tools: Record<string, ReactNode> = {
  Spikes: <path d="M-34 10 H-14 L-10 -20 L-6 14 L0 10 H14 L18 -20 L22 14 L34 10" stroke={paint.coral} strokeWidth="4.5" fill="none" />,
  LFP: <path d="M-34 0 Q-25 -26 -17 0 T0 0 T17 0 T34 0" stroke={paint.plum} strokeWidth="4.5" fill="none" />,
  Calcium: <>{[[-22, -8], [0, 9], [19, -10], [-6, -17], [27, 9]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="11" fill="#9be27c" opacity="0.4" /><circle cx={x} cy={y} r="6.5" fill="#4fae4a" /></g>)}</>,
  EEG: <><path d="M-21 17 A22 23 0 0 1 23 17 Z" fill="#f4c6a0" />{[-17, 1, 19].map((x) => <circle key={x} cx={x} cy={x === 1 ? -7 : 2} r="5.5" fill={paint.teal} />)}</>,
  MEG: <><circle cy="7" r="14" fill="#f4c6a0" /><path d="M-23 14 Q-25 -22 0 -22 Q25 -22 23 14" stroke={paint.teal} strokeWidth="8" fill="none" /></>,
  fMRI: <><circle r="25" fill="#dfe7ee" stroke="#8793a0" strokeWidth="4" /><circle r="13" fill={paint.night} /><path d="M-34 11 H34" stroke={paint.amber} strokeWidth="7" /></>,
};
const Tool = ({ name }: { name: string }) => (
  <Card w={100} h={86}>
    <g transform="translate(0 -9)" strokeLinecap="round" strokeLinejoin="round">{tools[name]}</g>
    <Label x={0} y={35} size={19}>{name}</Label>
  </Card>
);

const dayCards: [string, string][] = [["Question", paint.coral], ["Prediction", paint.amber], ["Task", paint.mint], ["Record", "#8fc6e8"], ["Compare", "#c3a4d6"]];
const DayCard = ({ i, n }: { i: number; n?: boolean }) => (
  <Card w={186} h={44} fill={dayCards[i]![1]}>
    <Label x={0} y={9} size={25} bold>{n ? `${i + 1}. ${dayCards[i]![0]}` : dayCards[i]![0]}</Label>
  </Card>
);

/** The two scales used when something has to be weighed against something else. */
function Scales({ tip, left, right }: { tip: number; left: ReactNode; right: ReactNode }) {
  const pan = (side: 1 | -1, item: ReactNode) => (
    <g transform={`translate(${side * 140} 0) rotate(${-tip})`}>
      <path d="M0 0 L-46 74 M0 0 L46 74" stroke="#8793a0" strokeWidth="3" />
      <path d="M-54 74 H54 Q44 98 0 98 Q-44 98 -54 74 Z" fill={paint.amber} />
      <g transform="translate(0 46)">{item}</g>
    </g>
  );
  return (
    <g>
      <path d="M0 0 V196 M-52 200 H52" stroke="#8a5a3b" strokeWidth="11" strokeLinecap="round" />
      <g transform={`rotate(${tip})`}>
        <path d="M-140 0 H140" stroke="#8a5a3b" strokeWidth="9" strokeLinecap="round" />
        {pan(-1, left)}
        {pan(1, right)}
        <circle r="10" fill={paint.amber} />
      </g>
    </g>
  );
}

export const drawings: Record<string, Record<Scene["kind"], Draw>> = {
  A1: {
    puzzle: (m) => {
      const { t, at } = m;
      const run = ease(t - 0.2, 1.7);
      const turn = ease(t - 2.6, 0.7) - 0.25 * ease(t - 3.4, 0.4);
      return (
        <Camera zoom={1 + 0.12 * ease(t - 1.8, 1.4) - 0.12 * ease(at(1), 0.6)} x={320} y={190}>
          <Lab t={t} calm />
          <rect x="172" y="34" width="296" height="130" rx="12" fill={paint.night} />
          <Stripes x={250} y={99} r={44} />
          <Stripes x={390} y={99} r={44} strength={0.25} />
          <Wheel x={392} y={286} turn={-110 * turn} />
          <Mouse x={mix(60, 316, run)} y={330} t={t} size={1.05} run={run < 1 ? run * 7 : undefined} reach={ease(t - 2.2, 0.4)} look={-12 * ease(t - 1.7)} />
          {turn > 0.1 && at(1) < 0 && <path d={`M330 218 h${-86 * Math.min(1, turn)} m22 -17 l-22 17 l22 17`} stroke={paint.coral} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <Actor m={m} who="guide" x={76} pose="point" since={t - 0.4} mood={m.who === "guide" ? "curious" : "calm"} look={[1, 0.3]} />
          <Actor m={m} who="assistant" x={mix(680, 552, ease(at(1) + 1, 0.9))} walk={at(1) > -1 && at(1) < -0.1 ? at(1) * 3 : undefined} pose="hold" from="rest" since={at(1)} mood="wow" />
          {at(1) > -0.1 && <Magnifier x={502 + Math.sin(t * 3) * 4} y={236} size={1.05} />}
        </Camera>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const scan = 4 - 4 * ease(at(2) - 0.4, 2.4) + 2 * ease(at(2) - 3.2, 0.9);
      return (
        <>
          <Lab t={t} calm />
          {[0, 1, 2, 3, 4].map((i) => {
            const k = spring(at(0) - 0.7 - i * 0.28);
            return k > 0 && <rect key={i} x={150 + i * 96} y={334 - (46 + i * 46) * k} width="98" height={(46 + i * 46) * k + 2} fill={[paint.coral, paint.amber, paint.mint, "#8fc6e8", "#c3a4d6"][i]} stroke="none" />;
          })}
          {levelIcons.map(([name, icon], i) => (
            <Pop key={name} t={at(1) - [0, 1.1, 2.6, 4.2, 5.6][i]!} x={199 + i * 96} y={248 - i * 46}>
              <g transform="scale(1.05)" strokeLinecap="round" strokeLinejoin="round">{icon}</g>
            </Pop>
          ))}
          {levelIcons.map(([name], i) => at(1) > [0, 1.1, 2.6, 4.2, 5.6][i]! + 0.2 && <Label key={name} x={199 + i * 96} y={316 - i * 46} size={20} bold>{name}</Label>)}
          {at(2) > 0 && <Magnifier x={199 + scan * 96} y={248 - scan * 46} size={1.5} />}
          <Actor m={m} who="guide" x={72} pose={at(1) > 0 ? "point" : "open"} from="open" since={at(1) > 0 ? at(1) : t} look={[1, -0.6]} />
        </>
      );
    },
    do: (m) => {
      const { t, at } = m;
      const k = ease(at(0) - 1.2, 3) * 4;
      return (
        <>
          <Lab t={t} calm />
          <circle cx="320" cy="134" r="104" fill={paint.night} />
          <circle cx="320" cy="134" r="96" fill="#eef7f6" />
          {levelIcons.map(([name, icon], i) => {
            const near = 1 - Math.abs(k - i);
            // The lens moves outwards, so each picture shrinks away as the next one arrives.
            return near > 0 && <g key={name} opacity={ease(near, 0.7)} transform={`translate(320 134) scale(${(2.1 * 1.8 ** (i - k)).toFixed(3)})`} strokeLinecap="round" strokeLinejoin="round">{icon}</g>;
          })}
          <circle cx="320" cy="134" r="100" fill="none" stroke={paint.plum} strokeWidth="9" />
          <Label x={320} y={272} size={26} bold>{levelIcons[Math.round(k)]![0]}</Label>
          {[0, 1, 2, 3, 4].map((i) => (
            <Pop key={i} t={at(0) - 4.4 - i * 0.22} x={196 + i * 62} y={314}>
              <Card w={46} h={48} fill={[paint.coral, paint.amber, paint.mint, "#8fc6e8", "#c3a4d6"][i]}><Label x={0} y={10} size={30} bold>?</Label></Card>
            </Pop>
          ))}
          <Duo m={m} guide={{ pose: "open", since: t }} assistant={{ pose: "think", since: t - 0.6, mood: "curious", look: [0.9, -0.4] }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Hear the question", "Pick the right level"]} />,
  },

  A2: {
    puzzle: (m) => {
      const { t, at } = m;
      const ask = at(1) > -0.2;
      return (
        <>
          <Camera zoom={mix(2.1, 1, ease(t, 3.2))} x={mix(330, 320, ease(t, 3.2))} y={mix(170, 180, ease(t, 3.2))}>
            <Inside t={t} />
            {[[210, 62, "violet"], [455, 78, "mint"], [205, 268, "mint"], [452, 262, "violet"]].map(([x, y, hue], i) => (
              <Neuron key={i} x={x as number} y={y as number} size={0.55} arm={70} t={t + i} hue={hue as "mint"} glow={beat(t + i * 0.7, 2.6)} pulse={((t + i * 0.7) % 2.6) / 0.8} />
            ))}
            <Neuron x={296} y={172} size={1.3} t={t} glow={beat(t + 0.4, 1.9)} pulse={((t + 0.4) % 1.9) / 0.8} />
          </Camera>
          {t > 2.6 && <Actor m={m} who="guide" x={mix(-60, 74, spring(t - 2.6))} pose="open" since={at(0) - 5.2} from="rest" mood="curious" look={[1, -0.3]} />}
          {t > 3.4 && <Actor m={m} who="assistant" x={mix(700, 566, spring(t - 3.4))} pose={ask ? "cheer" : "rest"} from="rest" since={at(1)} mood={ask ? "wow" : "calm"} />}
          {ask && [0, 1, 2].map((i) => <path key={i} d={`M${505 - i * 17} ${166 - i * 9} q${-10 - i * 4} ${16 + i * 8} 0 ${32 + i * 16}`} stroke={paint.glow} strokeWidth="6" strokeLinecap="round" fill="none" opacity={Math.max(0, Math.sin(at(1) * 8 - i))} />)}
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const firing = at(2) > 0;
      const level = firing ? filling(at(2) / 7, 4) : at(1) > 0 ? 0.14 + 0.36 * Math.abs(Math.sin(at(1) * 1.7)) : 0.14 + 0.02 * Math.sin(t * 2);
      const burst = firing && level > 0.66;
      return (
        <>
          <Lab t={t} calm />
          <g transform="translate(236 306)">
            {burst && <circle cy="-95" r="118" fill={paint.glow} opacity="0.55" />}
            <path d="M-64 -190 Q-72 0 -50 0 H50 Q72 0 64 -190" fill="#fff" fillOpacity="0.75" />
            <path d={`M-62 ${-186 * level} q31 ${Math.sin(t * 4) * 5} 62 0 t62 0 L60 -14 Q58 -3 48 -3 H-48 Q-58 -3 -60 -14 Z`} fill={burst ? paint.amber : paint.teal} />
            <path d="M-64 -190 Q-72 0 -50 0 H50 Q72 0 64 -190" fill="none" stroke={paint.ink} strokeWidth="5" strokeLinecap="round" />
            {at(1) > 0 && Array.from({ length: 5 }, (_, i) => {
              const k = (t * 1.3 + i / 5) % 1;
              return <path key={i} d="M0 -9 Q9 4 0 8 Q-9 4 0 -9 Z" fill={paint.teal} transform={`translate(${((i * 23) % 40) - 20} ${mix(-266, -186 * level, k * k)})`} />;
            })}
            {at(1) > 1.2 && Array.from({ length: 3 }, (_, i) => {
              const k = (t * 1.1 + i / 3) % 1;
              return <circle key={i} cx={66 + k * 30} cy={-22 + k * k * 26} r={4.5 - k * 2} fill={paint.teal} />;
            })}
            {at(1) > 0 && <Label x={58} y={-222} size={22} bold>input</Label>}
            {at(1) > 1.2 && <Label x={104} y={-32} size={22} bold>leak</Label>}
            {firing && <path d="M-84 -118 H84" stroke={paint.coral} strokeWidth="4.5" strokeDasharray="10 9" strokeLinecap="round" />}
            {firing && <Pop t={at(2) - 1} x={0} y={-140}><Card w={124} h={32} fill={paint.coral}><Label x={0} y={8} size={22} bold color="#fff">threshold</Label></Card></Pop>}
          </g>
          {!firing && <Pop t={at(0) - 1.3} x={468} y={180}>
            <rect x="-74" y="-36" width="140" height="72" rx="14" fill={paint.amber} /><rect x="-74" y="-36" width="62" height="72" rx="14" fill={paint.ink} />
            <rect x="66" y="-15" width="13" height="30" rx="4" fill="#7b8794" />
            <Label x={-42} y={11} size={36} bold color="#fff">-</Label><Label x={28} y={12} size={36} bold>+</Label>
          </Pop>}
          {firing && (
            <g opacity={ease(at(2), 0.4)}>
              <Whiteboard x={362} y={40} w={262} h={226} />
              <Graph x={402} y={228} w={204} h={150} f={(u) => filling(u, 4)} drawn={Math.min(1, at(2) / 7)} side="Voltage" bottom="Time"><Threshold w={204} y={-95} /></Graph>
              <Pop t={at(2) - 4.2} x={500} y={70}><Label x={0} y={0} size={24} bold color={paint.coral}>spike!</Label></Pop>
            </g>
          )}
          <Actor m={m} who="guide" x={78} pose="point" since={t} look={[1, burst ? -0.6 : 0]} mood={burst ? "wow" : "happy"} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const push = track(t, [[1, 0], [2.2, 0.3], [3.2, 0.3], [5, 1]]);
      const cycles = push < 0.4 ? 0 : 2 + Math.round((push - 0.4) * 8);
      return (
        <>
          <Lab t={t} calm />
          <Whiteboard x={158} y={22} w={324} h={196} />
          <Graph x={204} y={182} w={258} h={138} f={(u) => (cycles ? filling(u, cycles) : 0.12 + push * (1 - Math.exp(-u * 8)))} side="Voltage" bottom=""><Threshold w={258} y={-85} /></Graph>
          <rect x="176" y="236" width="288" height="76" rx="14" fill={paint.ink} />
          <path d="M214 288 H426" stroke="#5b6b7a" strokeWidth="9" strokeLinecap="round" /><path d={`M214 288 H${214 + 212 * push}`} stroke={paint.amber} strokeWidth="9" strokeLinecap="round" />
          <circle cx={214 + 212 * push} cy="288" r="15" fill={paint.coral} stroke="#fff" strokeWidth="4" />
          <Label x={320} y={264} size={23} bold color="#fff">Push</Label>
          <Duo m={m} guide={{ pose: "open", since: t, x: 74 }} assistant={{ pose: "hold", since: t - 0.6, x: 556, mood: cycles ? "wow" : "curious", look: [0.9, cycles ? -0.6 : 0.4] }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Neuron", "Resting voltage", "Threshold", "Spike"]} />,
  },

  A3: {
    puzzle: (m) => {
      const { t, at } = m;
      const leap = ease(at(1) - 0.3, 1.1);
      return (
        <>
          <Camera zoom={1 + 0.14 * ease(at(0) - 2, 2) - 0.14 * ease(at(1) + 0.4, 0.7)} x={328} y={150}>
            <Inside t={t} />
            <Neuron x={205} y={152} arm={86} t={t} glow={beat(t, 2.2)} pulse={(t % 2.2) / 0.9} />
            <Neuron x={412} y={152} arm={86} t={t + 2} hue="violet" />
            {at(0) > 2.6 && at(1) < 0 && <Pop t={at(0) - 2.6} x={328} y={152}>
              <circle r={40 + Math.sin(t * 4) * 3} fill="none" stroke={paint.glow} strokeWidth="4" strokeDasharray="8 8" />
              <Label x={0} y={-52} size={22} bold color={paint.glow}>gap</Label>
            </Pop>}
            {at(1) > 0.3 && <g transform={`translate(${mix(310, 380, leap)} ${140 - 64 * Math.sin(Math.PI * leap)}) rotate(${leap * 90 - 45})`}><circle r="17" fill={paint.glow} opacity="0.4" /><path d="M4 -17 L-9 3 H0 L-4 17 L10 -4 H1 Z" fill={paint.glow} /></g>}
          </Camera>
          <Duo m={m} guide={{ pose: m.who === "guide" ? "open" : "think", since: t - 0.5, mood: "curious", x: 70 }}
            assistant={{ pose: "cheer", from: "think", since: at(1), mood: at(1) > 0 ? "wow" : "curious", hop: at(1) > 0.3 ? 26 * Math.sin(Math.PI * leap) : 0, x: 572 }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const stop = at(2) > 0;
      const go = at(1) > 0 && !stop;
      const colour = stop ? "#d58ad0" : paint.mint;
      const level = go ? 0.28 + 0.6 * ease(at(1) - 0.8, 1.5) : stop ? 0.88 - 0.72 * ease(at(2) - 0.5, 1.2) : 0.28;
      const spike = beat(t, 2);
      return (
        <>
          <Inside t={t} />
          <path d="M120 128 H226 Q262 82 296 100 Q314 160 296 222 Q262 238 226 194 H120 Z" fill={paint.cell} />
          <path d="M120 128 H226 Q262 82 296 100 Q270 108 238 142 H120 Z" fill="#ffd0c2" opacity="0.5" />
          {spike > 0 && <circle cx={120 + (1 - spike) * 150} cy="160" r="15" fill={paint.glow} opacity="0.85" />}
          {[[250, 134], [270, 160], [248, 182], [276, 192], [276, 124]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y! + Math.sin(t * 3 + i) * 2})`}><circle r="11" fill="#ffe9df" /><circle cx="-3" r="3" fill={colour} /><circle cx="3" cy="3" r="3" fill={colour} /><circle cx="2" cy="-4" r="3" fill={colour} /></g>)}
          <path d="M484 74 Q386 84 382 162 Q386 240 484 248 Z" fill={paint.violet} />
          {[112, 140, 184, 212].map((y) => <path key={y} d={`M${384 + Math.abs(y - 162) * 0.16} ${y - 7} l15 3 v8 l-15 3 Z`} fill={go || stop ? colour : "#d8d4ff"} />)}
          {at(0) > 1.6 && Array.from({ length: 14 }, (_, i) => {
            const k = (t * 0.6 + i / 14) % 1;
            return <circle key={i} cx={mix(304, 384, k)} cy={118 + ((i * 41) % 90) + Math.sin(t * 5 + i) * 4} r="5.5" fill={colour} opacity={Math.min(1, (1 - k) * 4)} />;
          })}
          {(go || stop) && <circle cx="436" cy="162" r={34 + 5 * Math.sin(t * 6)} fill={colour} opacity={go ? 0.7 * ease(at(1) - 0.6, 1) : 0.45} />}
          <g transform="translate(562 244)">
            <rect x="-27" y="-172" width="54" height="180" rx="27" fill="#fff" />
            <rect x="-19" y={-8 - 150 * level} width="38" height={150 * level + 8} rx="17" fill={go ? "#3fae8f" : stop ? paint.plum : paint.teal} />
            <path d="M-38 -140 H38" stroke={paint.coral} strokeWidth="4" strokeDasharray="8 7" />
          </g>
          <Label x={340} y={292} size={29} bold color={colour}>{stop ? "Stop: inhibition" : go ? "Go: excitation" : at(0) > 1.8 ? "neurotransmitter" : ""}</Label>
          <Actor m={m} who="guide" x={66} size={0.86} y={344} pose="point" since={t} look={[1, -0.4]} />
        </>
      );
    },
    do: (m) => {
      const { t, at } = m;
      const quiet = ease(at(0) - 5, 1.6);
      const go = ease(t - 0.8, 1.2) * 0.9;
      const shake = (1 - quiet) * go * Math.sin(t * 40) * 2.5;
      return (
        <>
          <Lab t={t} calm />
          <rect x="164" y="26" width="312" height="176" rx="14" fill={paint.night} />
          <Neuron x={300 + shake} y={114} size={1.25} t={t} glow={go * (1 - quiet) * (0.4 + 0.6 * beat(t, 0.42))} pulse={quiet < 0.8 && go > 0.3 ? (t % 0.42) / 0.42 : undefined} hue={quiet > 0.7 ? "mint" : "coral"} />
          {quiet > 0.9 && [0, 1, 2].map((i) => <Label key={i} x={352 + i * 16} y={74 - i * 15 - ((t * 8) % 8)} size={20 + i * 5} bold color="#b9c3ff">z</Label>)}
          <rect x="164" y="218" width="312" height="98" rx="14" fill={paint.ink} />
          {([["Go", go, "#3fae8f", 246], ["Stop", quiet * 0.95, "#c774bd", 290]] as const).map(([name, k, c, y]) => (
            <g key={name}>
              <Label x={204} y={y + 8} size={23} bold color="#fff">{name}</Label>
              <path d={`M250 ${y} H446`} stroke="#5b6b7a" strokeWidth="9" strokeLinecap="round" /><path d={`M250 ${y} H${250 + 196 * k}`} stroke={c} strokeWidth="9" strokeLinecap="round" />
              <circle cx={250 + 196 * k} cy={y} r="14" fill={c} stroke="#fff" strokeWidth="4" />
            </g>
          ))}
          <Duo m={m} guide={{ pose: "open", since: t }} assistant={{ pose: "hold", since: t - 0.6, x: 556, mood: quiet > 0.7 ? "happy" : "worried" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["How neurons talk", "Why brakes matter"]} />,
  },

  A4: {
    puzzle: (m) => {
      const { t, at } = m;
      const cut = spring(at(1) - 0.8);
      return (
        <>
          <Lab t={t} calm />
          <rect x="136" y="52" width="368" height="112" rx="14" fill="#8b98a5" />
          {[1, 0.5, 0.22, 0.08, 0].map((s, i) => <Pop key={s} t={t - 0.3 - i * 0.4} x={176 + i * 72} y={108}><Stripes x={0} y={0} r={31} strength={s} /></Pop>)}
          {cut > 0 && <g transform={`translate(356 ${108 - (1 - cut) * 160})`}><path d="M0 -76 V76" stroke={paint.coral} strokeWidth="9" strokeLinecap="round" /></g>}
          <Pop t={at(1) - 1.7} x={262} y={206}><Card w={96} h={38} fill={paint.mint}><Label x={0} y={8} bold>see</Label></Card></Pop>
          <Pop t={at(1) - 2.7} x={434} y={206}><Card w={130} h={38} fill={paint.rose}><Label x={0} y={8} bold>don’t see</Label></Card></Pop>
          <Duo m={m} guide={{ pose: "think", since: t - 0.6, mood: "curious", look: [Math.sin(t * 1.4) * 0.6 + 0.4, -0.7] }} assistant={{ pose: "point", from: "rest", since: at(1), x: 586, mood: at(1) > 0 ? "happy" : "curious", look: [0.9, -0.4] }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const showing = at(1) > 0;
      const n = showing ? Math.min(20, Math.floor(at(1) / 0.22)) : 0;
      const yes = (i: number) => [0, 2, 3, 5, 7, 8, 11, 12, 14, 17, 18, 19].includes(i);
      const now = n > 0 && n < 20 ? yes(n - 1) : undefined;
      return (
        <>
          <Lab t={t} calm />
          <rect x="146" y="58" width="132" height="116" rx="10" fill={paint.ink} />
          <rect x="154" y="66" width="116" height="100" rx="5" fill="#8b98a5" />
          <Stripes x={212} y={116} r={40} strength={showing && n < 20 ? (at(1) % 0.22 < 0.13 ? 0.2 : 0.02) : 0.2} />
          <Actor m={m} who="assistant" x={340} size={0.92} pose="wave" from="rest" since={now === undefined ? 0 : 0.2} mood={now === undefined ? "calm" : now ? "happy" : "worried"} look={[0.9, -0.3]} />
          {at(0) > 0 && !showing && <Pop t={at(0) - 1.2} x={352} y={92}><path d="M-42 6 Q-46 -26 -14 -26 Q4 -48 28 -28 Q56 -22 46 6 Q38 28 6 22 Q-32 30 -42 6 Z" fill="#fff" /><circle cx="-18" cy="38" r="7" fill="#fff" /><circle cx="-10" cy="54" r="4" fill="#fff" /><Label x={2} y={10} size={34} bold color={paint.plum}>?</Label></Pop>}
          {showing && <Whiteboard x={410} y={34} w={214} h={238} />}
          {Array.from({ length: n }, (_, i) => (
            <Pop key={i} t={at(1) - (i + 1) * 0.22} x={437 + (i % 5) * 40} y={64 + Math.floor(i / 5) * 37}>
              <circle r="15" fill={yes(i) ? paint.teal : "#d9e0e4"} />
              <path d={yes(i) ? "M-7 0 L-2 6 L8 -6" : "M-6 0 H6"} stroke={yes(i) ? "#fff" : "#7b8794"} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Pop>
          ))}
          <Pop t={at(2) - 0.8} x={517} y={218}><Label x={0} y={0} size={28} bold>12 of 20</Label></Pop>
          <Pop t={at(2) - 1.9} x={517} y={256}><Label x={0} y={0} size={36} bold color={paint.teal}>60%</Label></Pop>
          <Actor m={m} who="guide" x={70} pose="open" since={t} look={[1, 0]} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const k = ease(t - 1.2, 5);
      return (
        <>
          <Lab t={t} calm />
          <Whiteboard x={150} y={20} w={340} h={270} />
          <Stripes x={256} y={76} r={36} strength={k} />
          <Graph x={202} y={250} w={260} h={186} f={climb} drawn={k} side="Seen" bottom="Strength" />
          <Duo m={m} guide={{ pose: "point", since: t, x: 70 }} assistant={{ pose: "think", since: t - 0.6, x: 566, mood: k > 0.6 ? "wow" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Read the curve", "Say how often"]} />,
  },

  A5: {
    puzzle: (m) => {
      const { t, at } = m;
      const asks = at(0) > 2.9;
      const wobble = Math.sin(t * 3) * (asks ? 1.2 : 2.6);
      return (
        <>
          <Lab t={t} calm />
          <path d="M186 300 H454 M206 300 V334 M434 300 V334" stroke="#a5713f" strokeWidth="11" strokeLinecap="round" />
          <g transform={`rotate(${wobble} 320 294)`}>
            {Array.from({ length: 9 }, (_, i) => {
              const drop = spring(t - i * 0.16);
              return drop > 0 && (
                <g key={i} transform={`translate(${318 + ((i * 29) % 34) - 17} ${mix(-40, 283 - i * 23, drop)})`}>
                  <rect x="-84" y="-10" width="168" height="21" rx="4" fill={[paint.coral, "#8fc6e8", paint.amber, paint.mint, "#c3a4d6"][i % 5]} />
                  <rect x="-70" y="-6" width="78" height="13" rx="2" fill="#fff" /><path d="M-66 1 H-44 L-40 -4 L-36 5 L-32 1 H0" stroke={paint.ink} strokeWidth="1.8" fill="none" />
                </g>
              );
            })}
          </g>
          <Bubble t={at(0) - 2.9} x={438} y={52} lines={["What was", "my question?"]} />
          <Duo m={m} guide={{ pose: at(1) > 1 ? "open" : "think", from: "rest", since: at(1) > 1 ? at(1) - 1 : t - 0.6, mood: "curious" }} assistant={{ pose: asks ? "shrug" : "cheer", from: "rest", since: asks ? at(0) - 2.9 : t - 0.2, mood: asks ? "worried" : "happy" }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const later = at(1) > -0.2;
      return (
        <>
          <Lab t={t} calm />
          {!later ? (
            <g transform="translate(370 82)"><Scales tip={9 * Math.sin(t * 1.5)} left={<Label x={0} y={18} size={32} bold color={paint.teal}>yes</Label>} right={<Label x={0} y={18} size={32} bold color={paint.coral}>no</Label>} /></g>
          ) : (
            <>
              {dayCards.map((_, i) => {
                const when = [at(1) - 0.6, at(1) - 3, at(2) - 0.9, at(2) - 2.2, at(2) - 3][i]!;
                return <g key={i}>{i > 0 && <Pop t={when} x={180 + i * 62 + 18} y={36 + i * 57}><path d="M-34 -30 Q-36 -2 -8 0" stroke={paint.ink} strokeWidth="4" fill="none" strokeLinecap="round" /></Pop>}<Pop t={when} x={264 + i * 62} y={38 + i * 57}><DayCard i={i} n /></Pop></g>;
              })}
            </>
          )}
          <Actor m={m} who="guide" x={76} pose={later ? "point" : "open"} from="open" since={later ? at(1) : t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const from = [3, 0, 4, 1, 2];
      return (
        <>
          <Lab t={t} calm />
          {dayCards.map((_, i) => {
            const k = ease(t - 2.4 - i * 0.35, 0.8);
            const swing = Math.sin(Math.PI * k) * (i % 2 ? 70 : -70);
            return <g key={i} transform={`translate(${320 + swing} ${50 + mix(from[i]!, i, k) * 57}) rotate(${(1 - k) * (i % 2 ? 7 : -8) + Math.sin(t * 2 + i) * (1 - k) * 2})`}><DayCard i={i} /></g>;
          })}
          <Duo m={m} guide={{ pose: "open", since: t }} assistant={{ pose: t > 2.2 ? "point" : "think", from: "think", since: t > 2.2 ? t - 2.2 : t, mood: t > 5 ? "happy" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Follow every step", "Spot a missing one"]} />,
  },

  A6: {
    puzzle: (m) => {
      const { t, at } = m;
      const one = ease(at(0) - 5, 0.9) - ease(at(1) + 0.3, 0.6);
      const faces = ["#a8683f", "#f4c6a0", "#d99a6c", "#7a4a2e", "#ecb58c"];
      const shirts = [paint.coral, paint.amber, paint.mint, "#8fc6e8", "#c3a4d6", "#fff"];
      return (
        <Camera zoom={1 + 0.9 * one} x={mix(320, 366, one)} y={mix(180, 236, one)}>
          <Stadium t={t} />
          {[0, 1, 2].flatMap((row) => Array.from({ length: 9 + row }, (_, i) => {
            const x = 320 + (i - (8 + row) / 2) * 46;
            const y = 172 + row * 54 + Math.abs(Math.sin(t * 3 + i * 1.7 + row)) * -6;
            const n = i * 3 + row * 5;
            return (
              <g key={`${row}-${i}`} transform={`translate(${x} ${y})`} stroke="none">
                <path d="M-17 34 Q-17 12 0 12 Q17 12 17 34 Z" fill={shirts[n % 6]} />
                <circle r="13" fill={faces[n % 5]} /><path d="M-13 -2 Q-12 -15 0 -15 Q12 -15 13 -2 Q0 -9 -13 -2 Z" fill={["#26323f", "#6b4028", "#d9652b"][n % 3]} />
                <circle cx="-4" cy="1" r="1.6" fill={paint.ink} /><circle cx="5" cy="1" r="1.6" fill={paint.ink} /><ellipse cx="1" cy="7" rx="3.2" ry={1 + 2.4 * Math.abs(Math.sin(t * 7 + n))} fill="#6b2230" />
              </g>
            );
          }))}
          <g transform={`translate(320 ${mix(-60, 0, spring(at(0) - 2.2))})`} stroke="none"><path d="M0 -20 V56" stroke="#c9d2e8" strokeWidth="5" /><rect x="-15" y="50" width="30" height="46" rx="15" fill="#c9d2e8" /><path d="M-15 68 H15 M-13 60 H13 M-13 77 H13" stroke={paint.ink} strokeWidth="2.5" /></g>
          {at(0) > 4.6 && <Pop t={at(0) - 4.6} x={386} y={246}><path d="M0 4 L10 32" stroke={paint.ink} strokeWidth="8" strokeLinecap="round" /><circle r="9" fill={paint.coral} /></Pop>}
          <Duo m={m} guide={{ pose: "point", since: t, x: 62, y: 346 }} assistant={{ pose: "shrug", from: "rest", since: at(1), x: 580, y: 346, mood: at(1) > 0 ? "curious" : "calm" }} />
        </Camera>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const last = at(2) > -0.1;
      const tip = at(1) > 0 ? track(at(1), [[0, 0], [0.7, -10], [3, -10], [3.9, 10]]) : 8 * Math.sin(t * 1.6);
      return (
        <>
          <Lab t={t} calm />
          {!last ? (
            <g transform="translate(372 82)">
              <Scales tip={tip} left={<g transform="translate(0 6)"><path d="M6 -26 L-12 4 H0 L-6 28 L14 -6 H2 Z" fill={paint.coral} /></g>} right={<g transform="translate(0 6) scale(1.15)">{levelIcons[3]![1]}</g>} />
              <Label x={-140} y={150} size={23} bold>Fast, fine</Label><Label x={140} y={150} size={23} bold>Whole brain</Label>
            </g>
          ) : (
            [["Surgery", ["Spikes", "LFP", "Calcium"], paint.rose], ["No surgery", ["EEG", "MEG", "fMRI"], paint.mint]].map(([title, names, c], r) => (
              <g key={title as string}>
                <Pop t={at(2) - r * 1.6} x={376} y={32 + r * 142}><Card w={156} h={34} fill={c as string}><Label x={0} y={8} size={22} bold>{title}</Label></Card></Pop>
                {(names as string[]).map((n, i) => <Pop key={n} t={at(2) - r * 1.6 - 0.2 - i * 0.18} x={258 + i * 118} y={102 + r * 142}><Tool name={n} /></Pop>)}
              </g>
            ))
          )}
          <Actor m={m} who="guide" x={76} pose="open" from="rest" since={t} mood={last ? "happy" : "calm"} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      return (
        <>
          <Lab t={t} calm />
          {Object.keys(tools).map((name, i) => (
            <Pop key={name} t={t - 0.6 - i * 0.28} x={204 + (i % 3) * 116} y={62 + Math.floor(i / 3) * 100}>
              <g transform={`translate(0 ${Math.sin(t * 2 + i) * 3})`}><Tool name={name} /></g>
            </Pop>
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <Pop key={i} t={t - 3.6 - i * 0.28} x={196 + i * 62} y={280}>
              <path d="M-12 44 V-26" stroke="#8a5a3b" strokeWidth="6" strokeLinecap="round" /><path d={`M-10 -26 Q8 ${-32 + Math.sin(t * 5 + i) * 4} 28 -24 V4 Q8 ${-2 + Math.sin(t * 5 + i) * 4} -10 4 Z`} fill={[paint.coral, paint.amber, paint.teal, paint.plum, "#4a90c2"][i]} />
              <Label x={9} y={-3} size={22} bold color="#fff">{i + 1}</Label>
            </Pop>
          ))}
          <Duo m={m} guide={{ pose: "point", since: t, x: 72 }} assistant={{ pose: "think", since: t - 0.6, x: 568, mood: "curious", look: [Math.sin(t * 2) * 0.5 + 0.4, -0.4] }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["How fast?", "How fine?", "Needs surgery?"]} />,
  },

  A7: {
    puzzle: (m) => {
      const { t, at } = m;
      const tilt = 60 * ease(at(0) - 4.8, 0.8);
      const loud = tilt > 45;
      const rate = loud ? 0.28 : 2.6;
      return (
        <>
          <Lab t={t} calm />
          <rect x="142" y="38" width="138" height="122" rx="11" fill={paint.ink} />
          <rect x="150" y="46" width="122" height="106" rx="5" fill="#8b98a5" /><Stripes x={211} y={99} r={43} tilt={tilt} />
          <rect x="304" y="38" width="194" height="122" rx="14" fill={paint.night} />
          <Neuron x={386 + (loud ? Math.sin(t * 38) * 1.6 : 0)} y={100} size={0.88} arm={74} t={t} glow={beat(t, rate)} pulse={(t % rate) / (loud ? 0.28 : 0.7)} />
          <rect x="158" y="208" width="324" height="74" rx="10" fill={paint.ink} />
          {Array.from({ length: loud ? 18 : 2 }, (_, i) => {
            const x = loud ? 470 - i * 17 - ((t * 60) % 17) : 470 - ((t * 60 + i * 156) % 300);
            return <path key={i} d={`M${x} 262 V224`} stroke={paint.glow} strokeWidth="5" strokeLinecap="round" />;
          })}
          <path d="M170 264 H470" stroke="#5b6b7a" strokeWidth="3" />
          <Label x={320} y={312} size={23} bold>{loud ? "Again and again!" : "Nearly quiet"}</Label>
          <Duo m={m} guide={{ pose: "point", since: t, x: 70 }} assistant={{ pose: "cheer", from: "rest", since: at(1), x: 566, mood: at(1) > 0 ? "happy" : loud ? "wow" : "calm" }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const plotting = at(1) > 0;
      const k = plotting ? ease(at(1) - 0.4, 3.6) : 0;
      const u = plotting ? k : 0.5 + 0.5 * Math.sin(at(0) * 1.1 - 1.4);
      const now = bell(u, 0.45, 0.2);
      return (
        <>
          <Lab t={t} calm />
          <Whiteboard x={134} y={26} w={150} h={250} />
          <Stripes x={209} y={98} r={48} tilt={u * 170} />
          <path d={`M209 38 A60 60 0 0 1 ${209 + 60 * Math.sin((u * 170 * Math.PI) / 180)} ${98 - 60 * Math.cos((u * 170 * Math.PI) / 180)}`} stroke={paint.coral} strokeWidth="5" fill="none" strokeLinecap="round" />
          <Label x={209} y={214} size={46} bold color={now > 0.6 ? paint.coral : paint.ink}>{Math.round(2 + now * 38)}</Label><Label x={209} y={248} size={22}>spikes</Label>
          <Whiteboard x={306} y={26} w={318} h={250} />
          <Graph x={354} y={236} w={250} h={184} f={(x) => 0.05 + 0.84 * bell(x, 0.45, 0.2)} drawn={k} side="Spikes" bottom="Tilt">
            {k > 0 && <path d={`M0 0 ${Array.from({ length: 61 }, (_, i) => `L${((i / 60) * k * 250).toFixed(1)} ${(-(0.05 + 0.84 * bell((i / 60) * k, 0.45, 0.2)) * 184).toFixed(1)}`).join("")} L${k * 250} 0 Z`} fill={paint.teal} opacity="0.16" />}
            <Pop t={at(1) - 4.6} x={112} y={-170 + Math.sin(t * 5) * 4}><path d="M0 -32 V-6 M-10 -16 L0 -6 L10 -16" stroke={paint.coral} strokeWidth="7" /></Pop>
          </Graph>
          <Actor m={m} who="guide" x={70} pose="point" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const u = track(t, [[0.8, 0.1], [1.6, 0.22], [2.1, 0.34], [2.7, 0.62], [3.4, 0.62], [4, 0.45]]);
      const tested = [[0.6, 0.1], [1.6, 0.22], [2.1, 0.34], [2.9, 0.62], [4.1, 0.45]] as const;
      return (
        <>
          <Lab t={t} calm />
          <Whiteboard x={150} y={20} w={340} h={272} />
          <Stripes x={420} y={76} r={38} tilt={u * 170} />
          <Graph x={204} y={250} w={262} h={190} f={() => 0} drawn={0} side="Spikes" bottom="Tilt">
            {tested.map(([when, x]) => <Pop key={x} t={t - when} x={x * 262} y={-190 * (0.05 + 0.8 * bell(x, 0.45, 0.2))}><circle r="9" fill={x === 0.45 ? paint.coral : paint.teal} /></Pop>)}
            <Pop t={t - 4.5} x={118} y={-193}><path d="M0 -14 L4 -4 L15 -4 L6 3 L9 14 L0 7 L-9 14 L-6 3 L-15 -4 L-4 -4 Z" fill={paint.amber} /></Pop>
          </Graph>
          <Duo m={m} guide={{ pose: "open", since: t, x: 70 }} assistant={{ pose: t > 4.2 ? "cheer" : "hold", from: "hold", since: t > 4.2 ? t - 4.2 : t, x: 566, mood: t > 4.2 ? "wow" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Read a tuning curve", "Name its best tilt", "Know its limits"]} />,
  },
};
