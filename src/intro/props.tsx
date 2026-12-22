import { useId, type ReactNode } from "react";
import { ease, mix, paint, spring } from "./motion";

/** Appears with a small bounce once `t` passes zero. */
export function Pop({ t, x, y, children }: { t: number; x: number; y: number; children: ReactNode }) {
  if (t <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${mix(0.3, 1, spring(t)).toFixed(3)})`} opacity={ease(t, 0.18)}>
      {children}
    </g>
  );
}

export function Label(p: { x: number; y: number; children: ReactNode; size?: number; color?: string; bold?: boolean }) {
  return (
    <text x={p.x} y={p.y} fontSize={p.size ?? 25} fontWeight={p.bold ? 700 : 500} textAnchor="middle" fill={p.color ?? paint.ink} stroke="none">
      {p.children}
    </text>
  );
}

/** A striped disc, like the pictures in the real experiment. */
export function Stripes({ x, y, r, tilt = 0, strength = 1 }: { x: number; y: number; r: number; tilt?: number; strength?: number }) {
  const clip = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <circle r={r} fill="#fff" stroke="none" />
      <clipPath id={clip}>
        <circle r={r} />
      </clipPath>
      <g opacity={strength} stroke={paint.ink} strokeWidth={r * 0.25} strokeLinecap="butt" clipPath={`url(#${clip})`}>
        {[-0.75, -0.25, 0.25, 0.75].map((b) => (
          <path key={b} d={`M${b * r} ${-r} V${r}`} />
        ))}
      </g>
      <circle r={r} fill="none" stroke={paint.ink} strokeWidth="3" />
    </g>
  );
}

export function Wheel({ x, y, turn, r = 26 }: { x: number; y: number; turn: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <path d={`M-10 ${r + 14} L0 0 L10 ${r + 14} Z`} fill="#7b8794" />
      <g transform={`rotate(${turn})`}>
        <circle r={r} fill={paint.coral} />
        <circle r={r * 0.72} fill="#ffd9c7" />
        <path d={`M${-r * 0.75} 0 H${r * 0.75} M0 ${-r * 0.75} V${r * 0.75}`} stroke={paint.coral} strokeWidth="5" />
        <circle r="5" fill={paint.ink} />
        <circle cy={-r * 0.86} r="3" fill="#fff" />
      </g>
    </g>
  );
}

type NeuronProps = { x: number; y: number; size?: number; arm?: number; glow?: number; pulse?: number; t?: number; hue?: "coral" | "violet" | "mint"; turn?: number };
const hues = { coral: [paint.cell, paint.cellDark, "#ffe0d2"], violet: ["#a79ff0", "#6f64c9", "#ece9ff"], mint: ["#83d3bd", "#3f9c87", "#e2fbf2"] } as const;

/** A neuron: branches on the left, a cell body, and a long arm to the right. `pulse` runs a spike along the arm, from 0 to 1. */
export function Neuron({ x, y, size = 1, arm = 100, glow = 0, pulse, t = 0, hue = "coral", turn = 0 }: NeuronProps) {
  const [fill, dark, light] = hues[hue];
  const w = (o: number) => Math.sin(t * 1.4 + o) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} strokeLinecap="round" strokeLinejoin="round" stroke="none">
      {glow > 0 && <circle r={34 + glow * 26} fill={paint.glow} opacity={0.32 * glow} />}
      <g stroke={fill} fill="none">
        <path d={`M-14 -12 Q-34 -22 -46 ${-40 + w(0)} M-16 0 Q-38 -4 -62 ${2 + w(1)} M-14 12 Q-32 24 -44 ${42 + w(2)} M0 -18 Q-4 -36 ${4 + w(3)} -50`} strokeWidth="8" />
        <path d={`M-38 -31 Q-50 -32 ${-60} ${-26 + w(4)} M-46 -40 L-44 ${-54 + w(0)} M-44 -1 Q-54 -12 ${-64} ${-14 + w(5)} M-36 30 Q-48 28 -60 ${30 + w(2)} M-44 42 L-38 ${54 + w(1)} M1 -38 Q12 -46 18 ${-54 + w(4)}`} strokeWidth="4" />
        <path d={`M20 0 Q${arm / 2} ${w(1) * 2} ${arm} 0`} strokeWidth="7" />
        <path d={`M${arm} 0 L${arm + 15} -13 M${arm} 0 L${arm + 18} 0 M${arm} 0 L${arm + 15} 13`} strokeWidth="5" />
      </g>
      {[-13, 0, 13].map((dy) => (
        <circle key={dy} cx={arm + (dy ? 16 : 20)} cy={dy} r="4.6" fill={dark} />
      ))}
      <path d="M-22 -8 Q-20 -25 0 -25 Q23 -25 25 -2 Q24 23 2 25 Q-22 24 -22 -8 Z" fill={fill} />
      <path d="M-22 -8 Q-20 -25 0 -25 Q-12 -14 -12 4 Q-10 20 2 25 Q-22 24 -22 -8 Z" fill={dark} opacity="0.35" />
      {glow > 0 && <circle r="22" fill={paint.glow} opacity={glow * 0.85} />}
      <circle cx="2" cy="0" r="9.5" fill={light} />
      <circle cx="3.5" cy="-1" r="4" fill={dark} />
      {pulse !== undefined && pulse > 0 && pulse < 1 && (
        <g transform={`translate(${mix(22, arm + 14, pulse)} 0)`}>
          <circle r="17" fill={paint.glow} opacity="0.4" />
          <circle r="8.5" fill="#fff3bf" />
        </g>
      )}
    </g>
  );
}

