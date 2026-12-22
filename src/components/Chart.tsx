import { useSyncExternalStore } from "react";

/** On a phone, charts are drawn narrower instead of shrunk, so that their words stay readable. */
const PHONE = "(max-width: 34rem)";
const watch = (tell: () => void) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", tell);
  return () => media.removeEventListener("change", tell);
};
const useWidth = () => (useSyncExternalStore(watch, () => window.matchMedia(PHONE).matches, () => false) ? 310 : 440);

export type Axis = { label: string; min: number; max: number; ticks?: number[] };
export type Tone = "main" | "other" | "faint";
type Point = readonly [number, number];
export type ChartProps = {
  /** What the chart shows, in words, for anyone who can't see it. */
  summary: string;
  x: Axis;
  y: Axis;
  lines?: { points: readonly Point[]; tone?: Tone; dashed?: boolean }[];
  dots?: { at: Point; tone?: Tone; small?: boolean }[];
  /** Upright bars. `from` and `to` are places on the x axis. */
  bars?: { from: number; to: number; high: number; low?: number; tone?: Tone }[];
  arrows?: { from: Point; to: Point; tone?: Tone; name?: string }[];
  /** Dashed lines right across, at one x or one y. */
  marks?: { x?: number; y?: number; label?: string }[];
  /** Shaded areas under a list of points, down to `y`, or to 0. */
  areas?: { points: readonly Point[]; tone?: Tone }[];
  labels?: { at: Point; text: string }[];
  tall?: number;
  /** Uses the same scale on both axes, for arrows and maps. */
  square?: boolean;
};

const ticksOf = (a: Axis) => a.ticks ?? [a.min, (a.min + a.max) / 2, a.max];
const word = (n: number) => String(Math.round(n * 1000) / 1000).replace("-", "−");

/** One chart for every lab: lines, dots, bars, arrows and shaded areas on two named axes. */
export function Chart({ summary, x, y, lines = [], dots = [], bars = [], arrows = [], marks = [], areas = [], labels = [], tall = 250, square }: ChartProps) {
  const W = useWidth();
  const box = { left: 58, right: square && W > 400 ? 58 : 14, top: 14, bottom: 48 };
  const wide = W - box.left - box.right;
  const H = square ? Math.round((wide * (y.max - y.min)) / (x.max - x.min)) + box.top + box.bottom : tall;
  const px = (v: number) => box.left + ((v - x.min) / (x.max - x.min)) * wide;
  const py = (v: number) => H - box.bottom - ((v - y.min) / (y.max - y.min)) * (H - box.top - box.bottom);
  const inside = (v: number) => Math.max(box.top - 4, Math.min(H - box.bottom, py(v)));
  const path = (points: readonly Point[]) => points.map(([a, b], i) => `${i ? "L" : "M"}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join("");
  const base = Math.max(y.min, Math.min(y.max, 0));
  return (
    <figure className="plot chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        {ticksOf(y).map((t) => (
          <g key={t}>
            <path className="grid" d={`M${box.left} ${py(t)} H${W - box.right}`} />
            <text x={box.left - 8} y={py(t) + 5} textAnchor="end">{word(t)}</text>
          </g>
        ))}
        {ticksOf(x).map((t) => (
          <g key={t}>
            {square && <path className="grid" d={`M${px(t)} ${box.top} V${H - box.bottom}`} />}
            <text x={Math.min(px(t), W - 2 - word(t).length * 4.5)} y={H - box.bottom + 20} textAnchor="middle">{word(t)}</text>
          </g>
        ))}
        {areas.map((a, i) => a.points.length > 1 && (
          <path key={i} className={`area ${a.tone ?? "main"}`} d={`${path(a.points)}L${px(a.points.at(-1)![0])} ${py(base)}L${px(a.points[0]![0])} ${py(base)}Z`} />
        ))}
        {bars.map((b, i) => (
          <rect key={i} className={`fill ${b.tone ?? "main"}`} x={px(b.from) + 0.75} width={Math.max(1, px(b.to) - px(b.from) - 1.5)}
            y={inside(Math.max(b.high, b.low ?? base))} height={Math.max(0, inside(Math.min(b.high, b.low ?? base)) - inside(Math.max(b.high, b.low ?? base)))} />
        ))}
        <path className="axis" d={`M${box.left} ${box.top} V${H - box.bottom} H${W - box.right}`} />
        {square && <path className="axis" d={`${x.min < 0 ? `M${px(0)} ${box.top} V${H - box.bottom}` : ""}${y.min < 0 ? `M${box.left} ${py(0)} H${W - box.right}` : ""}`} />}
        <text className="axis-name" x={box.left + wide / 2} y={H - 6} textAnchor="middle">{x.label}</text>
        <text className="axis-name" transform={`translate(15 ${(box.top + H - box.bottom) / 2}) rotate(-90)`} textAnchor="middle">{y.label}</text>
        {lines.map((l, i) => l.points.length > 1 && <path key={i} className={`line ${l.tone ?? "main"}${l.dashed ? " dashed" : ""}`} d={path(l.points)} />)}
        {marks.map((m, i) => (
          <g key={i}>
            <path className="mark-line" d={m.x !== undefined ? `M${px(m.x)} ${box.top} V${H - box.bottom}` : `M${box.left} ${py(m.y!)} H${W - box.right}`} />
            {m.label && (m.x !== undefined
              ? <text className="mark-name" x={px(m.x) + (m.x > (x.min + x.max) / 2 ? -6 : 6)} y={box.top + 14} textAnchor={m.x > (x.min + x.max) / 2 ? "end" : "start"}>{m.label}</text>
              : <text className="mark-name" x={W - box.right} y={py(m.y!) - 6} textAnchor="end">{m.label}</text>)}
          </g>
        ))}
        {arrows.map((a, i) => {
          const [x1, y1, x2, y2] = [px(a.from[0]), py(a.from[1]), px(a.to[0]), py(a.to[1])];
          const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
          return Math.hypot(x2 - x1, y2 - y1) < 2 ? <circle key={i} className={`dot ${a.tone ?? "main"}`} cx={x1} cy={y1} r="4" /> : (
            <g key={i}>
              <path className={`line ${a.tone ?? "main"}`} d={`M${x1} ${y1} L${x2} ${y2} M${x2} ${y2}`} />
              <path className={`fill ${a.tone ?? "main"}`} d="M1 0 L-12 -6 V6 Z" transform={`translate(${x2} ${y2}) rotate(${turn})`} />
              {a.name && <text className="mark-name" x={x2 + (x2 >= x1 ? 8 : -8)} y={y2 + (y2 > y1 ? 14 : -6)} textAnchor={x2 >= x1 ? "start" : "end"}>{a.name}</text>}
            </g>
          );
        })}
        {dots.map((d, i) => <circle key={i} className={`dot ${d.tone ?? "main"}`} cx={px(d.at[0])} cy={py(d.at[1])} r={d.small ? 3.5 : 6} />)}
        {labels.map((l) => <text key={l.text} className="mark-name" x={px(l.at[0])} y={py(l.at[1])} textAnchor="middle">{l.text}</text>)}
      </svg>
    </figure>
  );
}

/** Bars for a list of counts, each one step wide and centred on its number. */
export const columns = (heights: number[], tone?: Tone, first = 0) => heights.map((high, i) => ({ from: first + i - 0.5, to: first + i + 0.5, high, tone }));

/** Points of a smooth curve. */
export const curve = (f: (x: number) => number, from: number, to: number, points = 120): [number, number][] =>
  Array.from({ length: points + 1 }, (_, i) => { const at = from + ((to - from) * i) / points; return [at, f(at)]; });
