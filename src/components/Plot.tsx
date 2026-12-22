import type { Figure } from "../engine/practice";

const W = 440;
const H = 270;
const box = { left: 58, right: 14, top: 14, bottom: 50 };

type Props = Omit<Figure, "points"> & { points?: [number, number][]; dots?: [number, number][]; live?: boolean };

/** A small line or dot chart. `summary` says in words what it shows. */
export function Plot({ summary, points, dots, x, y, line, live }: Props) {
  const px = (v: number) => box.left + ((v - x.min) / (x.max - x.min)) * (W - box.left - box.right);
  const py = (v: number) => H - box.bottom - ((v - y.min) / (y.max - y.min)) * (H - box.top - box.bottom);
  return (
    <figure className="plot">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {y.ticks.map((t) => (
          <g key={t}>
            <path className="grid" d={`M${box.left} ${py(t)} H${W - box.right}`} />
            <text x={box.left - 8} y={py(t) + 5} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {x.ticks.map((t) => (
          <text key={t} x={px(t)} y={H - box.bottom + 20} textAnchor="middle">
            {t}
          </text>
        ))}
        <path className="axis" d={`M${box.left} ${box.top} V${H - box.bottom} H${W - box.right}`} />
        <text className="axis-name" x={(box.left + W - box.right) / 2} y={H - 6} textAnchor="middle">
          {x.label}
        </text>
        <text className="axis-name" transform={`translate(15 ${(box.top + H - box.bottom) / 2}) rotate(-90)`} textAnchor="middle">
          {y.label}
        </text>
        {points && points.length > 1 && (
          <path className="series" d={points.map(([a, b], i) => `${i ? "L" : "M"}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join("")} />
        )}
        {line && (
          <>
            <path className="mark-line" d={`M${box.left} ${py(line.y)} H${W - box.right}`} />
            <text className="mark-name" x={W - box.right} y={py(line.y) - 6} textAnchor="end">
              {line.label}
            </text>
          </>
        )}
        {dots?.map(([a, b]) => <circle key={a} className="dot" cx={px(a)} cy={py(b)} r="6" />)}
      </svg>
      <figcaption className="sr-only" aria-live={live ? "polite" : undefined}>
        {summary}
      </figcaption>
    </figure>
  );
}
