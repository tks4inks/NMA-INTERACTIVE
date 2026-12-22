import type { ReactNode } from "react";
import { paint } from "./motion";

/** Backgrounds. Each fills the 640 by 360 stage. */

/** Plain squared paper, so that nothing competes with the picture. */
export const Paper = () => (
  <g stroke="none">
    <rect width="640" height="360" fill={paint.wall} />
    <path d={Array.from({ length: 15 }, (_, i) => `M${(i + 1) * 40} 0 V360`).join("") + Array.from({ length: 8 }, (_, i) => `M0 ${(i + 1) * 40} H640`).join("")} stroke={paint.wallDark} strokeWidth="1.5" opacity="0.55" />
  </g>
);

/** Inside the brain: deep colour, drifting specks and far-off cells. */
export function Inside({ t }: { t: number }) {
  return (
    <g stroke="none">
      <rect width="640" height="360" fill={paint.night} />
      <ellipse cx="320" cy="170" rx="380" ry="210" fill={paint.deep} />
      <ellipse cx="320" cy="160" rx="240" ry="130" fill="#3b3f8d" opacity="0.7" />
      {[[70, 60, 26], [560, 70, 30], [600, 280, 22], [40, 280, 28], [330, 30, 18], [470, 320, 20]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x! + Math.sin(t * 0.4 + i) * 8} ${y! + Math.cos(t * 0.5 + i) * 6})`} opacity="0.28">
          <circle r={r} fill={paint.violet} />
          <path d={`M0 0 L${r! * 2} ${-r!} M0 0 L${-r! * 2} ${r! * 0.7} M0 0 L${-r!} ${-r! * 1.8} M0 0 L${r! * 0.8} ${r! * 1.9}`} stroke={paint.violet} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 89 + t * (5 + (i % 4) * 3)) % 660} cy={((i * 61) % 350) + Math.sin(t + i) * 6} r={1.5 + (i % 3)} fill={i % 4 ? "#b9c3ff" : paint.glow} opacity={0.35 + 0.3 * Math.sin(t * 1.5 + i)} />
      ))}
    </g>
  );
}

export function Stadium({ t }: { t: number }) {
  return (
    <g stroke="none">
      <rect width="640" height="360" fill="#23305f" />
      {[60, 180, 330, 470, 590].map((x, i) => <circle key={x} cx={x} cy={18 + (i % 3) * 14} r="1.8" fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
      <path d="M0 150 Q320 70 640 150 V360 H0 Z" fill="#35447f" />
      <path d="M0 205 Q320 135 640 205 V360 H0 Z" fill="#40518f" />
      <path d="M0 262 Q320 200 640 262 V360 H0 Z" fill="#4d60a3" />
      <path d="M90 60 L20 360 H260 Z M550 60 L620 360 H380 Z" fill={paint.glow} opacity={0.1 + 0.02 * Math.sin(t * 3)} />
      {[90, 550].map((x) => (
        <g key={x}>
          <path d={`M${x} 60 V200`} stroke="#93a0c4" strokeWidth="6" />
          <rect x={x - 24} y="42" width="48" height="22" rx="4" fill="#93a0c4" />
          {[-14, 0, 14].map((d) => <circle key={d} cx={x + d} cy="53" r="6" fill="#fff6cf" />)}
        </g>
      ))}
      <rect y="322" width="640" height="38" fill="#5fae74" />
    </g>
  );
}

/** Zooms in on a point, and stops at the edges so that the set always fills the stage. */
export function Camera({ x = 320, y = 180, zoom = 1, children }: { x?: number; y?: number; zoom?: number; children: ReactNode }) {
  const within = (v: number, half: number) => Math.min(2 * half - half / zoom, Math.max(half / zoom, v));
  return <g transform={`translate(${320 - within(x, 320) * zoom} ${180 - within(y, 180) * zoom}) scale(${zoom})`}>{children}</g>;
}
