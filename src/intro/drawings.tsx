import type { ReactNode } from "react";
import type { Scene } from "../engine/schema";
import { Achieve, Bubble, Cast, ease, Graph, Label, Mouse, Neuron, Pop, Stick, Stripes, Wheel } from "./figures";

/** `t` is seconds since the scene began. `at(n)` is seconds since its line n began, and is negative before. */
export type Draw = (p: { t: number; at: (line: number) => number; who?: "guide" | "assistant" }) => ReactNode;

/** Fires for a moment every `every` seconds: 1 at the start, fading to 0. */
const beat = (t: number, every: number) => (t < 0 ? 0 : Math.max(0, 1 - (t % every) / 0.35));
const bell = (u: number, middle: number, width: number) => Math.exp(-(((u - middle) / width) ** 2));
const climb = (u: number) => 0.04 + 0.92 / (1 + Math.exp(-(u - 0.5) * 12));

function Magnifier({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M20 20 L46 46" strokeWidth="9" />
      <circle r="28" fill="var(--sheet)" fillOpacity="0.6" />
    </g>
  );
}

const levelIcons: [string, ReactNode][] = [
  ["Molecule", <g key="m"><path d="M-12 8 L0 -10 L14 6" /><circle cx="-12" cy="8" r="7" fill="var(--sheet)" /><circle cy="-10" r="7" fill="var(--sheet)" /><circle cx="14" cy="6" r="7" fill="var(--sheet)" /></g>],
  ["Cell", <Neuron key="c" x={0} y={0} size={0.42} arm={60} />],
  ["Circuit", <g key="n"><path d="M-18 -10 L16 -14 L4 16 Z" /><circle cx="-18" cy="-10" r="8" fill="var(--sheet)" /><circle cx="16" cy="-14" r="8" fill="var(--sheet)" /><circle cx="4" cy="16" r="8" fill="var(--sheet)" /></g>],
  ["Brain", <path key="b" d="M-26 8 Q-34 -12 -14 -18 Q-4 -30 10 -20 Q30 -18 28 2 Q26 16 8 14 Q-6 22 -26 8 Z M-10 -16 Q-2 -6 -12 2 M10 -18 Q4 -4 16 4" fill="var(--sheet)" />],
  ["Behaviour", <Mouse key="a" x={6} y={18} t={0} size={0.55} />],
];

/** Voltage in a leaky cell that fires each time it fills, as a height from 0 to 1. */
function filling(u: number, cycles: number) {
  const phase = (u * cycles) % 1;
  return phase > 0.93 ? 1 : 0.12 + 0.48 * (1 - Math.exp(-phase * 3));
}

const Threshold = ({ w, y }: { w: number; y: number }) => <path d={`M0 ${y} L${w} ${y}`} strokeDasharray="9 9" strokeWidth="3" stroke="var(--plum)" />;

