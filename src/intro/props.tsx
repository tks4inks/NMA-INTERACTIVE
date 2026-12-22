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

/** A whiteboard on legs, for anything the characters explain. */
export function Whiteboard({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <path d={`M20 ${h - 4} L6 ${326 - y} M${w - 20} ${h - 4} L${w - 6} ${326 - y}`} stroke="#8793a0" strokeWidth="7" strokeLinecap="round" />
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

export function Bubble({ t, x, y, lines, tail = "right" }: { t: number; x: number; y: number; lines: string[]; tail?: "left" | "right" }) {
  const w = Math.max(...lines.map((l) => l.length)) * 12.4 + 36;
  const h = lines.length * 29 + 22;
  const s = tail === "right" ? 1 : -1;
  return (
    <Pop t={t} x={x} y={y}>
      <path d={`M${s * (w / 2 - 50)} ${h / 2 - 4} L${s * (w / 2 - 12)} ${h / 2 + 22} L${s * (w / 2 - 22)} ${h / 2 - 6} Z`} fill="#fff" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="18" fill="#fff" />
      {lines.map((l, i) => (
        <Label key={l} x={0} y={-h / 2 + 35 + i * 29}>{l}</Label>
      ))}
    </Pop>
  );
}

/** Bits of coloured paper falling after `t` passes zero. */
export function Confetti({ t }: { t: number }) {
  if (t <= 0) return null;
  const colours = [paint.coral, paint.amber, paint.teal, paint.plum, paint.mint];
  return (
    <g stroke="none">
      {Array.from({ length: 34 }, (_, i) => {
        const fall = t * (70 + ((i * 37) % 60)) - ((i * 53) % 90);
        if (fall < 0 || fall > 350) return null;
        return <rect key={i} x="-4" y="-6" width="8" height="12" rx="2" fill={colours[i % 5]}
          transform={`translate(${((i * 97) % 640) + Math.sin(t * 2 + i) * 14} ${fall}) rotate(${t * 160 + i * 40}) scale(1 ${Math.cos(t * 5 + i).toFixed(2)})`} />;
      })}
    </g>
  );
}
