import { lazy, Suspense, useState } from "react";
import type { Code } from "../engine/schema";
import { inOrder, linesOf, mixed } from "./arrange";
import { runPython, type Checked, type Outcome } from "./client";

const Editor = lazy(() => import("./Editor"));

type Props = {
  code: Code;
  saved?: string;
  onSave?: (text: string) => void;
  onResult: (passed: boolean) => void;
  locked?: boolean;
};

/** Where a learner writes and runs Python. If Python can't load, the same task becomes a sorting puzzle. */
export function CodeTask({ code, saved, onSave, onResult, locked }: Props) {
  const start = code.level === "arrange" ? mixed(code.solution).join("\n") : code.starter;
  const [text, setText] = useState(saved ?? start);
  const [round, setRound] = useState(0); // a new editor for each fresh start
  const [line, setLine] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [offline, setOffline] = useState(false);
  const arranging = code.level === "arrange" || offline;

  function change(next: string) {
    setText(next);
    onSave?.(next);
  }
  function restart(next = start) {
    change(next);
    setRound(round + 1);
    setOutcome(undefined);
  }
  async function run() {
    if (busy) return;
    if (offline) {
      const passed = inOrder(text, code.solution);
      setOutcome({ status: passed ? "passed" : "failed", printed: "", figures: [], tests: [{ name: "The lines are in an order that works", passed, ask: "Which line needs something that has not happened yet?" }] });
      onResult(passed);
      return;
    }
    setBusy(true);
    const result = await runPython(text, code.tests, code.packages);
    setBusy(false);
    setOutcome(result);
    if (result.status === "passed" || result.status === "failed") onResult(result.status === "passed");
  }
  function sortInstead() {
    setOffline(true);
    if (code.level !== "arrange") restart(mixed(code.solution).join("\n"));
    else setOutcome(undefined);
  }

  const note = code.notes[line.trim()];
  return (
    <div className="code-task">
      {arranging ? (
        <Arranger key={round} text={text} onChange={change} locked={locked} />
      ) : (
        <Suspense fallback={<pre className="code-block" tabIndex={0} role="group" aria-label="Python code"><code>{text}</code></pre>}>
          <Editor key={round} label="Your Python code" value={text} onChange={change} onLine={setLine} readOnly={locked} />
        </Suspense>
      )}
      {!arranging && Object.keys(code.notes).length > 0 && (
        <p className="line-note" aria-live="polite">{note ?? "Tap a line to see what it does."}</p>
      )}
      <div className="button-row">
        <button type="button" className="action run" onClick={run} aria-disabled={busy || locked}>
          {busy ? "Running…" : offline ? "Check the order" : "Run the code"}
        </button>
        <button type="button" className="plain-button" onClick={() => restart(offline ? mixed(code.solution).join("\n") : start)}>Start again</button>
      </div>
      <div aria-live="polite">
        {busy && <p className="quiet">The first run downloads Python, which can take up to a minute. After that it is quick.</p>}
        {!busy && outcome && <Result outcome={outcome} onSort={sortInstead} />}
      </div>
    </div>
  );
}

function Result({ outcome, onSort }: { outcome: Outcome; onSort: () => void }) {
  if (outcome.status === "timeout")
    return <p className="reply"><strong>Your code is still running, so it was stopped.</strong> Is there a loop that never ends?</p>;
  if (outcome.status === "unavailable")
    return (
      <div className="reply">
        <p><strong>Python could not load.</strong> Check your connection and run it again. Or solve the same task by putting its lines in order.</p>
        <button type="button" className="action" onClick={onSort}>Put the lines in order instead</button>
        <details className="detail"><summary>What went wrong</summary><p>{outcome.detail}</p></details>
      </div>
    );
  return <Report result={outcome} />;
}

function Report({ result }: { result: Checked }) {
  const { status, error, tests } = result;
  return (
    <div className="report">
      {result.printed && (
        <div>
          <h3>Printed</h3>
          <pre className="code-block" tabIndex={0} role="group" aria-label="Printed output"><code>{result.printed}</code></pre>
        </div>
      )}
      {result.figures.map((f, i) => (
        <img key={i} className="figure" src={`data:image/png;base64,${f}`} alt={`Figure ${i + 1}, drawn by your code`} />
      ))}
      {status === "blank" && <p><strong>There is still a gap.</strong> What could go where the ___ is?</p>}
      {error && <ErrorNote error={error} />}
      {tests.length > 0 && (
        <ul className="checks" aria-label="Checks">
          {tests.map((t) => (
            <li key={t.name} className={t.passed ? "ok" : undefined}>
              <span aria-hidden="true">{t.passed ? "✓" : "○"}</span>
              <div>
                <strong>{t.name}</strong>
                <span className="sr-only">{t.passed ? ": works" : ": not yet"}</span>
                {!t.passed && <p>{t.ask}</p>}
                {t.error && <details className="detail"><summary>Python's own message</summary><p>{t.error.kind}: {t.error.detail}</p></details>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {status === "passed" && <p><strong>It works.</strong> Every check passed.</p>}
    </div>
  );
}

const ErrorNote = ({ error }: { error: NonNullable<Checked["error"]> }) => (
  <div>
    <p>
      <strong>{error.line ? `Python stopped at line ${error.line}.` : "Python stopped."}</strong> {error.ask}
    </p>
    <details className="detail">
      <summary>Python's own message</summary>
      <p>{error.kind}: {error.detail}</p>
    </details>
  </div>
);

/** Lines of code to put in order, with buttons that work by touch and by keyboard. */
function Arranger({ text, onChange, locked }: { text: string; onChange: (t: string) => void; locked?: boolean }) {
  const lines = linesOf(text);
  function move(i: number, by: number) {
    const to = i + by;
    if (locked || to < 0 || to >= lines.length) return;
    const next = [...lines];
    [next[i], next[to]] = [next[to]!, next[i]!];
    onChange(next.join("\n"));
  }
  return (
    <ol className="day-cards code-lines">
      {lines.map((l, i) => (
        <li key={i}>
          <code>{l}</code>
          <span className="movers">
            <button type="button" aria-label={`Move up: ${l.trim()}`} aria-disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label={`Move down: ${l.trim()}`} aria-disabled={i === lines.length - 1} onClick={() => move(i, 1)}>↓</button>
          </span>
        </li>
      ))}
    </ol>
  );
}
