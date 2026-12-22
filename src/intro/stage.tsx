import type { ReactNode } from "react";
import { Person, type PersonProps } from "./cast";
import { ease, paint, spring } from "./motion";
import { Confetti } from "./props";
import { Lab } from "./sets";

/**
 * `t` is seconds since the scene began. `at(n)` is seconds since its line n began, and is negative before.
 * `voice` is how open the speaker's mouth is, from 0 to 1.
 */
export type Moment = { t: number; at: (line: number) => number; who?: "guide" | "assistant"; voice: number };
export type Draw = (m: Moment) => ReactNode;

type Extra = Partial<PersonProps>;
/** One character, already talking, listening and looking at the right moments. */
export function Actor({ m, who, ...rest }: { m: Moment; who: "guide" | "assistant" } & Extra) {
  const home = who === "guide" ? { x: 78 } : { x: 562, flip: true };
  const talking = m.who === who;
  return <Person {...home} who={who} t={m.t} voice={talking ? m.voice : 0} mood={talking ? "happy" : "calm"} look={[0.8, -0.1]} {...rest} />;
}
export function Duo({ m, guide, assistant }: { m: Moment; guide?: Extra; assistant?: Extra }) {
  return (
    <>
      <Actor m={m} who="guide" {...guide} />
      <Actor m={m} who="assistant" {...assistant} />
    </>
  );
}

/** The closing scene: what the learner will be able to do, ticked off one by one. */
export function Achieve({ m, items }: { m: Moment; items: string[] }) {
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
