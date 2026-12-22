import { useId, useState, type FormEvent } from "react";
import { replyToNumber, type Exercise } from "../engine/practice";
import { CodeTask } from "../python/CodeTask";
import { CodeBlock } from "./CodeBlock";
import { HintPanel } from "./Hints";
import { Options } from "./Options";
import { Plot } from "./Plot";

export type Outcome = { firstTry: boolean; sawWalkthrough: boolean };

/**
 * One generated task. In practice the learner keeps trying. In a Checkpoint the first answer counts.
 * `onSettled` runs once, when the learner may move on.
 */
export function ExerciseCard({ task, once, onSettled }: { task: Exercise; once?: boolean; onSettled: (o: Outcome) => void }) {
  const [typed, setTyped] = useState("");
  const [chosen, setChosen] = useState<string>();
  const [reply, setReply] = useState<{ correct: boolean; ask?: string }>();
  const [tries, setTries] = useState(0);
  const [opened, setOpened] = useState(0);
  const [settled, setSettled] = useState(false);
  const id = useId();
  const { answer } = task;

  function settle(outcome: Outcome) {
    if (settled) return;
    setSettled(true);
    onSettled(outcome);
  }

  function respond(result: { correct: boolean; ask?: string }) {
    setReply(result);
    setTries(tries + 1);
    if (result.correct || once) settle({ firstTry: result.correct && tries === 0, sawWalkthrough: opened >= 4 });
  }

  /** Running code is how you find out if it works, so tries are free, even in a Checkpoint. */
  function ran(passed: boolean) {
    setTries(tries + 1);
    if (!passed) return;
    setReply({ correct: true, ask: "Could you explain each line to a friend?" });
    settle({ firstTry: true, sawWalkthrough: opened >= 4 });
  }

  function choose(key: string) {
    if (answer.kind !== "choice" || (once && settled)) return;
    const option = answer.options[Number(key)]!;
    setChosen(key);
    respond({ correct: option.correct, ask: option.ask });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const given = Number(typed.trim().replace(",", ".").replace("−", "-").replace(/%$/, ""));
    if (answer.kind !== "number" || !typed.trim() || (once && settled)) return;
    if (Number.isNaN(given)) setReply({ correct: false, ask: "Could you type that as a number, such as 12?" });
    else respond(replyToNumber(answer, given));
  }

  function open(count: number) {
    setOpened(count);
    // Reading the full answer never blocks anyone, but it does not count towards a pass.
    if (count >= 4) settle({ firstTry: false, sawWalkthrough: true });
  }

  const locked = Boolean(once && settled);
  return (
    <div className="exercise">
      <p className="question" id={id}>
        {task.prompt}
      </p>
      {task.code && <CodeBlock code={task.code} />}
      {task.figure && <Plot {...task.figure} />}
      {answer.kind === "code" ? (
        <>
          <CodeTask code={answer} onResult={ran} locked={locked} />
          {once && !settled && (
            <button type="button" className="plain-button" onClick={() => settle({ firstTry: false, sawWalkthrough: false })}>
              Leave this one unsolved
            </button>
          )}
        </>
      ) : answer.kind === "choice" ? (
        <Options label="Answers" options={answer.options.map((o, i) => ({ key: String(i), text: o.text }))} chosen={chosen} onChoose={choose} locked={locked} />
      ) : (
        <form className="number-answer" onSubmit={submit}>
          <input type="text" inputMode="text" autoComplete="off" aria-labelledby={id} value={typed} disabled={locked} onChange={(e) => setTyped(e.target.value)} />
          <span>{answer.unit}</span>
          <button type="submit" className="action" disabled={locked}>
            Check
          </button>
        </form>
      )}
      <Reply reply={reply} />
      <HintPanel hints={task.hints} opened={opened} onOpen={open} suggest={!once && tries >= 2 && !reply?.correct} solution={answer.kind === "code" ? answer.solution : undefined} />
    </div>
  );
}

export function Reply({ reply }: { reply?: { correct: boolean; ask?: string } }) {
  return (
    <div className="reply" aria-live="polite">
      {reply && (
        <p>
          <strong>{reply.correct ? "Yes, that fits." : "Let’s look again."}</strong> {reply.ask}
        </p>
      )}
    </div>
  );
}
