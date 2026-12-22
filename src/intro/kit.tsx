import type { ReactNode } from "react";
import { ease, mix, paint, spring } from "./motion";
import { Label, Pop, Whiteboard } from "./props";
import { Paper } from "./sets";
import { Achieve, Notes, Picture, type Draw } from "./stage";

/** Pictures shared by the intros of the later tracks. Beside notes, a picture has x from 0 to 390 to use. */
type Note = Parameters<typeof Notes>[0]["items"][number];

/** The usual scene: a picture on the left, and notes on the right. */
export const Beside = ({ notes, children }: { notes: Note[]; children: ReactNode }) => (
  <>
    <Paper />
    {children}
    <Notes items={notes} />
  </>
);
export const achieve = (...items: string[]): Draw => (m) => <Achieve m={m} items={items} />;

/** A screen of code. Lines appear one by one, and `lit` marks the line that is running. */
export function Screen({ x = 14, y = 60, w = 368, lines, shown = lines.length, lit, bad, size = 22, children }: { x?: number; y?: number; w?: number; lines: string[]; shown?: number; lit?: number; bad?: number; size?: number; children?: ReactNode }) {
  const gap = size + 14;
  const h = lines.length * gap + 40;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect x="3" y="6" width={w} height={h} rx="12" fill={paint.ink} opacity="0.18" />
      <rect width={w} height={h} rx="12" fill={paint.ink} />
      {[0, 1, 2].map((i) => <circle key={i} cx={18 + i * 16} cy="14" r="4.5" fill={[paint.coral, paint.amber, paint.mint][i]} />)}
      {lines.slice(0, Math.max(0, Math.floor(shown))).map((l, i) => (
        <g key={i} transform={`translate(0 ${28 + i * gap})`}>
          {(lit === i || bad === i) && <rect x="6" width={w - 12} height={gap - 2} rx="6" fill={bad === i ? paint.coral : paint.teal} />}
          <text x="18" y={size + 2} fontSize={size} fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#fff" xmlSpace="preserve">{l}</text>
        </g>
      ))}
      {children}
    </g>
  );
}

/** A labelled drawer that holds one value. `open` above zero shows the value. */
export function Drawer({ x, y, name, value, open = 1, w = 110, color = paint.amber }: { x: number; y: number; name: string; value: ReactNode; open?: number; w?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect x={-w / 2 + 3} y="-27" width={w} height="60" rx="8" fill={paint.ink} opacity="0.18" />
      <rect x={-w / 2} y="-30" width={w} height="60" rx="8" fill={color} />
      <rect x={-w / 2 + 8} y="-22" width={w - 16} height="44" rx="5" fill="#fff" />
      <Pop t={open} x={0} y={0}><Label x={0} y={10} size={27} bold>{value}</Label></Pop>
      <Label x={0} y={54} size={20} bold>{name}</Label>
    </g>
  );
}

/** A row of numbered boxes. `lit` colours some of them. */
export function Cells({ x, y, values, lit, size = 54, numbers = true, shown = values.length }: { x: number; y: number; values: ReactNode[]; lit?: (i: number) => boolean; size?: number; numbers?: boolean; shown?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      {values.map((v, i) => i < shown && (
        <g key={i} transform={`translate(${i * (size + 6)} 0)`}>
          <rect width={size} height={size} rx="7" fill={lit?.(i) ? paint.teal : "#fff"} />
          <Label x={size / 2} y={size / 2 + 9} size={size * 0.44} bold color={lit?.(i) ? "#fff" : paint.ink}>{v}</Label>
          {numbers && <Label x={size / 2} y={size + 23} size={19}>{i}</Label>}
        </g>
      ))}
    </g>
  );
}

/** Upright bars on a base line. Heights run from 0 to 1. */
export function Columns({ x, y, w, h, heights, grow = 1, color = paint.teal, side, bottom, gap = 3 }: { x: number; y: number; w: number; h: number; heights: number[]; grow?: number; color?: string; side?: string; bottom?: string; gap?: number }) {
  const wide = w / heights.length;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      {heights.map((v, i) => <rect key={i} x={i * wide + gap / 2} width={Math.max(1, wide - gap)} y={-v * h * grow} height={v * h * grow} fill={color} />)}
      <path d={`M0 ${-h - 6} V0 H${w + 6}`} stroke={paint.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      {bottom && <Label x={w / 2} y={27} size={21}>{bottom}</Label>}
      {side && <text transform={`translate(-13 ${-h / 2}) rotate(-90)`} fontSize="21" fontWeight="500" textAnchor="middle" fill={paint.ink}>{side}</text>}
    </g>
  );
}

