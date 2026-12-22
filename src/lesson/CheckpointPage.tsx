import { useState } from "react";
import { ExerciseCard } from "../components/ExerciseCard";
import { openTrack, passed } from "../engine/lessons";
import { checkpointSet, markCheckpoint, secondChances, type Marked } from "../engine/practice";
import { newSeed } from "../engine/random";
import { save, useProgress } from "../progress/store";

export function CheckpointPage({ letter }: { letter: string }) {
  const { progress } = useProgress();
  const track = openTrack(letter)!;
  const [seed, setSeed] = useState<number>();
  const [results, setResults] = useState<Marked[]>([]);
  const [current, setCurrent] = useState<Marked>();
  const main = seed === undefined ? [] : checkpointSet(track.practice, seed);
  // With 80% reached, each skill still missing gets one more task before the result.
  const first = markCheckpoint(results.slice(0, main.length));
  const extra = seed !== undefined && results.length >= main.length && first.enough ? secondChances(track.practice, first.missing, seed) : [];
  const tasks = [...main, ...extra];
  const task = tasks[results.length];
  const again = results.length >= main.length;
  const plan = checkpointSet(track.practice, 1);
  const written = plan.filter((t) => t.answer.kind === "code").length;

  function start() {
    setSeed(newSeed());
    setResults([]);
    setCurrent(undefined);
  }

  function goOn() {
    if (!current) return;
    const next = [...results, current];
    setResults(next);
    setCurrent(undefined);
    const mark = markCheckpoint(next);
    const more = !next.some((r) => r.again) && mark.enough && mark.missing.length > 0;
    if (next.length >= tasks.length && !more) save.attempt({ track: track.letter, at: new Date().toISOString(), right: mark.right, total: mark.total, passed: mark.passed, skills: mark.skills });
  }

  const head = (
    <header className="lesson-head">
      <p className="kicker"><a href="#/">Track {letter}</a> · Checkpoint</p>
      <h1>{task ? (again ? `Second chance ${results.length - main.length + 1} of ${extra.length}` : `Task ${results.length + 1} of ${main.length}`) : `Checkpoint ${letter}: ${track.title}`}</h1>
    </header>
  );

  if (task)
    return (
      <div className="lesson">
        {head}
        <div key={task.key} className="step stack">
          {again && <p className="quiet">You reached 80%. This is a fresh task for a skill you missed, {task.skill}.</p>}
          <ExerciseCard task={task} once onSettled={(o) => setCurrent({ skill: task.skill, right: o.firstTry && !o.sawWalkthrough, ...(again && { again }) })} />
          <div className="lesson-foot">
            <button type="button" className="primary" aria-disabled={!current} onClick={goOn}>
              {results.length === main.length + extra.length - 1 ? "See how you did" : "Next task"}
            </button>
            {!current && <p className="quiet">{task.answer.kind === "code" ? "Run your code as often as you like. The first three hints are free." : "Your first answer counts here. The first three hints are free."}</p>}
          </div>
        </div>
      </div>
    );

  if (results.length) {
    const mark = markCheckpoint(results);
    return (
      <div className="lesson">
        {head}
        <div className="stack">
          <p className="story" role="status">
            <strong>{mark.passed ? "You passed." : "Not there yet, and you can try again as often as you like."}</strong>{" "}
            {mark.right} of {mark.total} tasks were right first time.{" "}
            {mark.passed ? `Track ${letter} is complete.` : "A pass needs 80%, with at least one right for every skill."}
          </p>
          <ul className="skills">
            {track.lessons.map((l) => {
              const s = mark.skills[l.id]!;
              return (
                <li key={l.id}>
                  <span className="score">{s.right} of {s.total}</span>
                  <span>
                    {l.canDo}.{" "}
                    {s.right < s.total && <a href={`#/lesson/${l.id.toLowerCase()}`}>Go back to {l.id}, {l.title}</a>}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="button-row">
            {mark.passed && <a className="primary" href="#/">Back to the map</a>}
            <button type="button" className={mark.passed ? "action" : "primary"} onClick={start}>Try again with new numbers</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson">
      {head}
      <div className="stack">
        {passed(letter, progress) && <p><strong>You have already passed this one.</strong> You can take it again for practice.</p>}
        <p className="story">{plan.length} short tasks, covering every lesson. {written > 0 && "Some ask you to write code. "}Nothing is timed. Pass by getting 80% right, with at least one right for every skill.</p>
        <p>If you already know this material, start here. Passing completes the track. If you miss something, you will see which lesson teaches it.</p>
        <div className="button-row">
          <button type="button" className="primary" onClick={start}>Start the Checkpoint</button>
        </div>
      </div>
    </div>
  );
}
