import type { ReactNode } from "react";
import type { Scene } from "../engine/schema";
import { beat, ease, mix, paint, spring, track } from "./motion";
import { Bubble, Card, Graph, Label, Neuron, Pop, Whiteboard } from "./props";
import { Inside, Lab } from "./sets";
import { Achieve, Actor, Duo, type Draw } from "./stage";

const colours = [paint.coral, paint.amber, paint.mint, "#8fc6e8", "#c3a4d6"];

/** A tall thermometer. `value` runs from -90 to 30. */
function Gauge({ x, y, value, h = 230, color = paint.coral, name }: { x: number; y: number; value: number; h?: number; color?: string; name?: string }) {
  const at = (v: number) => -((v + 90) / 120) * h;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect x="-15" y={-h - 14} width="30" height={h + 22} rx="15" fill="#fff" />
      <rect x="-8" y={at(value)} width="16" height={-at(value) + 6} rx="8" fill={color} />
      <circle cy="10" r="20" fill={color} />
      <circle cx="-6" cy="4" r="5" fill="#fff" opacity="0.6" />
      {[-90, -70, -50, -30, 0, 30].map((v) => <path key={v} d={`M17 ${at(v)} h${v === 0 ? 24 : 10}`} stroke={paint.ink} strokeWidth={v === 0 ? 5 : 3} />)}
      <Label x={58} y={at(0) + 8} size={23} bold>0</Label>
      <g transform={`translate(-22 ${at(value)})`}>
        <path d="M0 0 L-14 -9 V9 Z" fill={paint.ink} />
        <Label x={-40} y={8} size={25} bold>{Math.round(value)}</Label>
      </g>
      {name && <Label x={0} y={56} size={21} bold>{name}</Label>}
    </g>
  );
}

/** A round cake with some of its quarters eaten. */
function Cake({ x, y, r = 58 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <ellipse cy={r * 0.75} rx={r * 1.25} ry={r * 0.4} fill="#fff" />
      <path d={`M${-r} 0 V${r * 0.55} A${r} ${r * 0.55} 0 0 0 ${r} ${r * 0.55} V0 Z`} fill="#e3b27c" />
      <ellipse rx={r} ry={r * 0.55} fill={paint.rose} />
      <path d={`M0 ${-r * 0.55} A${r} ${r * 0.55} 0 0 0 0 ${r * 0.55} Z`} fill={paint.coral} />
      <path d={`M0 ${-r * 0.55} V${r * 1.1}`} stroke="#fff" strokeWidth="4" />
    </g>
  );
}

/** A box with a letter on its label. The number inside shows once `open` passes zero. */
function LetterBox({ x, y, letter, value, open, color }: { x: number; y: number; letter: string; value: string; open: number; color: string }) {
  const k = spring(open);
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      {open > 0 && <g transform={`translate(0 ${mix(0, -62, k)}) scale(${mix(0.4, 1, k)})`}><Card w={62} h={44}><Label x={0} y={10} size={28} bold>{value}</Label></Card></g>}
      <rect x="-36" y="-30" width="72" height="62" rx="7" fill={color} />
      <path d={`M-40 -30 h80 v-12 h-80 Z`} fill={color} transform={`rotate(${-112 * Math.min(1, k)} -40 -30)`} />
      <rect x="-22" y="-18" width="44" height="40" rx="5" fill="#fff" />
      <Label x={0} y={13} size={32} bold>{letter}</Label>
    </g>
  );
}