function Tool({ x, y, label, children }: { x: number; y: number; label: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-52" y="-46" width="104" height="92" rx="8" fill="var(--sheet)" />
      <g transform="translate(0 -10)">{children}</g>
      <Label x={0} y={36} size={21}>{label}</Label>
    </g>
  );
}
const toolIcons: Record<string, ReactNode> = {
  Spikes: <path d="M-34 10 L-14 10 L-10 -22 L-6 14 L0 10 L14 10 L18 -22 L22 14 L34 10" />,
  LFP: <path d="M-34 0 Q-25 -26 -17 0 T0 0 T17 0 T34 0" />,
  EEG: <><path d="M-20 14 A22 22 0 0 1 22 14" />{[-18, 1, 20].map((x) => <circle key={x} cx={x} cy={x === 1 ? -8 : 4} r="5" fill="var(--teal)" stroke="none" />)}</>,
  MEG: <><circle cy="6" r="14" /><path d="M-24 14 Q-26 -22 0 -22 Q26 -22 24 14" stroke="var(--teal)" strokeWidth="6" /></>,
  fMRI: <><circle r="25" /><circle r="14" /><path d="M-34 10 L34 10" stroke="var(--teal)" strokeWidth="6" /></>,
  Calcium: <>{[[-20, -8], [0, 8], [18, -10], [-6, -18], [26, 10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="var(--teal)" stroke="none" />)}</>,
};

const dayCards = ["Question", "Prediction", "Task", "Record", "Compare"];

export const drawings: Record<string, Record<Scene["kind"], Draw>> = {
  A1: {
    puzzle: ({ t, at, who }) => {
      const turn = ease(t - 1.8, 0.8);
      return (
        <>
          <Cast t={t} who={who} guide="point" assistant="cheer" turn={ease(at(who === "assistant" ? 1 : 0))} />
          <Stripes x={235} y={95} r={44} />
          <Stripes x={405} y={95} r={44} strength={0.25} />
          <Mouse x={300} y={300} t={t} size={1.1} />
          <Wheel x={380} y={290} turn={-75 * turn} />
          {turn > 0 && <path d={`M345 215 L${345 - 85 * turn} 180 m20 -6 l-20 6 l12 16`} stroke="var(--teal)" strokeWidth="6" />}
          <Pop t={at(1) - 0.3} x={490} y={230}><Magnifier x={0} y={0} /></Pop>
        </>
      );
    },
    principle: ({ t, at, who }) => (
      <>
        <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
        {levelIcons.map(([name, icon], i) => (
          <Pop key={name} t={at(1) - [0, 0.9, 2.2, 3.6, 5][i]!} x={165 + i * 100} y={262 - i * 46}>
            <g transform="scale(1.15)">{icon}</g>
            <Label x={0} y={56} size={22}>{name}</Label>
          </Pop>
        ))}
        {at(1) < 0 && <Pop t={at(0) - 0.6} x={345} y={175}>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-100 + i * 14} y={70 - i * 40} width={200 - i * 28} height="34" rx="4" fill="var(--sheet)" />)}
        </Pop>}
        {at(2) > 0 && (() => {
          const i = 4 - 2 * ease(at(2) - 0.5, 1.4);
          return <Magnifier x={165 + i * 100} y={262 - i * 46} size={1.5} />;
        })()}
      </>
    ),
    do: ({ t, at, who }) => {
      const k = ease(at(0) - 1, 3);
      return (
        <>
          <Cast t={t} who={who} guide="point" assistant="think" turn={ease(t)} />
          <circle cx="320" cy="125" r="88" fill="var(--sheet)" />
          {levelIcons.map(([name, icon], i) => {
            const near = Math.max(0, 1 - Math.abs(k * 4 - i));
            return near > 0 && <g key={name} opacity={near} transform={`translate(320 125) scale(${1.6 + near * 0.8})`}>{icon}</g>;
          })}
          {[0, 1, 2, 3, 4].map((i) => (
            <Pop key={i} t={at(0) - 3.6 - i * 0.3} x={200 + i * 60} y={280}>
              <rect x="-24" y="-28" width="48" height="56" rx="4" fill="var(--sheet)" />
              <Label x={0} y={10} size={30}>?</Label>
            </Pop>
          ))}
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["Hear the question", "Pick the right level"]} />,
  },

  A2: {
    puzzle: ({ t, at, who }) => (
      <>
        <Cast t={t} who={who} guide="point" assistant="shrug" turn={ease(at(who === "assistant" ? 1 : 0))} />
        {[[200, 60], [440, 70], [180, 250], [455, 235], [330, 45], [320, 300]].map(([x, y], i) => (
          <Pop key={i} t={t - 0.6 - i * 0.35} x={x!} y={y!}><Neuron x={0} y={0} size={0.5} glow={beat(t + i, 2.2)} arm={56} /></Pop>
        ))}
        <Neuron x={290} y={165} size={1.25} glow={beat(t, 1.6)} />
        <Label x={320} y={135 - 20} size={34}>{at(0) > 4 ? "?" : ""}</Label>
      </>
    ),
    principle: ({ t, at, who }) => {
      const level = at(2) > 0 ? filling(at(2) / 6, 3) : at(1) > 0 ? 0.12 + 0.4 * Math.abs(Math.sin(at(1) * 1.5)) : 0.12;
      const fired = level === 1;
      return (
        <>
          <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
          <g transform="translate(215 290)">
            <path d="M-60 -190 L-60 0 L60 0 L60 -190" fill="var(--sheet)" />
            <rect x="-57" y={-190 * level} width="114" height={190 * level - 2} fill="var(--teal)" opacity="0.55" stroke="none" />
            {at(1) > 0 && <><path d="M0 -240 L0 -205 m-10 -12 l10 12 l10 -12" stroke="var(--teal)" /><path d="M62 -20 L92 -8" strokeDasharray="6 8" strokeDashoffset={-t * 30} /></>}
            {at(1) > 0 && <Label x={112} y={8} size={22}>leak</Label>}
            {at(1) > 0 && <Label x={48} y={-218} size={22}>input</Label>}
            {at(2) > 0 && <path d="M-78 -118 L78 -118" strokeDasharray="9 9" stroke="var(--plum)" />}
          </g>
          {at(2) > 0 && (
            <Graph x={385} y={290} w={210} h={190} f={(u) => filling(u, 3)} drawn={Math.min(1, at(2) / 6)} side="Voltage" bottom="Time">
              <Threshold w={210} y={-118} />
              <Label x={130} y={-205} size={24} color="var(--teal)">{fired || at(2) > 2.5 ? "spike!" : ""}</Label>
            </Graph>
          )}
          {at(1) < 0 && <Pop t={at(0) - 1} x={440} y={190}>
            <rect x="-70" y="-34" width="130" height="68" rx="8" fill="var(--sheet)" /><rect x="60" y="-14" width="14" height="28" fill="currentColor" />
            <Label x={-34} y={10} size={34}>-</Label><Label x={30} y={11} size={34}>+</Label>
          </Pop>}
        </>
      );
    },
    do: ({ t, who }) => {
      const push = ease(t - 1, 3.5);
      return (
        <>
          <Cast t={t} who={who} guide="idle" assistant="hold" turn={ease(t)} />
          <Graph x={190} y={225} w={270} h={170} f={(u) => (push < 0.4 ? 0.12 + push * u * 1.1 : filling(u, 2 + Math.round(push * 4)))} side="Voltage" bottom="">
            <Threshold w={270} y={-105} />
          </Graph>
          <path d="M200 290 L450 290" strokeWidth="6" />
          <circle cx={200 + 250 * push} cy="290" r="15" fill="var(--teal)" />
          <Label x={325} y={332} size={24}>Push</Label>
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["Neuron", "Resting voltage", "Threshold", "Spike"]} />,
  },

  A3: {
    puzzle: ({ t, at, who }) => (
      <>
        <Cast t={t} who={who} guide="point" assistant="cheer" turn={ease(at(who === "assistant" ? 1 : 0))} />
        <Neuron x={215} y={170} glow={beat(t, 1.8)} arm={80} />
        <Neuron x={430} y={170} arm={52} />
        <Pop t={at(0) - 2.2} x={342} y={170}>
          <path d="M-14 -70 L-14 -40 M22 -70 L22 -40 M-14 -55 L22 -55" stroke="var(--plum)" />
          <Label x={4} y={-82} size={24}>gap</Label>
        </Pop>
        <Pop t={at(0) - 5} x={342} y={245}><Label x={0} y={0} size={44}>?</Label></Pop>
        {at(1) > 0.4 && <path d={`M${300 + 90 * ease(at(1) - 0.4, 1)} ${165 - 28 * Math.sin(Math.PI * ease(at(1) - 0.4, 1))} l12 -20 l-4 16 l14 0 l-18 24 l4 -18 z`} fill="var(--plum)" stroke="none" />}
      </>
    ),
    principle: ({ t, at, who }) => {
      const stop = at(2) > 0;
      const go = at(1) > 0 && !stop;
      const colour = stop ? "var(--plum)" : "var(--teal)";
      const level = go ? 0.25 + 0.5 * ease(at(1) - 0.8, 1.6) : stop ? 0.75 - 0.6 * ease(at(2) - 0.5, 1.2) : 0.25;
      return (
        <>
          <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
          <path d="M130 130 L235 130 Q262 95 285 105 L285 215 Q262 225 235 190 L130 190" fill="var(--sheet)" />
          <path d="M385 85 Q350 160 385 235 L470 235 L470 85 Z" fill="var(--sheet)" />
          {Array.from({ length: 9 }, (_, i) => {
            const k = ((t * 0.55 + i / 9) % 1);
            return at(0) > 1.5 && <circle key={i} cx={270 + k * 100} cy={125 + ((i * 37) % 80)} r="6" fill={colour} stroke="none" opacity={1 - k * 0.5} />;
          })}
          <g transform="translate(550 235)">
            <rect x="-22" y="-160" width="44" height="160" rx="6" fill="var(--sheet)" />
            <rect x="-20" y={-158 * level} width="40" height={158 * level} fill={colour} stroke="none" opacity="0.6" />
            <path d="M-34 -130 L34 -130" strokeDasharray="7 7" />
          </g>
          <Label x={330} y={290} size={30} color={colour}>{stop ? "Stop: inhibition" : go ? "Go: excitation" : at(0) > 1.5 ? "neurotransmitter" : ""}</Label>
        </>
      );
    },
    do: ({ t, who }) => {
      const quiet = ease(t - 4, 1.6);
      return (
        <>
          <Cast t={t} who={who} guide="idle" assistant="hold" turn={ease(t)} />
          <Neuron x={320} y={110} size={1.3} glow={beat(t, 0.6) * (1 - quiet)} />
          {[["Go", 0.9 * ease(t - 0.6, 1.2), "var(--teal)", 230], ["Stop", 0.9 * quiet, "var(--plum)", 285]].map(([name, k, c, y]) => (
            <g key={name as string} transform={`translate(0 ${y as number})`}>
              <Label x={205} y={9} size={26}>{name}</Label>
              <path d="M250 0 L450 0" strokeWidth="6" />
              <circle cx={250 + 200 * (k as number)} r="15" fill={c as string} />
            </g>
          ))}
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["How neurons talk", "Why brakes matter"]} />,
  },

  A4: {
    puzzle: ({ t, at, who }) => (
      <>
        <Cast t={t} who={who} guide="think" assistant="point" turn={ease(at(who === "assistant" ? 1 : 0))} />
        {[1, 0.5, 0.2, 0.07, 0].map((s, i) => <Stripes key={s} x={175 + i * 73} y={130} r={32} strength={s} />)}
        <Pop t={at(1) - 0.6} x={357} y={135}><path d="M0 -75 L0 75" stroke="var(--plum)" strokeWidth="6" /></Pop>
        <Pop t={at(1) - 1.4} x={250} y={240}><Label x={0} y={0}>see</Label></Pop>
        <Pop t={at(1) - 2.2} x={430} y={240}><Label x={0} y={0}>don’t see</Label></Pop>
      </>
    ),
    principle: ({ t, at, who }) => {
      const n = at(1) > 0 ? Math.min(20, Math.floor(at(1) / 0.2)) : 0;
      const yes = (i: number) => [0, 2, 3, 5, 7, 8, 11, 12, 14, 17, 18, 19].includes(i);
      return (
        <>
          <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
          <Stripes x={215} y={150} r={48} strength={at(1) > 0 && at(1) < 4.4 ? (Math.sin(at(1) * 15) > 0 ? 0.25 : 0.05) : 0.25} />
          <Stick who="assistant" x={330} t={t} size={0.9} pose="point" turn={at(1) > 0 ? Math.abs(Math.sin(at(1) * 4)) : 0} flip />
          {Array.from({ length: n }, (_, i) => (
            <g key={i} transform={`translate(${425 + (i % 5) * 40} ${80 + Math.floor(i / 5) * 40})`}>
              {yes(i) ? <path d="M-10 0 L-2 9 L12 -11" stroke="var(--teal)" strokeWidth="6" /> : <circle r="8" strokeWidth="3" />}
            </g>
          ))}
          <Pop t={at(2) - 1.4} x={505} y={270}><Label x={0} y={0} size={34}>12 of 20</Label></Pop>
          <Pop t={at(2) - 2.6} x={505} y={312}><Label x={0} y={0} size={34} color="var(--teal)">60%</Label></Pop>
        </>
      );
    },
    do: ({ t, who }) => {
      const k = ease(t - 1, 5);
      return (
        <>
          <Cast t={t} who={who} guide="point" assistant="think" turn={ease(t)} />
          <Stripes x={320} y={62} r={40} strength={k} />
          <Graph x={200} y={290} w={250} h={160} f={climb} drawn={k} side="Seen" bottom="Strength" />
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["Read the curve", "Say how often"]} />,
  },

  A5: {
    puzzle: ({ t, at, who }) => (
      <>
        <Cast t={t} who={who} guide="think" assistant="shrug" turn={ease(at(who === "guide" ? 1 : 0))} />
        {Array.from({ length: 7 }, (_, i) => (
          <Pop key={i} t={t - i * 0.14} x={310 + ((i * 29) % 40) - 20} y={310 - i * 24}>
            <rect x="-90" y="-11" width="180" height="22" rx="3" fill="var(--sheet)" />
            <path d="M-76 0 L-30 0 L-26 -7 L-22 7 L-18 0 L40 0 L44 -7 L48 7 L52 0 L76 0" strokeWidth="2" />
          </Pop>
        ))}
        <Bubble t={at(0) - 2.2} x={420} y={55} lines={["What was", "my question?"]} />
      </>
    ),
    principle: ({ t, at, who }) => (
      <>
        <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
        {at(1) < 0 ? (
          <g transform={`translate(360 0) rotate(${Math.sin(t * 1.4) * 9} 0 110)`}>
            <path d="M-150 110 L150 110" strokeWidth="6" />
            <path d="M-150 110 L-190 190 L-110 190 Z M150 110 L110 190 L190 190 Z" fill="var(--sheet)" />
            <Label x={-150} y={178} size={26}>yes</Label>
            <Label x={150} y={178} size={26}>no</Label>
          </g>
        ) : (
          dayCards.map((name, i) => {
            const when = [at(1) - 0.8, at(1) - 2.8, at(2) - 1, at(2) - 2.2, at(2) - 2.9][i]!;
            return (
              <Pop key={name} t={when} x={205 + i * 42} y={60 + i * 58}>
                <rect x="-75" y="-23" width="190" height="46" rx="5" fill="var(--sheet)" />
                <Label x={20} y={9} size={26}>{`${i + 1}. ${name}`}</Label>
              </Pop>
            );
          })
        )}
        {at(1) < 0 && <path d="M360 110 L360 320 M310 320 L410 320" strokeWidth="6" />}
      </>
    ),
    do: ({ t, who }) => {
      const k = ease(t - 2.2, 2);
      const from = [3, 0, 4, 1, 2];
      return (
        <>
          <Cast t={t} who={who} guide="idle" assistant="point" turn={ease(t)} />
          {dayCards.map((name, i) => (
            <g key={name} transform={`translate(320 ${50 + (from[i]! + (i - from[i]!) * k) * 58}) rotate(${(1 - k) * (i % 2 ? 5 : -6)})`}>
              <rect x="-95" y="-23" width="190" height="46" rx="5" fill="var(--sheet)" />
              <Label x={0} y={9} size={26}>{name}</Label>
            </g>
          ))}
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["Follow every step", "Spot a missing one"]} />,
  },

  A6: {
    puzzle: ({ t, at, who }) => (
      <>
        <Cast t={t} who={who} guide="point" assistant="shrug" turn={ease(at(who === "assistant" ? 1 : 0))} />
        <path d="M150 90 Q320 10 490 90" strokeWidth="6" />
        {[0, 1, 2].map((row) => Array.from({ length: 7 + row }, (_, i) => (
          <circle key={`${row}-${i}`} cx={320 + (i - (6 + row) / 2) * 38} cy={215 + row * 40 + Math.sin(t * 5 + i * 2 + row) * 3} r="12"
            fill={row === 2 && i === 4 && at(0) > 5 ? "var(--teal)" : "var(--sheet)"} strokeWidth="3" />
        )))}
        <Pop t={at(0) - 2.8} x={320} y={52}><path d="M0 0 L0 48" /><rect x="-11" y="46" width="22" height="36" rx="11" fill="var(--plum)" /></Pop>
        <Pop t={at(0) - 5} x={345} y={290}><rect x="-7" y="-14" width="14" height="24" rx="7" fill="var(--plum)" /></Pop>
      </>
    ),
    principle: ({ t, at, who }) => {
      const phase = at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0;
      const tip = phase === 0 ? Math.sin(t * 1.5) * 10 : 10 * (at(1) < 2.8 ? -1 : 1) * ease(at(1) < 2.8 ? at(1) : at(1) - 2.8);
      return (
        <>
          <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
          {phase < 2 ? (
            <>
              <path d="M365 120 L365 310 M310 310 L420 310" strokeWidth="6" />
              <g transform={`translate(365 120) rotate(${tip})`}>
                <path d="M-150 0 L150 0" strokeWidth="6" />
                <g transform={`translate(-150 0) rotate(${-tip})`}><path d="M0 0 L-45 75 L45 75 Z" fill="var(--sheet)" /><Label x={0} y={106} size={26}>Fast, fine</Label></g>
                <g transform={`translate(150 0) rotate(${-tip})`}><path d="M0 0 L-45 75 L45 75 Z" fill="var(--sheet)" /><Label x={0} y={106} size={26}>Whole brain</Label></g>
              </g>
            </>
          ) : (
            [["Surgery", ["Spikes", "LFP", "Calcium"]], ["No surgery", ["EEG", "MEG", "fMRI"]]].map(([title, names], r) => (
              <g key={title as string}>
                <Pop t={at(2) - r * 1.2} x={345} y={40 + r * 155}><Label x={0} y={0} size={27}>{title}</Label></Pop>
                {(names as string[]).map((n, i) => <Pop key={n} t={at(2) - r * 1.2 - i * 0.15} x={220 + i * 125} y={105 + r * 155}><Tool x={0} y={0} label={n}>{toolIcons[n]}</Tool></Pop>)}
              </g>
            ))
          )}
        </>
      );
    },
    do: ({ t, who }) => (
      <>
        <Cast t={t} who={who} guide="point" assistant="think" turn={ease(t)} />
        {Object.entries(toolIcons).map(([name, icon], i) => (
          <Pop key={name} t={t - 0.4 - i * 0.3} x={200 + (i % 3) * 120} y={70 + Math.floor(i / 3) * 108}><Tool x={0} y={0} label={name}>{icon}</Tool></Pop>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <Pop key={i} t={t - 3 - i * 0.3} x={200 + i * 60} y={285}><path d="M-12 28 L-12 -24 L18 -14 L-12 -2" fill="var(--teal)" /></Pop>
        ))}
      </>
    ),
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["How fast?", "How fine?", "Needs surgery?"]} />,
  },

  A7: {
    puzzle: ({ t, at, who }) => {
      const tilt = 55 * ease(at(0) - 3.6, 0.9);
      const loud = tilt > 45;
      return (
        <>
          <Cast t={t} who={who} guide="point" assistant="cheer" turn={ease(at(who === "assistant" ? 1 : 0))} />
          <Stripes x={215} y={120} r={52} tilt={tilt} />
          <Neuron x={380} y={120} glow={loud ? beat(t, 0.3) : beat(t, 3)} />
          <path d="M160 255 L480 255" strokeWidth="3" />
          {Array.from({ length: loud ? 16 : 2 }, (_, i) => <path key={i} d={`M${loud ? 170 + i * 20 : 210 + i * 170} 255 l0 -34`} strokeWidth="5" />)}
          <Label x={320} y={290} size={24}>{loud ? "Many spikes" : "Nearly quiet"}</Label>
        </>
      );
    },
    principle: ({ t, at, who }) => {
      const k = at(1) > 0 ? ease(at(1) - 0.4, 3) : 0;
      const tilt = at(1) > 0 ? k * 170 : 170 * Math.abs(Math.sin(at(0) * 0.5));
      const now = bell(tilt / 170, 0.45, 0.2);
      return (
        <>
          <Stick who="guide" x={60} t={t} pose="point" talking={who === "guide"} />
          <Stripes x={195} y={130} r={46} tilt={tilt} />
          <Label x={195} y={225} size={26}>{`${Math.round(2 + now * 38)} spikes`}</Label>
          <Graph x={330} y={280} w={250} h={190} f={(u) => 0.05 + 0.9 * bell(u, 0.45, 0.2)} drawn={k} side="Spikes" bottom="Tilt">
            <Pop t={at(1) - 4} x={112} y={-195}><path d="M0 -30 L0 0 m-10 -12 l10 12 l10 -12" stroke="var(--plum)" strokeWidth="6" /></Pop>
          </Graph>
        </>
      );
    },
    do: ({ t, who }) => {
      const u = 0.1 + 0.35 * ease(t - 0.8, 2.6);
      return (
        <>
          <Cast t={t} who={who} guide="idle" assistant="point" turn={ease(t)} />
          <Stripes x={320} y={58} r={44} tilt={u * 170} />
          <Graph x={195} y={295} w={250} h={160} f={(x) => 0.05 + 0.85 * bell(x, 0.45, 0.2)} drawn={0} side="Spikes" bottom="Tilt">
            {[0.1, 0.18, 0.26, 0.34, 0.4, 0.45].filter((x) => x <= u + 0.001).map((x) => <circle key={x} cx={x * 250} cy={-160 * (0.05 + 0.85 * bell(x, 0.45, 0.2))} r="8" fill="var(--teal)" />)}
          </Graph>
        </>
      );
    },
    achieve: ({ t, who }) => <Achieve t={t} who={who} items={["Read a tuning curve", "Name what it answers", "Know its limits"]} />,
  },
};
