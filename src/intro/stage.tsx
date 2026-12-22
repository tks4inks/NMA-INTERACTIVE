import type { ReactNode } from "react";
import { ease, paint, spring } from "./motion";
import { Label, Pop } from "./props";
import { Paper } from "./sets";

/** `t` is seconds since the scene began. `at(n)` is seconds since its line n began, and is negative before. */
export type Moment = { t: number; at: (line: number) => number };
export type Draw = (m: Moment) => ReactNode;

/** Moves a whole picture. Beside notes, its middle should sit near x = 200. On its own, near x = 320. */
export const Picture = ({ x = 0, y = 0, children }: { x?: number; y?: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>;

/** A short description. It appears once `t` passes zero. Each line holds about 18 letters. */
type Note = { t: number; lines: string[]; idea?: boolean };
export const note = (t: number, ...lines: string[]): Note => ({ t, lines });
/** The tempting wrong idea, in the Assistant's voice. */
export const idea = (t: number, ...lines: string[]): Note => ({ t, lines, idea: true });

/** Description cards: down the right-hand side, or in a row along the bottom. */
export function Notes({ items, row = false }: { items: Note[]; row?: boolean }) {
  const w = row ? 200 : 226;
  const tall = (n: Note) => n.lines.length * 25 + (n.idea ? 48 : 26);
  const all = items.map(tall);
  const total = all.reduce((a, b) => a + b, 0) + (items.length - 1) * 16;
  return items.map((n, i) => {
    const h = all[i]!;
    const x = row ? 320 + (i - (items.length - 1) / 2) * (w + 8) : 508;
    const y = row ? 346 - h / 2 : 180 - total / 2 + all.slice(0, i).reduce((a, b) => a + b + 16, 0) + h / 2;
    const top = -h / 2 + (n.idea ? 56 : 32);
    return (
      <Pop key={n.lines.join()} t={n.t} x={x} y={y}>
        <rect x={-w / 2 + 2} y={-h / 2 + 4} width={w} height={h} rx="8" fill={paint.ink} opacity="0.16" stroke="none" />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="8" fill={n.idea ? "#fff0cf" : "#fff"} stroke={n.idea ? paint.coral : "none"} strokeWidth="3" strokeDasharray="8 6" />
        {!n.idea && <rect x={-w / 2} y={-h / 2} width="8" height={h} rx="4" fill={paint.teal} stroke="none" />}
        {n.idea && <Label x={0} y={-h / 2 + 27} size={18} bold color="#b03c22">Tempting idea</Label>}
        {n.lines.map((l, j) => <Label key={l} x={n.idea ? 0 : 4} y={top + j * 25} size={21} bold>{l}</Label>)}
      </Pop>
    );
  });
}

/** The closing scene: what the learner will be able to do, ticked off one by one. */
export function Achieve({ m, items }: { m: Moment; items: string[] }) {
  const { t } = m;
  const h = items.length * 50 + 44;
  return (
    <>
      <Paper />
      <g transform={`translate(320 ${188 + (1 - spring(t + 0.1)) * -60}) scale(1.25) translate(-170 ${-h / 2})`} stroke="none">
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
    </>
  );
}
