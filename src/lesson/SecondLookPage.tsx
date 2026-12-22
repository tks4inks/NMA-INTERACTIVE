import { useState } from "react";
import { ExerciseCard } from "../components/ExerciseCard";
import { nextUp } from "../engine/lessons";
import { newSeed } from "../engine/random";
import { secondLook } from "../engine/second-look";
import { save, useProgress } from "../progress/store";

/** A few questions from earlier lessons. Skipping them is always fine. */
export function SecondLookPage() {
  const { progress } = useProgress();
  const [tasks] = useState(() => secondLook(progress, newSeed()));
  const [at, setAt] = useState(0);
  const [settled, setSettled] = useState(false);
  const task = tasks[at];
  const next = nextUp(progress);
  const onward = next && <a className={task ? "back" : "primary"} href={next.href} onClick={() => save.looked()}>{task ? "Skip" : "Next"}: {next.label}</a>;

  return (
    <div className="lesson">
      <header className="lesson-head">
        <p className="kicker"><a href="#/">Map</a> · Second look</p>
        <h1>Do these still make sense?</h1>
      </header>
      {task ? (
        <div className="stack">
          <p className="kicker" aria-live="polite">Question {at + 1} of {tasks.length}, from lesson {task.skill}</p>
          <ExerciseCard key={task.key} task={task} onSettled={() => setSettled(true)} />
          <div className="lesson-foot">
            {settled && (
              <button type="button" className="primary" onClick={() => { setAt(at + 1); setSettled(false); if (at === tasks.length - 1) save.looked(); }}>
                {at === tasks.length - 1 ? "Finish" : "Next question"}
              </button>
            )}
            {!settled && onward}
          </div>
        </div>
      ) : (
        <div className="stack">
          <p className="story">{tasks.length ? "That is your second look for today. Ideas last longer when you meet them again." : "Finish a lesson first. Then questions from it can come back here."}</p>
          <div className="button-row">{onward}</div>
        </div>
      )}
    </div>
  );
}
