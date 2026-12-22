import { useState } from "react";
import type { LabProps } from "../registry";
import { countInPlace, jumbled, move, plan } from "./sim";

export function PlanTheDay({ report }: LabProps) {
  const [order, setOrder] = useState(jumbled);
  const inPlace = countInPlace(order);
  function shift(at: number, by: -1 | 1) {
    const next = move(order, at, by);
    setOrder(next);
    report({ inPlace: countInPlace(next) });
  }
  return (
    <>
      <ol className="day-cards">
        {order.map((step, i) => (
          <li key={step}>
            <span>{plan[step]}</span>
            <span className="movers">
              <button type="button" aria-label={`Move up: ${plan[step]}`} aria-disabled={i === 0} onClick={() => shift(i, -1)}>↑</button>
              <button type="button" aria-label={`Move down: ${plan[step]}`} aria-disabled={i === order.length - 1} onClick={() => shift(i, 1)}>↓</button>
            </span>
          </li>
        ))}
      </ol>
      <p className="lab-reply" aria-live="polite">{inPlace} of {plan.length} cards are in place.</p>
    </>
  );
}
