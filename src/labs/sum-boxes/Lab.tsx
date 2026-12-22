import { useState } from "react";
import { Slider } from "../../components/Slider";
import { useMissions } from "../missions";
import type { LabProps } from "../registry";
import { counts, orders, resultOf, total, type Shorthand } from "./sim";

export function SumBoxes({ report }: LabProps) {
  const [now, setNow] = useState<Shorthand>({ from: 1, to: 1, shared: false });
  const { mission, solved, reply, clear, answer } = useMissions(orders, report);
  const lit = counts.map((_, i) => i + 1 >= now.from && i + 1 <= now.to);
  const boxes = now.to - now.from + 1;

  function change(next: Partial<Shorthand>) {
    const s = { ...now, ...next };
    // The end can't come before the beginning, so each slider pushes the other along.
    if (s.to < s.from) Object.assign(s, "from" in next ? { to: s.from } : { from: s.to });
    setNow(s);
    clear();
  }
  function check() {
    if (!mission) return;
    const { want } = mission;
    const right = want.from === now.from && want.to === now.to && want.shared === now.shared;
    answer(right, right ? `Yes. The answer is ${resultOf(now)}.` : mission.ask);
  }
  return (
    <>
      <p className="ticket">{mission ? <><strong>Order {solved + 1} of {orders.length}.</strong> {mission.text}</> : "All four orders are done. Build any sum you like."}</p>
      <ol className="boxes" aria-label="Spikes counted in each try">
        {counts.map((c, i) => <li key={i} className={lit[i] ? "lit" : undefined}><strong>{c}</strong><span>x<sub>{i + 1}</sub></span></li>)}
      </ol>
      <p className="formula" aria-live="polite">
        {counts.filter((_, i) => lit[i]).join(" + ")} = {total(now)}{now.shared && `, then ${total(now)} ÷ ${boxes} = ${Math.round(resultOf(now) * 100) / 100}`}
      </p>
      <Slider label="Start at i" value={now.from} min={1} max={counts.length} onChange={(from) => change({ from })} />
      <Slider label="Stop at" value={now.to} min={1} max={counts.length} onChange={(to) => change({ to })} />
      <label className="switch">
        <input type="checkbox" checked={now.shared} onChange={(e) => change({ shared: e.target.checked })} /> Share the total out equally
      </label>
      <button type="button" className="action" onClick={check} aria-disabled={!mission}>Send it</button>
      <p className="lab-reply" aria-live="polite">{reply}</p>
    </>
  );
}
