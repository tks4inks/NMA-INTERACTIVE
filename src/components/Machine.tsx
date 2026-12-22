import type { Beat } from "../engine/schema";
import { Rich } from "./Rich";

const names = { inputs: "Inputs", weights: "Weights", total: "Total", rule: "Output rule", prediction: "Prediction", error: "Error" } as const;
const order = Object.keys(names) as (keyof typeof names)[];

/** The machine learning diagram. It keeps the same six boxes and colours all through the course. */
export function Machine({ beat }: { beat: Extract<Beat, { kind: "machine" }> }) {
  return (
    <>
      <p className="story"><Rich text={beat.lead} /></p>
      <ol className="machine" aria-label="The machine, from inputs to error">
        {order.map((part) => (
          <li key={part} className={`${part}${beat.parts[part] ? "" : " unused"}`}>
            <strong>{names[part]}</strong>
            <span>{beat.parts[part] || "Not used here"}</span>
            {beat.changed.includes(part) && <em>New here</em>}
          </li>
        ))}
      </ol>
      <p className="quiet">Open a word to see it three ways.</p>
      <div className="three-ways">
        {beat.words.map((w) => (
          <details key={w.word}>
            <summary>{w.word}</summary>
            <dl>
              <dt>In everyday life</dt><dd>{w.life}</dd>
              <dt>In this experiment</dt><dd>{w.here}</dd>
              <dt>Without it</dt><dd>{w.without}</dd>
            </dl>
          </details>
        ))}
      </div>
    </>
  );
}
