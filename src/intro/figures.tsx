import { useId, type ReactNode } from "react";

/** Building blocks for the cartoons. Everything is drawn from the time, so any moment can be shown. */

/** Goes smoothly from 0 to 1, over `length` seconds after time zero. */
export function ease(t: number, length = 0.5) {
  const x = Math.min(1, Math.max(0, t / length));
  return x * x * (3 - 2 * x);
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Point = [number, number];
const poses = {
  idle: [[-24, -50], [24, -50]],
  point: [[-22, -52], [50, -106]],
  cheer: [[-36, -138], [36, -138]],
  shrug: [[-44, -86], [44, -86]],
  think: [[-22, -58], [13, -104]],
  hold: [[-10, -66], [30, -72]],
} satisfies Record<string, [Point, Point]>;
export type Pose = keyof typeof poses;

/** A bent arm or leg between two points, made of two equal bones. */
function limb([x1, y1]: Point, [x2, y2]: Point, bone: number, bend: 1 | -1) {
  const d = Math.max(0.01, Math.hypot(x2 - x1, y2 - y1));
  const out = Math.sqrt(Math.max(0, bone ** 2 - (d / 2) ** 2)) * bend;
  const ex = (x1 + x2) / 2 - ((y2 - y1) / d) * out;
  const ey = (y1 + y2) / 2 + ((x2 - x1) / d) * out;
  return `M${x1} ${y1} L${ex.toFixed(1)} ${ey.toFixed(1)} L${x2} ${y2}`;
}

type StickProps = {
  who: "guide" | "assistant";
  x: number;
  y?: number;
  t: number;
  pose?: Pose;
  from?: Pose; // the pose to move out of
  turn?: number; // 0 is `from`, 1 is `pose`
  talking?: boolean;
  flip?: boolean;
  size?: number;
};

export function Stick({ who, x, y = 335, t, pose = "idle", from = "idle", turn = 1, talking, flip, size = 1 }: StickProps) {
  const hand = (i: 0 | 1): Point => [mix(poses[from][i][0], poses[pose][i][0], turn), mix(poses[from][i][1], poses[pose][i][1], turn)];
  const wave = talking ? Math.sin(t * 7) * 3 : 0;
  const [lx, ly] = hand(0);
  const [rx, ry] = hand(1);
  const sway = Math.sin(t * 1.6 + x) * 1.2 + (talking ? Math.sin(t * 9) * 0.8 : 0);
  const mouth = talking ? 2 + Math.abs(Math.sin(t * 11)) * 5 : 1;
  const blink = (t + x / 100) % 3.4 < 0.13 ? 0.15 : 1;
  const accent = who === "guide" ? "var(--teal)" : "var(--plum)";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`} className="stick">
      <path d={limb([0, -52], [-15, 0], 28, 1)} />
      <path d={limb([0, -52], [15, 0], 28, -1)} />
      <g transform={`translate(${sway} 0)`}>
        <path d="M0 -52 L0 -102" />
        <path d={limb([0, -92], [lx, ly + wave], 27, ly < -92 ? -1 : 1)} />
        <path d={limb([0, -92], [rx, ry - wave], 27, ry < -92 ? 1 : -1)} />
        <circle cx="0" cy="-122" r="21" fill="var(--sheet)" />
        <ellipse cx="5" cy="-111" rx="5" ry={mouth} fill="currentColor" stroke="none" />
        {[-3, 11].map((ex) => (
          <ellipse key={ex} cx={ex} cy="-125" rx="2.6" ry={2.8 * blink} fill="currentColor" stroke="none" />
        ))}
        {who === "guide" ? (
          <>
            <g strokeWidth="2">
              <circle cx="-3" cy="-125" r="7" />
              <circle cx="11" cy="-125" r="7" />
            </g>
            <path d="M-9 -100 Q0 -94 10 -100 M4 -97 L10 -76" stroke={accent} strokeWidth="8" />
          </>
        ) : (
          <>
            <path d="M-9 -141 L-14 -154 M-1 -143 L-1 -158 M7 -142 L12 -154" strokeWidth="4" />
            <path d="M0 -100 L-7 -104 L-7 -95 Z M0 -100 L7 -104 L7 -95 Z" fill={accent} stroke={accent} strokeWidth="2" />
          </>
        )}
      </g>
    </g>
  );
}

/** The two characters, one on each side, whoever is speaking. */
export function Cast(props: { t: number; who?: "guide" | "assistant"; guide?: Pose; assistant?: Pose; turn?: number }) {
  return (
    <>
      <Stick who="guide" x={75} t={props.t} pose={props.guide} turn={props.turn} talking={props.who === "guide"} />
      <Stick who="assistant" x={565} t={props.t} pose={props.assistant} turn={props.turn} talking={props.who === "assistant"} flip />
    </>
  );
}

/** Appears by growing a little, once `t` passes zero. */
export function Pop({ t, x, y, children }: { t: number; x: number; y: number; children: ReactNode }) {
  const k = ease(t, 0.35);
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${mix(0.6, 1, k)})`} opacity={k}>
      {children}
    </g>
  );
}

export function Label({ x, y, children, size = 25, color }: { x: number; y: number; children: ReactNode; size?: number; color?: string }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor="middle" fill={color ?? "currentColor"} stroke="none">
      {children}
    </text>
  );
}

