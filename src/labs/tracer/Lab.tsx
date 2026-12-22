import { useState, type FormEvent } from "react";
import type { LabProps } from "../registry";
import { framesOf, programs, questionsIn, valueIn, type ProgramId } from "./programs";

/** Runs a program one line at a time, and stops to ask what will happen next. */
export const tracerFor = (id: ProgramId) =>
  function Tracer({ report }: LabProps) {
    const frames = framesOf(id);
    const questions = questionsIn(id);
    const [at, setAt] = useState(0);
    const [answered, setAnswered] = useState(0);
    const [typed, setTyped] = useState("");
    const [reply, setReply] = useState("");
    const frame = frames[at]!;
    const over = at === frames.length - 1;
    const question = questions[answered]?.at === at ? questions[answered] : undefined;

    function step() {
      setAt(at + 1);
      setReply("");
    }
    function guess(e: FormEvent) {
      e.preventDefault();
      if (!question || !typed.trim()) return;
      if (typed.trim().replace("−", "-") !== question.answer) return setReply(question.ask);
      setAnswered(answered + 1);
      report({ answered: answered + 1 });
      setTyped("");
      setAt(at + 1);
      setReply(question.name ? `Yes. ${question.name} is ${question.answer}.` : `Yes. Line ${question.answer} is next.`);
    }
    return (
      <>
        <ol className="trace-code" aria-label="The program">
          {programs[id].code.split("\n").map((l, i) => (
            <li key={i} className={!over && frame.line === i + 1 ? "now" : undefined} aria-current={!over && frame.line === i + 1 ? "step" : undefined}>{l || " "}</li>
          ))}
        </ol>
        <p className="tag">{over ? "The program has finished." : `Line ${frame.line} is about to run.`} {frame.inside && `You are inside ${frame.inside}. `}Stored right now:</p>
        <ul className="drawers" aria-label="Stored values">
          {frame.vars.map(([name, value]) => (
            <li key={name} className={at > 0 && valueIn(frames[at - 1], name) !== value ? "fresh" : undefined}><span>{name}</span><strong>{value}</strong></li>
          ))}
          {!frame.vars.length && <li><span>Nothing yet</span></li>}
        </ul>
        {frame.printed && <p>Printed: <strong>{frame.printed.trim()}</strong></p>}
        {question ? (
          <form className="number-answer" onSubmit={guess}>
            <label>
              {question.name ? <>After line {question.line} runs, what will <strong>{question.name}</strong> hold? </> : <>Which line runs next? </>}
              <input type="text" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
            </label>
            <button type="submit" className="action">Check and step</button>
          </form>
        ) : (
          <div className="button-row">
            <button type="button" className="action" onClick={step} aria-disabled={over} disabled={over}>Run this line</button>
            {at > 0 && <button type="button" className="plain-button" onClick={() => { setAt(0); setReply(""); if (answered < questions.length) setAnswered(0); }}>Back to the start</button>}
          </div>
        )}
        <p className="lab-reply" aria-live="polite">{reply}</p>
      </>
    );
  };