/** A slider as it looks in the labs. `at` runs from 0 to 1. */
export function Knob({ x, y, w = 240, at, label }: { x: number; y: number; w?: number; at: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect x="-20" y="-40" width={w + 40} height="68" rx="14" fill={paint.ink} />
      <Label x={w / 2} y={-14} size={20} bold color="#fff">{label}</Label>
      <path d={`M0 8 H${w}`} stroke="#5b6b7a" strokeWidth="9" strokeLinecap="round" />
      <circle cx={w * at} cy="8" r="13" fill={paint.coral} stroke="#fff" strokeWidth="4" />
    </g>
  );
}

/** Spikes on rows. Times run from 0 to 1. */
export function Rows({ x, y, w, rows, gap = 34, drawn = 1, color = paint.teal }: { x: number; y: number; w: number; rows: number[][]; gap?: number; drawn?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinecap="round">
      {rows.map((r, i) => (
        <g key={i} transform={`translate(0 ${i * gap})`}>
          <path d={`M0 0 H${w}`} stroke="#c9d3d8" strokeWidth="2" />
          {r.filter((s) => s <= drawn).map((s) => <path key={s} d={`M${s * w} -11 V11`} stroke={color} strokeWidth="5" />)}
        </g>
      ))}
    </g>
  );
}

/** An arrow that draws itself. */
export function Arrow({ from, to, k = 1, color = paint.plum, width = 6 }: { from: [number, number]; to: [number, number]; k?: number; color?: string; width?: number }) {
  if (k <= 0) return null;
  const [x, y] = [mix(from[0], to[0], k), mix(from[1], to[1], k)];
  const a = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${from[0]} ${from[1]} L${x} ${y}`} />
      <path d="M-13 -9 L0 0 L-13 9" transform={`translate(${x} ${y}) rotate(${a})`} />
    </g>
  );
}

/** A sheet for a chart, at the usual place beside notes. */
export const Board = ({ x = 14, y = 50, w = 368, h = 256, children }: { x?: number; y?: number; w?: number; h?: number; children: ReactNode }) => (
  <>
    <Whiteboard x={x} y={y} w={w} h={h} />
    {children}
  </>
);

/** Which item of a list is showing, when each lasts `every` seconds. It stops on the last. */
export const turn = (t: number, count: number, every = 1) => Math.min(count - 1, Math.max(0, Math.floor(t / every)));
export { ease, mix, paint, Picture, Pop, spring };

/** A curve on the usual board. `f` maps 0 to 1 across the board onto 0 to 1 up it. `k` is how much of it is drawn. */
export function Curve({ f, k = 1, color = paint.teal, x = 52, y = 262, w = 296, h = 176, axes = true, width = 6 }: { f: (u: number) => number; k?: number; color?: string; x?: number; y?: number; w?: number; h?: number; axes?: boolean; width?: number }) {
  const n = Math.round(60 * Math.min(1, Math.max(0, k)));
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {axes && <path d={`M${x} ${y - h - 8} V${y} H${x + w + 8}`} stroke={paint.ink} strokeWidth="4" />}
      {n > 0 && <polyline points={Array.from({ length: n + 1 }, (_, i) => `${(x + (i / 60) * w).toFixed(1)} ${(y - f(i / 60) * h).toFixed(1)}`).join(" ")} stroke={color} strokeWidth={width} />}
    </g>
  );
}
/** A place on a Curve that uses the usual size. */
export const spot = (u: number, v: number, small = false): [number, number] => (small ? [52 + u * 296, 200 - v * 140] : [52 + u * 296, 262 - v * 176]);
/** A straight line touching a curve, with its dot. */
export function Touch({ f, u, small, tilt, reach = 0.16 }: { f: (u: number) => number; u: number; small?: boolean; tilt?: number; reach?: number }) {
  const slope = tilt ?? (f(u + 0.001) - f(u - 0.001)) / 0.002;
  const r = Math.min(reach, 0.45 / Math.max(0.01, Math.abs(slope)));
  const [[x1, y1], [x2, y2], [x, y]] = [spot(u - r, f(u) - slope * r, small), spot(u + r, f(u) + slope * r, small), spot(u, f(u), small)];
  return <><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={paint.coral} strokeWidth="7" strokeLinecap="round" /><circle cx={x} cy={y} r="10" fill={paint.coral} stroke="#fff" strokeWidth="4" /></>;
}
/** The size of a Curve on the lower board that has a slider under it. */
export const low = { y: 200, h: 140 };
/** The usual scene of a slider under a board. */
export const Bench = ({ notes, at, label, children }: { notes: Note[]; at: number; label: string; children: ReactNode }) => (
  <Beside notes={notes}><Board y={24} h={206}>{children}</Board><Knob x={78} y={296} at={at} label={label} /></Beside>
);
/** Bold words in a picture. */
export const text = (x: number, y: number, words: string, size = 24, color: string = paint.ink) => <Label x={x} y={y} size={size} bold color={color}>{words}</Label>;
