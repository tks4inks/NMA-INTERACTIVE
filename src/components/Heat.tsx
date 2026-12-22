type Props = { summary: string; /** One list per row, from top to bottom. Values run from 0 to 1. */ rows: readonly (readonly number[])[]; tall?: number; bottom?: string; side?: string; left?: [string, string]; under?: [string, string] };

/** A picture made of squares: the darker a square, the higher its value. For images and for tables of numbers. */
export function Heat({ summary, rows, tall = 200, bottom, side, left, under }: Props) {
  const across = rows[0]!.length;
  const wide = bottom ? 320 : (tall * across) / rows.length;
  const [x0, y0] = [side ? 54 : 0, 4];
  const [w, h] = [wide / across, tall / rows.length];
  return (
    <figure className="plot chart">
      <svg viewBox={`0 0 ${x0 + wide + 4} ${tall + (bottom ? 44 : 8)}`} role="img" aria-label={summary} style={bottom ? undefined : { maxWidth: `${wide}px`, margin: "0 auto" }}>
        {rows.map((row, y) => row.map((v, x) => v > 0.02 && <rect key={`${x} ${y}`} className="fill main" x={x0 + x * w} y={y0 + y * h} width={w + 0.4} height={h + 0.4} style={{ opacity: Math.min(1, v) }} />))}
        <rect className="axis" x={x0} y={y0} width={wide} height={tall} fill="none" />
        {left && <><text x={x0 - 6} y={y0 + 14} textAnchor="end">{left[0]}</text><text x={x0 - 6} y={y0 + tall} textAnchor="end">{left[1]}</text></>}
        {under && <><text x={x0} y={y0 + tall + 17}>{under[0]}</text><text x={x0 + wide} y={y0 + tall + 17} textAnchor="end">{under[1]}</text></>}
        {bottom && <text className="axis-name" x={x0 + wide / 2} y={tall + 38} textAnchor="middle">{bottom}</text>}
        {side && <text className="axis-name" transform={`translate(15 ${y0 + tall / 2}) rotate(-90)`} textAnchor="middle">{side}</text>}
      </svg>
    </figure>
  );
}
