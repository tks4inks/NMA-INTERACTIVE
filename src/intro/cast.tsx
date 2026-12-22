import { mix, paint, spring } from "./motion";

type Point = [number, number];
/** Hand positions, measured from the middle of the feet. */
const poses = {
  rest: [[-31, -66], [31, -66]],
  point: [[-31, -68], [66, -132]],
  open: [[-47, -94], [52, -98]],
  cheer: [[-46, -182], [46, -182]],
  shrug: [[-55, -106], [55, -106]],
  think: [[2, -84], [17, -127]],
  hold: [[4, -84], [36, -92]],
  wave: [[-31, -66], [54, -172]],
} satisfies Record<string, [Point, Point]>;
export type Pose = keyof typeof poses;
export type Mood = "calm" | "happy" | "curious" | "worried" | "wow";

const looks = {
  guide: {
    skin: "#a8683f", shade: "#8d5331", hair: "#5a4448", top: paint.teal, topDark: paint.tealDark, shirt: "#fff3dc",
    legs: "#9a5c93", legsDark: "#7b4876", shoes: "#5b2f3a", cheek: "#c9704f",
  },
  assistant: {
    skin: "#f4c6a0", shade: "#e2a57c", hair: "#d9652b", top: "#fdfdfb", topDark: "#b1c0ce", shirt: "#8fc6e8",
    legs: "#5b6b8c", legsDark: "#46546f", shoes: "#ef6f53", cheek: "#f09a80",
  },
};

export type PersonProps = {
  who: keyof typeof looks;
  x: number;
  y?: number;
  size?: number;
  flip?: boolean;
  t: number;
  pose?: Pose;
  from?: Pose;
  since?: number; // seconds since this pose began
  mood?: Mood;
  look?: Point; // where the eyes point, from -1 to 1
  voice?: number; // 0 is a closed mouth and 1 is wide open
  walk?: number; // steps taken so far; leave out to stand
  hop?: number; // height off the ground
};

/** A bent limb. The joint is worked out from the two ends, and drawn as one soft curve. */
function limb([x1, y1]: Point, [x2, y2]: Point, bone: number, bend: 1 | -1) {
  const d = Math.max(0.01, Math.hypot(x2 - x1, y2 - y1));
  const out = Math.sqrt(Math.max(0, bone ** 2 - (d / 2) ** 2)) * bend * 1.5;
  const cx = (x1 + x2) / 2 - ((y2 - y1) / d) * out;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / d) * out;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function Mouth({ voice, mood }: { voice: number; mood: Mood }) {
  if (voice > 0.12 || mood === "wow") {
    const open = mood === "wow" && voice <= 0.12 ? 0.75 : voice;
    const w = 8.5 - open * 1.5;
    const h = 2 + open * 9;
    return (
      <g transform="translate(8 -138)">
        <path d={`M${-w} -1 Q0 ${-3 - open} ${w} -1 Q${w * 0.8} ${h} 0 ${h} Q${-w * 0.8} ${h} ${-w} -1 Z`} fill="#6b2230" />
        <path d={`M${-w * 0.75} -1.2 Q0 -2.6 ${w * 0.75} -1.2 L${w * 0.65} 1.2 L${-w * 0.65} 1.2 Z`} fill="#fff" />
        {open > 0.35 && <ellipse cx="0" cy={h - 1.6} rx={w * 0.5} ry={open * 2.6} fill="#e2747a" />}
      </g>
    );
  }
  const curve = { calm: 3, happy: 7, curious: 1.5, worried: -4, wow: 0 }[mood];
  return <path d={`M0 ${-138 - curve / 3} Q8 ${-138 + curve} 16 ${-138 - curve / 3}`} stroke={paint.ink} strokeWidth="2.6" fill="none" />;
}

