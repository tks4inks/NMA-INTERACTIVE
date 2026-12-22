import { useState, type ComponentType } from "react";
import type { Equation } from "../engine/schema";
import type { LabProps } from "../labs/registry";
import { LitSlider } from "./Slider";

const ignore = () => {};

/** One equation, five ways: the lab as a picture, then words, numbers, symbols to tap, and Python. */
export function EquationView({ equation, Lab }: { equation: Equation; Lab: ComponentType<LabProps> }) {
  const [at, setAt] = useState<number>();
  const part = at === undefined ? undefined : equation.parts[at];
  const chosen = typeof part === "object" ? part : undefined;
  return (
    <section className="equation" aria-label="The equation">
      <div>
        <h3>Picture</h3>
        <LitSlider value={chosen?.lab}>
          <div className="lab">
            <Lab report={ignore} />
          </div>
        </LitSlider>
      </div>
      <div className="equation-side">
        <h3>Words</h3>
        <p>{equation.spoken}</p>
        <h3>Numbers</h3>
        <p className="numbers">{equation.numbers}</p>
        <h3>Symbols</h3>
        <div className="symbols" role="group" aria-label="Tap a symbol to see what it means">
          {equation.parts.map((p, i) =>
            typeof p === "string" ? (
              <span key={i}>{p}</span>
            ) : (
              <button key={i} type="button" className={p.raised ? "raised" : undefined} aria-pressed={i === at} onClick={() => setAt(i)}>
                {p.show}
                {p.low && <sub>{p.low}</sub>}
                {p.high && <sup>{p.high}</sup>}
              </button>
            ),
          )}
        </div>
        <p className="symbol-reply" aria-live="polite">
          {chosen ? (
            <>
              {chosen.means} {chosen.lab && `In the lab, this is the "${chosen.lab}" slider.`}
            </>
          ) : (
            "Tap a symbol to see what it means."
          )}
        </p>
        <h3>Code</h3>
        <pre tabIndex={0} role="group" aria-label="The same in Python">
          <code>{equation.code}</code>
        </pre>
        <p className="quiet">The same line in Python. Track C teaches you to write lines like this.</p>
      </div>
    </section>
  );
}
