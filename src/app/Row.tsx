import type { ReactNode } from "react";

/** A line on a list that opens to show more. */
export function Row(props: { tab: string; title: string; note: string; status: string; children: ReactNode }) {
  return (
    <li>
      <details className="row">
        <summary>
          <span className="tab" aria-hidden="true">
            {props.tab}
          </span>
          <span className="row-text">
            <h3>{props.title}</h3>
            <span className="note">{props.note}</span>
          </span>
          <span className="status">{props.status}</span>
        </summary>
        <div className="row-body">{props.children}</div>
      </details>
    </li>
  );
}

export function Section(props: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="stage">
      <div className="stage-head">
        <h2>{props.title}</h2>
        <p>{props.intro}</p>
      </div>
      <ol className="rows">{props.children}</ol>
    </section>
  );
}
