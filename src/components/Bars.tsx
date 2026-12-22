type Bar = { name: string; value: number };

/** Bars drawn on an axis that can start anywhere, for showing how a cut axis stretches a difference. */
export function Bars({ bars, from, to, showScale = true }: { bars: Bar[]; from: number; to: number; showScale?: boolean }) {
  const height = (v: number) => (Math.max(0, v - from) / (to - from)) * 180;
  const scale = [from, (from + to) / 2, to];
  return (
    <figure className="plot">
      <svg viewBox="0 0 440 240" role="img"
        aria-label={`${bars.map((b) => `${b.name}: ${showScale ? `${b.value} spikes` : `a bar ${Math.round(height(b.value))} tall`}`).join(". ")}. ${showScale ? `The axis starts at ${from}.` : "The axis has no numbers."}`}>
        {showScale && scale.map((v) => (
          <g key={v}>
            <path className="grid" d={`M58 ${200 - height(v)} H426`} />
            <text x="50" y={205 - height(v)} textAnchor="end">{Math.round(v * 10) / 10}</text>
          </g>
        ))}
        {bars.map((b, i) => (
          <g key={b.name}>
            <rect className="bar" x={120 + i * 150} width="90" y={200 - height(b.value)} height={height(b.value)} />
            <text className="axis-name" x={165 + i * 150} y="224" textAnchor="middle">{b.name}</text>
          </g>
        ))}
        <path className="axis" d="M58 12 V200 H426" />
        <text className="axis-name" transform="translate(14 106) rotate(-90)" textAnchor="middle">Spikes in one second</text>
      </svg>
    </figure>
  );
}
