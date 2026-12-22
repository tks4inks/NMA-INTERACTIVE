import { useState } from "react";
import { ExerciseCard } from "../components/ExerciseCard";
import { findIntro, findLesson, furthestStep, isDone, isReady, nextUp, openTrack, resumeStep, stepsOf, type Lesson } from "../engine/lessons";
import { practiceSet } from "../engine/practice";
import { newSeed } from "../engine/random";
import type { Beat } from "../engine/schema";
import { IntroPlayer } from "../intro/IntroPlayer";
import { save, useProgress } from "../progress/store";
import { BeatView } from "./Beats";

const stepNames: Record<Beat["kind"], string> = {
  scene: "The scene", predict: "Make a guess", lab: "Test it", confront: "Compare",
  explain: "Say it your way", name: "Give it a name", transfer: "Try it somewhere new", code: "Teach the computer", clue: "Your clue",
};

export function LessonPage({ code, step }: { code: string; step?: string }) {
  const { progress } = useProgress();
  const lesson = findLesson(code)!;
  const steps = stepsOf(lesson);
  const limit = steps.indexOf(furthestStep(lesson, progress));
  // An address can ask for a step that is not open yet. Show the furthest one that is.
  const asked = step && steps.includes(step) ? step : resumeStep(lesson, progress);
  const at = Math.min(steps.indexOf(asked), limit);
  const now = steps[at]!;
  const beat = lesson.beats.find((b) => b.id === now);
  const link = (i: number) => `#/lesson/${code.toLowerCase()}/${steps[i]}`;
  const nameOf = (id: string) => {
    const b = lesson.beats.find((x) => x.id === id);
    return b ? stepNames[b.kind] : id === "intro" ? "Cartoon" : "Practice";
  };

  function goOn() {
    if (beat) {
      save.finish(`${lesson.code}/${beat.id}`);
      if (beat.kind === "clue") save.clue(beat.clueId);
    }
    window.location.assign(link(at + 1));
  }
  const ready = !beat || isReady(lesson, beat, progress);

  return (
    <div className="lesson">
      <header className="lesson-head">
        <p className="kicker">
          <a href="#/">Track {lesson.track}</a> · Lesson {lesson.code} · {nameOf(now)}
        </p>
        <h1>{now === "practice" ? `Practise: ${lesson.title}` : lesson.question}</h1>
        <nav aria-label="Steps in this lesson">
          <ol className="steps">
            {steps.map((id, i) => (
              <li key={id}>
                {i <= limit ? (
                  <a href={link(i)} aria-current={i === at ? "step" : undefined} aria-label={nameOf(id)} title={nameOf(id)} />
                ) : (
                  <span title={nameOf(id)} />
                )}
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <div key={now} className="step">
        {now === "intro" && <IntroPlayer intro={findIntro(lesson.code)!} />}
        {beat && <BeatView beat={beat} lesson={lesson} progress={progress} />}
        {now === "practice" && <PracticeSet lesson={lesson} />}
      </div>

      {now !== "practice" && (
        <div className="lesson-foot">
          {at > 0 && <a className="back" href={link(at - 1)}>Back</a>}
          <button type="button" className="primary" aria-disabled={!ready} aria-describedby={ready ? undefined : "why-wait"} onClick={() => ready && goOn()}>
            {now === "intro" ? "Start the lesson" : beat?.kind === "clue" ? "Pin it to your board" : "Continue"}
          </button>
          {!ready && beat && <p id="why-wait" className="quiet">{waitingFor(beat)}</p>}
        </div>
      )}
    </div>
  );
}

function waitingFor(beat: Beat) {
  if (beat.kind === "predict") return "Pick a guess to continue. Any guess is fine.";
  if (beat.kind === "lab") return "Reach the goal to continue, or open the walkthrough.";
  if (beat.kind === "code") return "Get every check to pass to continue, or open the walkthrough.";
  if (beat.kind === "explain") return "Compare with the key ideas to continue.";
  return "Find the answer that fits to continue, or open the walkthrough.";
}

function PracticeSet({ lesson }: { lesson: Lesson }) {
  const { progress } = useProgress();
  const track = openTrack(lesson.track)!;
  const [seed, setSeed] = useState(newSeed);
  const [at, setAt] = useState(0);
  const [settled, setSettled] = useState(false);
  const tasks = practiceSet(track.practice, lesson.code, seed);
  const task = tasks[at];
  const next = nextUp(progress);

  if (!isDone(lesson, progress)) return null;
  if (!task)
    return (
      <div className="stack">
        <p className="story">That is all eight. New numbers are ready whenever you want another round.</p>
        <div className="button-row">
          {next && <a className="primary" href={next.href}>Next: {next.label}</a>}
          <button type="button" className="action" onClick={() => { setSeed(newSeed()); setAt(0); setSettled(false); }}>
            Practise again
          </button>
        </div>
      </div>
    );

  function goOn() {
    if (at === tasks.length - 1) save.practised(lesson.code);
    setAt(at + 1);
    setSettled(false);
  }
  return (
    <div className="stack">
      <p className="kicker" aria-live="polite">
        Exercise {at + 1} of {tasks.length}
        {task.skill !== lesson.code && `, back from lesson ${task.skill}`}
      </p>
      <ExerciseCard key={`${seed}-${task.key}`} task={task} onSettled={() => setSettled(true)} />
      <div className="lesson-foot">
        {settled ? (
          <button type="button" className="primary" onClick={goOn}>
            {at === tasks.length - 1 ? "Finish" : "Next exercise"}
          </button>
        ) : (
          <p className="quiet">
            Practice is optional. {next && <a href={next.href}>Skip to: {next.label}</a>}
          </p>
        )}
      </div>
    </div>
  );
}