export function Bubble({ t, x, y, lines, tail = "right" }: { t: number; x: number; y: number; lines: string[]; tail?: "left" | "right" }) {
  const w = Math.max(...lines.map((l) => l.length)) * 12.5 + 34;
  const h = lines.length * 30 + 20;
  const s = tail === "right" ? 1 : -1;
  return (
    <Pop t={t} x={x} y={y}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="16" fill="var(--sheet)" />
      <path d={`M${s * (w / 2 - 46)} ${h / 2 - 1.5} L${s * (w / 2 - 12)} ${h / 2 + 20} L${s * (w / 2 - 22)} ${h / 2 - 1.5}`} fill="var(--sheet)" />
      {lines.map((l, i) => (
        <Label key={l} x={0} y={-h / 2 + 34 + i * 30}>
          {l}
        </Label>
      ))}
    </Pop>
  );
}

export function Mouse({ x, y, t, size = 1 }: { x: number; y: number; t: number; size?: number }) {
  const twitch = Math.sin(t * 12) * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d={`M-40 -8 Q-78 ${-4 + Math.sin(t * 2) * 8} -84 -34`} />
      <path d="M-42 0 Q-48 -44 -6 -44 Q22 -44 48 -14 Q50 0 38 0 Z" fill="var(--sheet)" />
      <circle cx="4" cy="-45" r="12" fill="var(--sheet)" />
      <circle cx="26" cy="-24" r="3" fill="currentColor" stroke="none" />
      <path d={`M44 -10 L62 ${-16 + twitch} M44 -8 L62 ${-4 - twitch}`} strokeWidth="2" />
    </g>
  );
}

/** A striped disc, like the pictures in the real experiment. */
export function Stripes({ x, y, r, tilt = 0, strength = 1 }: { x: number; y: number; r: number; tilt?: number; strength?: number }) {
  const clip = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <circle r={r} fill="var(--sheet)" />
      <clipPath id={clip}>
        <circle r={r} />
      </clipPath>
      <g opacity={strength} strokeWidth={r * 0.25} strokeLinecap="butt" clipPath={`url(#${clip})`}>
        {[-0.75, -0.25, 0.25, 0.75].map((b) => (
          <path key={b} d={`M${b * r} ${-r} V${r}`} />
        ))}
      </g>
      <circle r={r} strokeWidth="2.5" />
    </g>
  );
}

export function Wheel({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle r="26" fill="var(--sheet)" />
      <path d="M-26 0 L26 0 M0 -26 L0 26" strokeWidth="3" />
    </g>
  );
}

/** A neuron with branches on the left and a long arm to the right. `glow` runs from 0 to 1. */
export function Neuron({ x, y, glow = 0, size = 1, arm = 90 }: { x: number; y: number; glow?: number; size?: number; arm?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-20 -14 L-46 -34 M-34 -25 L-38 -46 M-24 2 L-56 4 M-20 14 L-44 36 M-32 25 L-54 24" />
      <path d={`M24 0 L${arm} 0 M${arm} 0 L${arm + 14} -12 M${arm} 0 L${arm + 14} 12`} />
      <circle r="26" fill="var(--sheet)" />
      <circle r="26" fill="var(--teal)" opacity={glow} stroke="none" />
      <circle r="26" />
      <circle r="7" fill="currentColor" stroke="none" />
    </g>
  );
}

/** Steps along a graph line: fine enough to catch the narrow top of a spike. */
const GRAIN = 240;

/** Axes with a line that draws itself, from 0 to 1. Points use the 0 to 1 range on both sides. */
export function Graph(props: { x: number; y: number; w: number; h: number; f: (u: number) => number; drawn?: number; side: string; bottom: string; children?: ReactNode }) {
  const { x, y, w, h, f, drawn = 1 } = props;
  const n = Math.round(GRAIN * drawn);
  const d = Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${((i / GRAIN) * w).toFixed(1)} ${(-f(i / GRAIN) * h).toFixed(1)}`).join(" ");
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-h - 8} L0 0 L${w + 8} 0`} strokeWidth="3" />
      {n > 0 && <path d={d} stroke="var(--teal)" strokeWidth="6" />}
      <Label x={w / 2} y={30} size={22}>
        {props.bottom}
      </Label>
      <text transform={`translate(-14 ${-h / 2}) rotate(-90)`} fontSize="22" textAnchor="middle" fill="currentColor" stroke="none">
        {props.side}
      </text>
      {props.children}
    </g>
  );
}

/** The closing scene: a list of what the learner will be able to do, ticked off one by one. */
export function Achieve({ t, who, items }: { t: number; who?: "guide" | "assistant"; items: string[] }) {
  const h = items.length * 52 + 34;
  return (
    <>
      <Cast t={t} who={who} guide="cheer" assistant="cheer" turn={ease(t - 0.6 - items.length * 0.7)} />
      <g transform={`translate(320 ${175 - h / 2})`}>
        <rect x="-165" y="0" width="330" height={h} rx="6" fill="var(--sheet)" />
        <rect x="-40" y="-12" width="80" height="22" rx="4" fill="var(--tab)" />
        {items.map((item, i) => {
          const k = ease(t - 0.5 - i * 0.7, 0.4);
          return (
            <g key={item} transform={`translate(-138 ${50 + i * 52})`}>
              <rect x="0" y="-20" width="26" height="26" rx="4" strokeWidth="3" />
              {k > 0 && <path d="M4 -8 L11 0 L30 -26" stroke="var(--teal)" strokeWidth="6" pathLength={1} strokeDasharray={`${k} 2`} />}
              <text x="42" y="2" fontSize="26" fill="currentColor" stroke="none">
                {item}
              </text>
            </g>
          );
        })}
      </g>
    </>
  );
}