/** One of the two characters, drawn from the feet up. Everyone faces right unless flipped. */
export function Person(p: PersonProps) {
  const { who, t, pose = "rest", from = "rest", since = 9, mood = "calm", look = [0.4, 0], voice = 0 } = p;
  const c = looks[who];
  const guide = who === "guide";
  const size = p.size ?? 1;
  const k = spring(since);
  const seed = p.x * 0.37;
  const breath = Math.sin(t * 1.9 + seed);
  const talk = voice > 0.05 ? 1 : 0;
  const walking = p.walk !== undefined;
  const phase = (p.walk ?? 0) * Math.PI;
  const lean = Math.sin(t * 0.9 + seed) * 1.2 + (walking ? 4 : 0);
  const lift = (walking ? Math.abs(Math.sin(phase)) * 4 : 0) + (p.hop ?? 0);

  const hand = (i: 0 | 1): Point => {
    if (walking && pose === "rest") return [Math.sin(phase) * (i ? -26 : 26), -68];
    const sway = Math.sin(t * (i ? 3.1 : 2.6) + i * 2 + seed);
    const wag = pose === "wave" && i ? Math.sin(t * 9) * 11 * k : 0;
    return [
      mix(poses[from][i][0], poses[pose][i][0], k) + sway * (1 + talk * 3) + wag,
      mix(poses[from][i][1], poses[pose][i][1], k) + breath + Math.cos(t * 4.3 + i) * talk * 4,
    ];
  };
  const shoulderLift = (pose === "shrug" ? 6 * k : 0) + breath * 0.8;
  const [l, r] = [hand(0), hand(1)];
  const shoulder = (side: 1 | -1): Point => [side * 20, -113 - shoulderLift];
  const foot = (i: 0 | 1): Point => {
    if (!walking) return [i ? 12 : -12, 0];
    const s = Math.sin(phase + (i ? Math.PI : 0));
    return [s * 20, Math.min(0, -Math.cos(phase + (i ? Math.PI : 0)) * 9)];
  };
  const tilt = Math.sin(t * 1.1 + seed) * 2 + (mood === "curious" ? 6 : 0) + talk * Math.sin(t * 5.2) * 2.4;
  const nod = voice * 1.8;
  const blink = (t + seed) % 3.7 < 0.14 ? 0.08 : mood === "wow" ? 1.18 : 1;
  const brow = { calm: 0, happy: -2, curious: -4, worried: -1, wow: -6 }[mood];
  const slant = { calm: 0, happy: 0, curious: 3, worried: -4, wow: 0 }[mood];
  const sleeve = guide ? c.top : c.topDark;

  const arm = (side: 1 | -1, to: Point) => (
    <g>
      <path d={limb(shoulder(side), to, 31, (to[1] < -113 ? side : -side) as 1 | -1)} stroke={side < 0 ? c.topDark : sleeve} strokeWidth="13" fill="none" />
      {!guide && side > 0 && <path d={limb(shoulder(side), to, 31, (to[1] < -113 ? side : -side) as 1 | -1)} stroke={c.top} strokeWidth="10" fill="none" />}
      <circle cx={to[0]} cy={to[1]} r="7.2" fill={side < 0 ? c.shade : c.skin} />
    </g>
  );

  return (
    <g transform={`translate(${p.x} ${p.y ?? 334})`} strokeLinecap="round" strokeLinejoin="round" stroke="none">
      <ellipse cx="0" cy="3" rx={34 * size * (1 - lift / 90)} ry={5 * size} fill={paint.ink} opacity="0.18" />
      <g transform={`scale(${p.flip ? -size : size} ${size}) translate(0 ${-lift})`}>
        {([0, 1] as const).map((i) => {
          const f = foot(i);
          return (
            <g key={i}>
              <path d={limb([i ? 8 : -8, -62], [f[0], f[1] - 6], walking ? 30 : 28.4, walking ? -1 : i ? -1 : 1)} stroke={i ? c.legs : c.legsDark} strokeWidth="14" fill="none" />
              <path d={`M${f[0] - 8} ${f[1]} Q${f[0] - 9} ${f[1] - 11} ${f[0] + 2} ${f[1] - 10} Q${f[0] + 16} ${f[1] - 8} ${f[0] + 16} ${f[1]} Z`} fill={c.shoes} />
            </g>
          );
        })}
        <g transform={`rotate(${lean} 0 -62)`}>
          {arm(-1, l)}
          <path d={`M-20 ${-119 - shoulderLift} Q0 -127 20 ${-119 - shoulderLift} Q27 -92 ${guide ? 23 : 27} ${guide ? -56 : -40} Q0 ${guide ? -50 : -35} ${guide ? -23 : -27} ${guide ? -56 : -40} Q-27 -92 -20 ${-119 - shoulderLift} Z`} fill={c.top} />
          <path d={`M-20 ${-119 - shoulderLift} Q-27 -92 ${guide ? -23 : -27} ${guide ? -56 : -40} L-13 ${guide ? -53 : -37} Q-17 -90 -11 -121 Z`} fill={c.topDark} />
          <path d={guide ? "M-7 -123 L14 -123 L7 -54 L-2 -54 Z" : "M-8 -123 L14 -123 L8 -62 L0 -62 Z"} fill={c.shirt} />
          {guide ? (
            <>
              <path d="M-9 -123 Q3 -108 16 -122" stroke={paint.amber} strokeWidth="7" fill="none" />
              <path d="M7 -116 L11 -94" stroke={paint.amber} strokeWidth="7" />
            </>
          ) : (
            <>
              <path d="M3 -114 L-7 -120 L-7 -108 Z M3 -114 L13 -120 L13 -108 Z" fill={paint.plum} />
              <path d="M14 -90 h9 v11 h-9 Z" fill="none" stroke={c.topDark} strokeWidth="2" />
              <path d="M17 -91 v-6 M21 -91 v-5" stroke={paint.teal} strokeWidth="2.4" />
            </>
          )}
          <path d="M-2 -132 L-2 -119 Q4 -115 10 -119 L10 -132 Z" fill={c.shade} />
          <g transform={`rotate(${tilt} 2 -124) translate(0 ${nod})`}>
            {guide ? <circle cx="-17" cy="-184" r="12" fill={c.hair} /> : null}
            {guide ? <path d="M-26 -150 Q-30 -186 4 -187 Q34 -186 31 -152 L-22 -140 Z" fill={c.hair} /> : <path d="M-25 -146 Q-32 -180 -8 -186 Q22 -194 29 -160 L20 -146 Z" fill={c.hair} />}
            <path d="M-21 -158 Q-21 -181 4 -181 Q29 -181 29 -156 Q29 -127 6 -126 Q-19 -127 -21 -158 Z" fill={c.skin} />
            <ellipse cx="-20" cy="-152" rx="5" ry="7" fill={c.shade} />
            {guide ? (
              <path d="M-22 -156 Q-24 -184 5 -184 Q31 -184 30 -160 Q20 -171 5 -172 Q-14 -171 -22 -156 Z" fill={c.hair} />
            ) : (
              <path d={`M-23 -156 Q-31 -176 -19 -183 L-17 ${-196 - breath} L-7 -187 L1 ${-201 - breath} L9 -188 L21 ${-197 - breath} L23 -183 Q34 -175 29 -161 Q20 -171 6 -171 Q-12 -171 -23 -156 Z`} fill={c.hair} />
            )}
            <ellipse cx="-6" cy="-142" rx="5" ry="3.2" fill={c.cheek} opacity="0.55" />
            <ellipse cx="22" cy="-142" rx="4.4" ry="3.2" fill={c.cheek} opacity="0.55" />
            {[-1, 18].map((x, i) => (
              <g key={x} transform={`translate(${x} -153) scale(1 ${blink})`}>
                <ellipse rx="5.4" ry="6.4" fill="#fff" />
                <circle cx={look[0] * 2.4} cy={look[1] * 2.8} r="3.3" fill={paint.ink} />
                <circle cx={look[0] * 2.4 + 1.1} cy={look[1] * 2.8 - 1.2} r="1.1" fill="#fff" />
                <path d={`M-5 ${-11 + brow + (i ? 1 : -1) * slant * 0.5} Q0 ${-13.5 + brow} 5 ${-11 + brow + (i ? -1 : 1) * slant * 0.5}`} transform={`scale(1 ${1 / blink})`} stroke={c.hair} strokeWidth="2.8" fill="none" />
              </g>
            ))}
            {guide && (
              <g fill="none" stroke={paint.glow} strokeWidth="2">
                <circle cx="-1" cy="-153" r="9" />
                <circle cx="18" cy="-153" r="9" />
                <path d="M8 -154 L9 -154 M-10 -154 L-20 -156" />
              </g>
            )}
            <path d="M10 -150 Q15 -145 10 -144" stroke={c.shade} strokeWidth="2.6" fill="none" />
            <Mouth voice={voice} mood={mood} />
          </g>
          {arm(1, r)}
        </g>
      </g>
    </g>
  );
}

/** The mouse. `run` counts steps, and leaving it out makes the mouse sit still. */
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