export function Magnifier({ x, y, size = 1, turn = 0 }: { x: number; y: number; size?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} strokeLinecap="round">
      <path d="M22 22 L50 50" stroke={paint.plum} strokeWidth="11" />
      <circle r="29" fill="#e4f6fb" fillOpacity="0.35" stroke={paint.ink} strokeWidth="6" />
      <path d="M-17 -8 A19 19 0 0 1 -4 -18" stroke="#fff" strokeWidth="4" fill="none" />
    </g>
  );
}

/** A curve that draws itself, from 0 to 1. The function takes and gives numbers from 0 to 1. */
export function Graph(p: { x: number; y: number; w: number; h: number; f: (u: number) => number; drawn?: number; side: string; bottom: string; color?: string; children?: ReactNode }) {
  const { w, h, f, drawn = 1 } = p;
  const grain = 240; // fine enough to catch the narrow top of a spike
  const n = Math.round(grain * drawn);
  const d = Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${((i / grain) * w).toFixed(1)} ${(-f(i / grain) * h).toFixed(1)}`).join("");
  return (
    <g transform={`translate(${p.x} ${p.y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M0 ${-h - 6} V0 H${w + 6}`} stroke={paint.ink} strokeWidth="3" />
      {n > 0 && <path d={d} stroke={p.color ?? paint.teal} strokeWidth="5" />}
      {n > 0 && drawn < 1 && <circle cx={drawn * w} cy={-f(n / grain) * h} r="7" fill={paint.amber} />}
      <Label x={w / 2} y={27} size={21}>{p.bottom}</Label>
      <text transform={`translate(-13 ${-h / 2}) rotate(-90)`} fontSize="21" fontWeight="500" textAnchor="middle" fill={paint.ink} stroke="none">{p.side}</text>
      {p.children}
    </g>
  );
}

/** A white panel for a chart. */
export function Whiteboard({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect x="3" y="6" width={w} height={h} rx="10" fill={paint.ink} opacity="0.14" />
      <rect width={w} height={h} rx="10" fill="#fff" stroke="#8793a0" strokeWidth="6" />
      {children}
    </g>
  );
}

export function Card({ w = 48, h = 56, fill = "#fff", children }: { w?: number; h?: number; fill?: string; children?: ReactNode }) {
  return (
    <g stroke="none">
      <rect x={-w / 2 + 2} y={-h / 2 + 4} width={w} height={h} rx="7" fill={paint.ink} opacity="0.18" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="7" fill={fill} />
      {children}
    </g>
  );
}

/** The mouse from the real experiment. `run` counts its steps, and `reach` lifts its front paw to the wheel. */
export function Mouse({ x, y, t, size = 1, run, flip, reach = 0, look = 0 }: { x: number; y: number; t: number; size?: number; run?: number; flip?: boolean; reach?: number; look?: number }) {
  const step = (o: number) => (run === undefined ? 0 : Math.sin(run * Math.PI + o) * 9);
  const bob = run === undefined ? Math.sin(t * 3) * 0.8 : Math.abs(Math.sin(run * Math.PI)) * 3;
  const blink = (t + 1) % 2.9 < 0.13 ? 0.1 : 1;
  const sniff = Math.sin(t * 14) * 0.9;
  const fur = "#b39b8b";
  const dark = "#947b6c";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`} strokeLinecap="round" strokeLinejoin="round" stroke="none">
      <ellipse cx="0" cy="2" rx="50" ry="5" fill={paint.ink} opacity="0.16" />
      <path d={`M-38 -10 Q-66 ${2 + Math.sin(t * 2.2) * 5} -74 ${-18 + Math.sin(t * 2.2 + 1) * 6} T-94 ${-26 + Math.sin(t * 2.2 + 2) * 8}`} stroke="#e3a29a" strokeWidth="4.5" fill="none" />
      <path d={`M-24 -8 L${-26 + step(0)} -1 M20 -8 L${22 + step(2)} ${-1 - reach * 16}`} stroke={dark} strokeWidth="8" />
      <g transform={`translate(0 ${-bob})`}>
        <path d="M-44 -8 Q-50 -52 -8 -52 Q18 -52 34 -30 L34 -4 Q0 4 -36 0 Q-43 -1 -44 -8 Z" fill={fur} />
        <path d="M-30 -2 Q0 -14 30 -5 Q0 3 -30 -2 Z" fill="#dccabd" />
        <path d={`M-14 -7 L${-14 + step(3)} 0 M28 -8 L${32 + step(1) + reach * 12} ${-reach * 18}`} stroke="#e3a29a" strokeWidth="7" />
        <g transform={`rotate(${look} 30 -28)`}>
          <circle cx="13" cy="-58" r="14" fill={dark} />
          <circle cx="13" cy="-58" r="9" fill="#e9b3ab" />
          <path d="M12 -40 Q16 -56 34 -54 Q54 -44 67 -26 Q69 -18 60 -15 Q34 -8 18 -16 Q8 -26 12 -40 Z" fill={fur} />
          <circle cx="29" cy="-60" r="14.5" fill={fur} />
          <circle cx="30" cy="-60" r="9.5" fill="#f1c0b8" />
          <g transform={`translate(44 -37) scale(1 ${blink})`}>
            <circle r="5.4" fill={paint.ink} />
            <circle cx="1.6" cy="-1.8" r="1.7" fill="#fff" />
          </g>
          <circle cx={67 + sniff * 0.6} cy="-24" r="4.6" fill="#dd7f7f" />
          <path d={`M57 -20 L78 ${-26 + sniff} M57 -18 L80 ${-17 - sniff} M56 -16 L76 ${-8 + sniff}`} stroke={paint.ink} strokeWidth="1.2" opacity="0.6" />
          <path d="M61 -16 Q56 -11 50 -14" stroke={dark} strokeWidth="2" fill="none" />
        </g>
      </g>
    </g>
  );
}
