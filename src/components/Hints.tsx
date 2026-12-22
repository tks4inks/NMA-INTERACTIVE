import type { Hints } from "../engine/schema";
import { CodeBlock } from "./CodeBlock";

const rungs = [
  ["Nudge", "nudge"],
  ["Pointer", "pointer"],
  ["Similar example", "similar"],
  ["Walkthrough", "walkthrough"],
] as const;

/** Four hints, opened one at a time. `onOpen` receives how many are now open. */
export function HintPanel(props: { hints: Hints; opened: number; onOpen: (count: number) => void; suggest?: boolean; solution?: string }) {
  const { hints, opened, onOpen } = props;
  const next = rungs[opened];
  return (
    <div className="hints">
      {props.suggest && next && <p className="quiet">Two tries in. Would the next hint help?</p>}
      <ol aria-live="polite">
        {rungs.slice(0, opened).map(([name, key]) => (
          <li key={key}>
            <strong>{name}.</strong> {hints[key]}
            {key === "walkthrough" && props.solution && <CodeBlock code={props.solution} />}
          </li>
        ))}
      </ol>
      {next && (
        <div className="button-row">
          <button type="button" className="plain-button" onClick={() => onOpen(opened + 1)}>
            {opened ? `Next hint: ${next[0].toLowerCase()}` : "Open a hint"}
          </button>
          {opened < 3 && (
            <button type="button" className="plain-button" onClick={() => onOpen(4)}>
              Show the walkthrough
            </button>
          )}
        </div>
      )}
    </div>
  );
}