/** A sealed machine with a funnel, a slot and turning gears. `busy` shakes it. */
function Machine({ x, y, t, busy = 0, mark = "?", color = paint.violet, size = 1 }: { x: number; y: number; t: number; busy?: number; mark?: string; color?: string; size?: number }) {
  const shake = Math.sin(t * 45) * 2.5 * busy;
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${size})`} stroke="none">
      <path d="M-104 -66 H-52 L-64 -30 V8 H-92 V-30 Z" fill="#8793a0" transform="translate(-4 -24)" />
      <rect x="-80" y="-70" width="160" height="132" rx="18" fill={color} />
      <rect x="-80" y="-70" width="160" height="26" rx="13" fill="#fff" opacity="0.25" />
      <path d="M76 14 h40 l8 30 h-48 Z" fill="#8793a0" />
      <circle r="38" fill="#fff" />
      <Label x={0} y={17} size={48} bold color={paint.plum}>{mark}</Label>
      {[-54, 54].map((cx) => <g key={cx} transform={`translate(${cx} 42) rotate(${t * (busy ? 260 : 40) * Math.sign(cx)})`}><circle r="11" fill={paint.amber} />{[0, 60, 120].map((a) => <rect key={a} x="-14" y="-3" width="28" height="6" rx="2" fill={paint.amber} transform={`rotate(${a})`} />)}<circle r="4" fill={paint.ink} /></g>)}
      <circle cx="58" cy="-57" r="6" fill={busy > 0.2 ? paint.glow : paint.coral} />
      <path d="M-60 62 v16 M60 62 v16" stroke={paint.ink} strokeWidth="10" />
    </g>
  );
}

/** A number travelling through a machine and out again. */
const Ball = ({ x, y, text, color = paint.amber }: { x: number; y: number; text: ReactNode; color?: string }) => (
  <g transform={`translate(${x} ${y})`} stroke="none"><circle r="22" fill={color} /><circle cx="-7" cy="-8" r="5" fill="#fff" opacity="0.5" /><Label x={0} y={9} size={26} bold>{text}</Label></g>
);
function Feed({ t, x, y, goesIn, comesOut }: { t: number; x: number; y: number; goesIn: string; comesOut: string }) {
  if (t < 0) return null;
  if (t < 0.9) return <Ball x={x - 82} y={mix(y - 170, y - 74, ease(t, 0.8))} text={goesIn} />;
  if (t < 1.8) return null;
  const k = ease(t - 1.8, 0.7);
  return <Ball x={mix(x + 92, x + 140, k)} y={mix(y + 26, y + 60, k * k)} text={comesOut} color={paint.coral} />;
}
const busyAt = (t: number) => (t > 0.8 && t < 1.9 ? 1 : 0);

/** Two bars on an axis that starts at `from`. */
function TwoBars({ x, y, h, from }: { x: number; y: number; h: number; from: number }) {
  const tall = (v: number) => ((v - from) / (56 - from)) * h;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <path d={`M0 ${-h - 8} V0 H170`} stroke={paint.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="24" y={-tall(50)} width="50" height={tall(50)} fill="#8fc6e8" />
      <rect x="98" y={-tall(54)} width="50" height={tall(54)} fill={paint.coral} />
      <Label x={49} y={24} size={19}>Before</Label>
      <Label x={123} y={24} size={19}>After</Label>
    </g>
  );
}

/** Lockers in a row, each with a number on its door and a count inside. */
function Lockers({ x, y, counts, lit }: { x: number; y: number; counts: number[]; lit: (i: number) => boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      {counts.map((c, i) => (
        <g key={i} transform={`translate(${i * 64} 0)`}>
          <rect x="-28" y="-46" width="56" height="92" rx="6" fill={lit(i) ? paint.teal : "#93a4b5"} />
          <rect x="-19" y="-36" width="38" height="38" rx="4" fill="#fff" />
          <Label x={0} y={-7} size={28} bold>{c}</Label>
          <Label x={0} y={31} size={22} bold color="#fff">{i + 1}</Label>
        </g>
      ))}
    </g>
  );
}

/** The whiteboard at its usual place and size. */
const Sheet = ({ x = 142, y = 24, w = 356, h = 250 }) => <Whiteboard x={x} y={y} w={w} h={h} />;

/** Track B, Numbers and pictures. */
export const drawingsB: Record<string, Record<Scene["kind"], Draw>> = {
  B1: {
    puzzle: (m) => {
      const { t, at } = m;
      const wrong = at(1) > 1.6;
      return (
        <>
          <Lab t={t} calm />
          <Gauge x={260} y={278} value={mix(-90, -70, spring(at(0) - 1.6))} h={210} />
          <Gauge x={422} y={278} value={mix(-90, -50, spring(at(0) - 4.4))} h={210} color={paint.teal} />
          {wrong && <Pop t={at(1) - 1.6} x={260} y={36}><path d="M0 26 L-13 6 H-5 V-14 H5 V6 H13 Z" fill={paint.coral} /></Pop>}
          <Duo m={m} guide={{ pose: "open", since: t, x: 70, mood: "curious" }} assistant={{ pose: wrong ? "cheer" : "think", from: "think", since: wrong ? at(1) - 1.6 : t, x: 574, mood: wrong ? "happy" : "curious" }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const share = at(2) > -0.1;
      const value = at(1) > 0 ? track(at(1), [[0, -20], [0.7, -70], [2, -70], [3.2, -50]]) : track(at(0), [[1.5, 25], [3.4, 0], [5, 0], [7, -60], [8, -20]]);
      return (
        <>
          <Lab t={t} calm />
          {!share ? (
            <>
              <Gauge x={330} y={280} value={value} h={226} color={value < -60 ? "#5aa6d8" : value < 0 ? paint.teal : paint.coral} />
              {value < 0 && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 83 + Math.sin(t + i) * 12) % 640} cy={(i * 47 + t * 34) % 300} r={2.5 + (i % 3)} fill="#fff" stroke="none" opacity={Math.min(0.9, -value / 50)} />)}
              {at(1) > 0.8 && <Pop t={at(1) - 0.8} x={492} y={206}><Card w={150} h={42} fill="#bfe0f3"><Label x={0} y={9} bold>-70 colder</Label></Card></Pop>}
              {at(1) > 3 && <Pop t={at(1) - 3} x={492} y={148}><Card w={150} h={42} fill={paint.amber}><Label x={0} y={9} bold>-50 higher</Label></Card></Pop>}
            </>
          ) : (
            <>
              <Cake x={318} y={118} r={82} />
              {(["1/2", "0.5", "50%"] as const).map((w, i) => <Pop key={w} t={at(2) - [2, 2.8, 4][i]!} x={226 + i * 112} y={270}><Card w={96} h={54} fill={colours[i]}><Label x={0} y={11} size={31} bold>{w}</Label></Card></Pop>)}
            </>
          )}
          <Actor m={m} who="guide" x={78} pose="point" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const v = track(t, [[0.8, -70], [2, -45], [2.8, -45], [4, -80], [4.8, -80], [5.8, -60]]);
      const x = (n: number) => 178 + ((n + 90) / 100) * 284;
      return (
        <>
          <Lab t={t} calm />
          <Sheet h={200} />
          <rect x={x(-70)} y="146" width={x(-50) - x(-70)} height="18" fill={paint.mint} />
          <path d={`M${x(-90)} 164 H${x(10)}`} stroke={paint.ink} strokeWidth="5" strokeLinecap="round" />
          {[-90, -70, -50, -30, -10, 0].map((n) => <path key={n} d={`M${x(n)} 164 v11`} stroke={paint.ink} strokeWidth="4" />)}
          {[-70, -50, 0].map((n) => <Label key={n} x={x(n)} y={202} size={22} bold>{n}</Label>)}
          <g transform={`translate(${x(v)} 156)`}><path d="M0 0 L-15 -30 H15 Z" fill={paint.coral} /><circle cy="-46" r="25" fill={paint.coral} /><Label x={0} y={-38} size={23} bold color="#fff">{Math.round(v)}</Label></g>
          <Duo m={m} guide={{ pose: "open", since: t, x: 74 }} assistant={{ pose: "point", from: "rest", since: t - 0.6, x: 568, mood: "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Count below zero", "Compare shares"]} />,
  },

  B2: {
    puzzle: (m) => {
      const { t, at } = m;
      return (
        <>
          <Inside t={t} />
          <Neuron x={284} y={118} size={1.15} t={t} glow={beat(t, 0.24)} pulse={(t % 0.24) / 0.24} />
          <rect x="158" y="216" width="324" height="66" rx="10" fill={paint.ink} />
          {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${470 - i * 13 - ((t * 60) % 13)} 268 V232`} stroke={paint.glow} strokeWidth="4" strokeLinecap="round" />)}
          <Duo m={m} guide={{ pose: "think", since: t, x: 72, mood: "curious" }} assistant={{ pose: "hold", since: t, x: 566, mood: at(1) > 0 ? "worried" : "curious", look: [0.9, 0.5] }} />
          <g transform={`translate(534 ${236 + (at(1) > 0 ? Math.abs(Math.sin(t * 16)) * 3 : 0)})`} stroke="none"><rect x="-5" y="-34" width="10" height="12" rx="3" fill="#8793a0" /><circle r="23" fill="#fff" stroke={paint.coral} strokeWidth="6" /><path d="M0 0 V-14" stroke={paint.ink} strokeWidth="4" strokeLinecap="round" transform={`rotate(${t * 200})`} /></g>
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const unit = at(2) > -0.1;
      const place = at(1) > 0 ? Math.round(track(at(1), [[0.6, 0], [1.8, 1], [2.4, 1], [3, 2], [4, 2], [5.2, -1], [5.8, -1], [6.4, -2]])) : 0;
      const names = ["0.01 s", "0.1 s", "1 s", "10 s", "100 s"];
      return (
        <>
          <Lab t={t} calm />
          {!unit ? (
            <>
              {names.map((n, i) => {
                const k = spring(at(0) - 1 - i * 0.6);
                const w = 92 + i * 58;
                const y = 298 - i * 58;
                const here = at(1) > 0 && place === i - 2;
                return k > 0 && (
                  <g key={n} opacity={Math.min(1, k)}>
                    <rect x={386 - (w * k) / 2} y={y - 23} width={w * k} height="46" rx="9" fill={here ? paint.amber : colours[i]} opacity={at(1) > 0 && !here ? 0.5 : 1} />
                    <Label x={386} y={y + 9} size={here ? 29 : 24} bold>{n}</Label>
                  </g>
                );
              })}
              {at(0) > 4 && at(1) < 0 && [0, 1, 2, 3].map((i) => <Pop key={i} t={at(0) - 4 - i * 0.25} x={212 - i * 6} y={270 - i * 58}><Label x={0} y={8} size={24} bold color={paint.plum}>×10</Label></Pop>)}
            </>
          ) : (
            <>
              <Pop t={at(2) + 0.1} x={372} y={96}><Card w={220} h={70} fill={paint.amber}><Label x={0} y={13} size={34} bold>1 second</Label></Card></Pop>
              {Array.from({ length: 60 }, (_, i) => { const k = spring(at(2) - 2.2 - i * 0.012); return k > 0 && <rect key={i} x={222 + (i % 20) * 15} y={158 + Math.floor(i / 20) * 17} width="11" height={13 * k} rx="2" fill={i ? paint.teal : paint.coral} stroke="none" />; })}
              <Pop t={at(2) - 3} x={372} y={250}><Label x={0} y={0} size={28} bold>1000 milliseconds</Label></Pop>
            </>
          )}
          <Actor m={m} who="guide" x={78} pose="point" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const things: [string, ReactNode][] = [
        ["spike", <path key="a" d="M-22 12 H-8 L-3 -20 L3 16 L8 12 H22" stroke={paint.coral} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />],
        ["blink", <g key="b"><path d="M-22 0 Q0 -20 22 0 Q0 18 -22 0 Z" fill="#fff" stroke={paint.ink} strokeWidth="3.5" /><circle r="7" fill={paint.teal} /></g>],
        ["heartbeat", <path key="c" d="M0 18 C-34 -6 -16 -26 0 -10 C16 -26 34 -6 0 18 Z" fill={paint.coral} transform={`scale(${1 + beat(t, 0.9) * 0.15})`} />],
        ["song", <g key="d" fill={paint.plum}><ellipse cx="-10" cy="13" rx="8" ry="6" /><ellipse cx="13" cy="9" rx="8" ry="6" /><path d="M-3 13 V-18 L20 -22 V9" stroke={paint.plum} strokeWidth="5" fill="none" /></g>],
      ];
      return (
        <>
          <Lab t={t} calm />
          <path d="M150 238 H490" stroke={paint.ink} strokeWidth="6" strokeLinecap="round" />
          {things.map(([name, icon], i) => {
            const k = ease(t - 1.2 - i * 1.1, 0.7);
            return (
              <g key={name}>
                <circle cx={186 + i * 90} cy="238" r="9" fill={k > 0.9 ? paint.teal : "#fff"} stroke={paint.ink} strokeWidth="4" />
                {k > 0 && <g transform={`translate(${186 + i * 90} ${mix(20, 160, k)})`}><Card w={78} h={84} fill="#fff"><g transform="translate(0 -11)">{icon}</g><Label x={0} y={34} size={16} bold>{name}</Label></Card></g>}
              </g>
            );
          })}
          <Label x={186} y={282} size={21} bold>tiny</Label><Label x={456} y={282} size={21} bold>long</Label>
          <Duo m={m} guide={{ pose: "open", since: t, x: 74 }} assistant={{ pose: "point", from: "hold", since: t - 1, x: 570 }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Read huge and tiny", "Speed into waiting"]} />,
  },

  B3: {
    puzzle: (m) => {
      const { t, at } = m;
      const shock = at(1) > 0;
      return (
        <>
          <Lab t={t} calm />
          <Machine x={322} y={250} t={t} mark="V" color="#7d8fb3" size={0.95} />
          <g transform={`translate(322 98) rotate(${-4 + Math.sin(t * 2) * 1.5})`}><Card w={280} h={96} fill="#fff3bf"><Label x={0} y={15} size={42} bold>V = E + R × I</Label></Card><rect x="-30" y="-58" width="60" height="22" fill={paint.rose} opacity="0.85" /></g>
          <Duo m={m} guide={{ pose: "point", since: t, x: 72 }} assistant={{ pose: shock ? "shrug" : "rest", from: "rest", since: at(1), x: 566, mood: shock ? "worried" : "curious", look: [0.9, -0.6] }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const back = at(2) > -0.1;
      const boxes: [string, string][] = [["V", "-50"], ["E", "-70"], ["R", "2"], ["I", "10"]];
      return (
        <>
          <Lab t={t} calm />
          {boxes.map(([letter, value], i) => (
            <LetterBox key={letter} x={208 + i * 112} y={196} letter={letter} color={colours[i]!}
              value={back && i === 3 && at(2) < 5 ? "?" : value} open={i === 3 && at(1) < 0 ? at(0) - 3 : at(1) - [2.2, 0.4, 0.8, -9][i]!} />
          ))}
          {["=", "+", "×"].map((s, i) => <Label key={s} x={264 + i * 112} y={208} size={36} bold>{s}</Label>)}
          {at(1) > 2.4 && !back && <Pop t={at(1) - 2.4} x={376} y={62}><Label x={0} y={0} size={31} bold>-50 = -70 + 2 × 10</Label></Pop>}
          {back && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <Pop t={at(2) - 1.4} x={376} y={52}><Label x={0} y={0} size={26} bold>{at(2) > 4 ? "20 ÷ 2 = 10" : "-50 is 20 above -70"}</Label></Pop>
              <Pop t={at(2) - 1.2} x={376} y={270}><path d="M150 -10 Q0 40 -150 -10 m2 22 l-4 -22 l22 -2" stroke={paint.plum} strokeWidth="8" fill="none" /><Label x={0} y={48} size={23} bold color={paint.plum}>undo, last step first</Label></Pop>
            </g>
          )}
          <Actor m={m} who="guide" x={74} pose={back ? "open" : "point"} from="point" since={back ? at(2) : t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const at = Math.min(3, Math.max(0, Math.floor((t - 1) / 1.3)));
      return (
        <>
          <Lab t={t} calm />
          <Sheet h={210} />
          {["V", "E", "R", "I"].map((l, i) => {
            const empty = i === at;
            return (
              <g key={l} transform={`translate(${194 + i * 84} 120)`} stroke="none">
                <rect x="-29" y="-36" width="58" height="58" rx="9" fill={empty ? "#fff" : colours[i]} stroke={empty ? paint.coral : "none"} strokeWidth="5" strokeDasharray="9 7" />
                <Label x={0} y={5} size={empty ? 38 : 25} bold color={empty ? paint.coral : paint.ink}>{empty ? "?" : ["-50", "-70", "2", "10"][i]}</Label>
                <Label x={0} y={58} size={26} bold>{l}</Label>
                {i < 3 && <Label x={42} y={4} size={26} bold>{["=", "+", "×"][i]}</Label>}
              </g>
            );
          })}
          <Duo m={m} guide={{ pose: "open", since: t, x: 74 }} assistant={{ pose: "think", since: t - 0.5, x: 568, mood: t > 5 ? "happy" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Put the numbers in", "Work backwards"]} />,
  },

  B4: {
    puzzle: (m) => {
      const { t, at } = m;
      const doubt = at(1) > 0;
      return (
        <>
          <Lab t={t} calm />
          <g transform={`translate(326 ${mix(-160, 150, spring(t))}) rotate(${Math.sin(t * 1.6) * 1.5})`} stroke="none">
            <rect x="-134" y="-130" width="272" height="264" rx="6" fill={paint.ink} opacity="0.16" transform="translate(5 7)" />
            <rect x="-134" y="-130" width="268" height="260" rx="6" fill={paint.paper} />
            <Label x={0} y={-92} size={30} bold color={paint.coral}>Twice as much!</Label>
            <TwoBars x={-82} y={92} h={142} from={46} />
          </g>
          {doubt && <Pop t={at(1) - 0.4} x={170} y={62}><circle r="26" fill={paint.amber} /><Label x={0} y={13} size={38} bold>?</Label></Pop>}
          <Duo m={m} guide={{ pose: "think", from: "rest", since: at(1), x: 72, mood: doubt ? "curious" : "calm" }} assistant={{ pose: "cheer", from: "rest", since: t, x: 568, mood: "happy", hop: doubt ? 0 : beat(t, 1.1) * 12 }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const cut = at(2) > -0.1;
      const from = cut ? track(at(2), [[1, 0], [3.2, 46], [5, 46]]) : 0;
      const k = ease(at(1) - 1, 1.2);
      const l = ease(at(1) - 2.8, 1);
      return (
        <>
          <Lab t={t} calm />
          <Sheet x={168} w={430} h={256} />
          {!cut ? (
            <Graph x={236} y={232} w={320} h={172} f={(u) => 0.15 + 0.75 * u} drawn={ease(at(0) - 0.8, 1.6)} side="Spikes" bottom="Time">
              {at(0) > 3 && at(1) < 0 && <path d="M0 -178 V0 H326" stroke={paint.coral} strokeWidth="7" opacity={0.5 + 0.5 * Math.sin(t * 6)} />}
              {k > 0 && <path d={`M192 0 V${-172 * 0.6 * k}`} stroke={paint.coral} strokeWidth="5" strokeDasharray="9 8" />}
              {l > 0 && <path d={`M192 ${-172 * 0.6} H${192 - 192 * l}`} stroke={paint.coral} strokeWidth="5" strokeDasharray="9 8" />}
              {k > 0.95 && <circle cx="192" cy={-172 * 0.6} r="9" fill={paint.coral} />}
            </Graph>
          ) : (
            <>
              <TwoBars x={250} y={226} h={162} from={from} />
              <Label x={222} y={232} size={24} bold color={from > 1 ? paint.coral : paint.ink}>{Math.round(from)}</Label>
              <Pop t={at(2) - 3.4} x={512} y={130}><Card w={130} h={76} fill={paint.rose}><Label x={0} y={-6} size={22} bold>looks</Label><Label x={0} y={24} size={27} bold>double</Label></Card></Pop>
            </>
          )}
          <Actor m={m} who="guide" x={78} pose="point" since={t} mood={cut ? "curious" : "happy"} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const from = track(t, [[1, 0], [2.8, 46], [3.8, 46], [5.4, 0], [6, 0], [7, 40]]);
      return (
        <>
          <Lab t={t} calm />
          <Sheet x={164} w={312} h={204} y={20} />
          <TwoBars x={240} y={186} h={140} from={from} />
          <Label x={212} y={192} size={23} bold>{Math.round(from)}</Label>
          <rect x="164" y="240" width="312" height="72" rx="14" fill={paint.ink} />
          <Label x={320} y={267} size={21} bold color="#fff">Axis starts at</Label>
          <path d="M200 290 H440" stroke="#5b6b7a" strokeWidth="9" strokeLinecap="round" />
          <circle cx={200 + (240 * from) / 50} cy="290" r="14" fill={paint.coral} stroke="#fff" strokeWidth="4" />
          <Duo m={m} guide={{ pose: "open", since: t, x: 74 }} assistant={{ pose: "hold", since: t - 0.5, x: 562, mood: from > 40 ? "wow" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Name the axes", "Read a value", "Spot a stretched one"]} />,
  },

  B5: {
    puzzle: (m) => {
      const { t, at } = m;
      const [one, two] = [at(0) - 2.2, at(0) - 5];
      return (
        <>
          <Lab t={t} calm />
          <Machine x={312} y={226} t={t} busy={busyAt(one) || busyAt(two)} />
          {two < 0 ? <Feed t={one} x={312} y={226} goesIn="2" comesOut="8" /> : <Feed t={two} x={312} y={226} goesIn="4" comesOut="16" />}
          {two > 0 && <Pop t={two} x={330} y={36}><Card w={150} h={44}><Label x={0} y={10} bold>2 gives 8</Label></Card></Pop>}
          {two > 0 && <Pop t={two - 2.2} x={330} y={88}><Card w={150} h={44}><Label x={0} y={10} bold>4 gives 16</Label></Card></Pop>}
          <Duo m={m} guide={{ pose: "point", since: t, x: 74 }} assistant={{ pose: "wave", from: "rest", since: at(1), x: 574, mood: at(1) > 0 ? "happy" : "curious" }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const shapes = at(1) > -0.1;
      const go = at(0) - 2;
      return (
        <>
          <Lab t={t} calm />
          {!shapes ? (
            <>
              <Machine x={356} y={220} t={t} busy={busyAt(go % 2.7)} mark="f" color={paint.teal} />
              <Feed t={go < 0 ? -1 : go % 2.7} x={356} y={220} goesIn={go < 2.7 ? "3" : "5"} comesOut={go < 2.7 ? "12" : "20"} />
            </>
          ) : (
            ([
              ["line", at(1) - 2.4, (u: number) => 0.05 + 0.85 * u, paint.teal],
              ["curve", at(1) - 5, (u: number) => (0.95 * u) / (u + 0.12), paint.plum],
              ["threshold", at(2) - 1, (u: number) => (u < 0.55 ? 0.04 : 0.85), paint.coral],
            ] as const).map(([name, when, f, c], i) => (
              <Pop key={name} t={at(1) - i * 0.25 + 0.1} x={222 + i * 156} y={148}>
                <Card w={144} h={190}><g transform="translate(-52 40)"><Graph x={0} y={0} w={106} h={106} f={f} drawn={ease(when, 1.4)} side="" bottom="" color={c} /></g><Label x={0} y={78} size={24} bold color={c}>{name}</Label></Card>
              </Pop>
            ))
          )}
          {at(2) > 4.4 && <Neuron x={350} y={296} size={0.5} t={t} glow={beat(t, 0.6)} pulse={(t % 0.6) / 0.6} />}
          <Actor m={m} who="guide" x={74} pose="point" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const names = ["line", "threshold", "curve"];
      return (
        <>
          <Lab t={t} calm />
          {[0, 1, 2].map((i) => {
            const named = t - 2.4 - i * 1;
            return (
              <g key={i}>
                <Machine x={208 + i * 118} y={204 - (i % 2) * 26} t={t + i} busy={t > 1 + i && t < 2.4 + i ? 1 : 0} mark={named > 0 ? "✓" : "?"} color={[paint.teal, paint.coral, paint.violet][i]} size={0.58} />
                <Pop t={named} x={208 + i * 118} y={98 - (i % 2) * 26}><Card w={116} h={38}><Label x={0} y={8} size={22} bold>{names[i]}</Label></Card></Pop>
              </g>
            );
          })}
          <Duo m={m} guide={{ pose: "open", since: t, x: 72 }} assistant={{ pose: "hold", since: t, x: 572, mood: t > 4.4 ? "happy" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Tell shapes apart", "Choose good tests"]} />,
  },

  B6: {
    puzzle: (m) => {
      const { t, at } = m;
      const level = mix(1, 0.5, ease(at(0) - 2.2, 2.2));
      return (
        <>
          <Lab t={t} calm />
          <g transform="translate(320 300)" strokeLinejoin="round">
            <path d="M-84 -210 L-62 0 H62 L84 -210 Z" fill="#fff" fillOpacity="0.8" />
            <path d={`M${-62 - 21 * level} ${-200 * level} q${20} ${Math.sin(t * 4) * 5} ${(124 + 42 * level) / 2} 0 t${(124 + 42 * level) / 2} 0 L62 -3 H-62 Z`} fill={paint.teal} stroke="none" />
            <path d="M-84 -210 L-62 0 H62 L84 -210" fill="none" stroke={paint.ink} strokeWidth="6" strokeLinecap="round" />
            {[0, 1, 2, 3].map((i) => { const k = (t * 1.2 + i / 4) % 1; return <circle key={i} cx={66 + k * 34} cy={-24 + k * k * 30} r={6 - k * 3} fill={paint.teal} />; })}
            {level < 0.99 && <path d="M-100 -200 V-100" stroke={paint.coral} strokeWidth="6" strokeDasharray="10 9" strokeLinecap="round" />}
          </g>
          <Bubble t={at(1) - 0.4} x={438} y={50} lines={["Next: empty!"]} />
          <Duo m={m} guide={{ pose: "point", since: t, x: 74, mood: "curious" }} assistant={{ pose: at(1) > 0 ? "open" : "rest", from: "rest", since: at(1), x: 568, mood: at(1) > 0 ? "happy" : "calm" }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const grow = at(1) > -0.1 && at(2) < -0.1;
      const count = at(2) > -0.1;
      const doubled = Math.max(0, Math.min(3, Math.floor((at(1) - 1.6) / 1.1)));
      return (
        <>
          <Lab t={t} calm />
          {!grow && !count && [64, 32, 16, 8].map((v, i) => {
            const k = spring(at(0) - [0.6, 3.4, 4.6, 5.6][i]!);
            return k > 0 && <g key={v}><rect x={184 + i * 108} y={290 - v * 3.5 * k} width="76" height={v * 3.5 * k} rx="6" fill={colours[i]} /><Label x={222 + i * 108} y={280 - v * 3.5 * k} size={28} bold>{v}</Label></g>;
          })}
          {grow && Array.from({ length: 2 ** doubled }, (_, i) => {
            const across = [1, 2, 2, 4][doubled]!;
            const down = 2 ** doubled / across;
            return <g key={i} transform={`translate(${374 + ((i % across) - (across - 1) / 2) * 96} ${158 + (Math.floor(i / across) - (down - 1) / 2) * 96 + Math.sin(t * 3 + i) * 3}) scale(${mix(0.6, 1, spring(at(1) - 1.6 - doubled * 1.1 + (doubled ? 0 : 3)))})`}><circle r="40" fill={paint.cell} /><circle r="15" fill={paint.cellDark} /><circle cx="-14" cy="-15" r="7" fill="#fff" opacity="0.5" /></g>;
          })}
          {grow && <Label x={374} y={284} size={34} bold>{2 ** doubled}</Label>}
          {count && [1, 2, 4, 8].map((v, i) => (
            <g key={v}>
              <Pop t={at(2) + 0.1 - i * 0.2} x={208 + i * 112} y={128}><Card w={78} h={70} fill={colours[i]}><Label x={0} y={13} size={36} bold>{v}</Label></Card></Pop>
              {i > 0 && <Pop t={at(2) - 1.2 - i * 0.7} x={152 + i * 112} y={196}><path d="M-46 -14 Q0 32 46 -14 m-20 4 l20 -4 l2 20" stroke={paint.plum} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Label x={0} y={42} size={28} bold color={paint.plum}>{i}</Label></Pop>}
            </g>
          ))}
          {count && <Pop t={at(2) - 4.6} x={376} y={294}><Card w={316} h={44} fill="#fff"><Label x={0} y={10} size={26} bold>3 doublings: logarithm</Label></Card></Pop>}
          <Actor m={m} who="guide" x={74} pose="open" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const k = ease(t - 4.6, 1.4);
      const drawn = t < 2.6 ? ease(t - 0.8, 1.6) : ease(t - 2.8, 1.5);
      const f = (u: number) => (t < 2.7 ? 0.95 * 0.5 ** (u * 5) : mix(0.95 * 2 ** (u * 5 - 5), 0.05 + 0.9 * u, k));
      return (
        <>
          <Lab t={t} calm />
          <Sheet x={154} w={332} h={256} />
          <Graph x={206} y={236} w={254} h={176} f={f} drawn={drawn} side={k > 0.5 ? "Doublings" : "Value"} bottom="Steps" color={t < 2.7 ? paint.plum : paint.teal} />
          <Duo m={m} guide={{ pose: "point", since: t, x: 72 }} assistant={{ pose: k > 0.6 ? "cheer" : "think", from: "think", since: k > 0.6 ? t - 5.4 : t, x: 570, mood: k > 0.6 ? "wow" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Spot multiplying", "Count back"]} />,
  },

  B7: {
    puzzle: (m) => {
      const { t, at } = m;
      return (
        <>
          <Lab t={t} calm />
          <g transform={`translate(320 ${mix(-120, 140, spring(t - 0.2))}) rotate(${Math.sin(t * 1.4) * 2})`}>
            <Card w={290} h={150} fill="#fff3bf"><Label x={0} y={20} size={48} bold color={paint.plum}>x̄ = Σ xᵢ ÷ N</Label></Card>
          </g>
          {[4, 7, 3, 6, 5].map((c, i) => <Pop key={i} t={at(0) - 2.6 - i * 0.2} x={200 + i * 60} y={272}><Card w={48} h={48} fill={colours[i]}><Label x={0} y={11} size={30} bold>{c}</Label></Card></Pop>)}
          <Duo m={m} guide={{ pose: "point", since: t, x: 72 }} assistant={{ pose: "think", from: "rest", since: at(1) + 0.4, x: 572, mood: at(1) > 0 ? "wow" : "curious", look: [Math.sin(t * 3) * 0.6 + 0.4, -0.5] }} />
        </>
      );
    },
    principle: (m) => {
      const { t, at } = m;
      const doors = at(2) > -0.1;
      const chosen = Math.min(4, Math.max(0, Math.floor((at(2) - 0.6) / 0.9)));
      return (
        <>
          <Lab t={t} calm />
          {!doors ? (
            <>
              <Pop t={t} x={250} y={150}><Card w={150} h={170} fill={paint.plum}><Label x={0} y={42} size={118} bold color="#fff">Σ</Label></Card></Pop>
              <Pop t={at(1) - 0.9} x={250} y={266}><Label x={0} y={0} size={28} bold>sigma</Label></Pop>
              {at(1) > 1.8 ? <Bubble t={at(1) - 1.8} x={462} y={126} lines={["Add these up!"]} tail="left" /> : <Pop t={at(0) - 1.4} x={452} y={150}><Card w={190} h={100}><path d="M-70 -20 H70 M-70 4 H50 M-70 28 H60" stroke="#93a4b5" strokeWidth="9" strokeLinecap="round" /></Card></Pop>}
            </>
          ) : (
            <>
              <Lockers x={226} y={200} counts={[4, 7, 3, 6, 5]} lit={(i) => i === chosen} />
              <Label x={354} y={104} size={62} bold color={paint.plum}>x</Label><Label x={384} y={118} size={38} bold color={paint.coral}>{chosen + 1}</Label>
            </>
          )}
          <Actor m={m} who="guide" x={74} pose="point" since={t} />
        </>
      );
    },
    do: (m) => {
      const { t } = m;
      const counts = [4, 7, 3, 6, 5];
      const [from, to] = t < 3 ? [0, 2] : t < 4.8 ? [1, 3] : [0, 4];
      const shown = counts.slice(from, to + 1);
      return (
        <>
          <Lab t={t} calm />
          <Lockers x={192} y={92} counts={counts} lit={(i) => t > 1 && i >= from && i <= to} />
          {t > 1.4 && <g transform="translate(320 212)"><Card w={350} h={62}><Label x={0} y={11} size={31} bold>{shown.join(" + ")} = {shown.reduce((a, b) => a + b, 0)}</Label></Card></g>}
          <Duo m={m} guide={{ pose: "open", since: t, x: 72 }} assistant={{ pose: "point", from: "rest", since: t - 1, x: 574, mood: t > 4.8 ? "happy" : "curious" }} />
        </>
      );
    },
    achieve: (m) => <Achieve m={m} items={["Read Σ out loud", "Find x₃ in a list", "Ready for Python"]} />,
  },
};
