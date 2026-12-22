import { useState } from "react";
import { ExerciseCard } from "../components/ExerciseCard";
import { beforeTheDoor, findIntro, findLesson, furthestStep, isDone, isLocked, isReady, nextAfter, nextUp, openTrack, ranksOf, resumeStep, stepsOf, type Lesson } from "../engine/lessons";
import { practiceSet } from "../engine/practice";
import { newSeed } from "../engine/random";
import type { Beat } from "../engine/schema";
import { IntroPlayer } from "../intro/IntroPlayer";
import { save, useProgress } from "../progress/store";
import { BeatView } from "./Beats";

const stepNames: Record<Beat["kind"], string> = {
  scene: "The scene", predict: "Make a guess", lab: "Test it", confront: "Compare",
  explain: "Say it your way", name: "Give it a name", machine: "See the whole machine", transfer: "Try it somewhere new", code: "Teach the computer", clue: "Your clue",
};
const pageNames: Record<string, string> = { intro: "Intro", practice: "Practice", done: "What next" };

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
    return b ? stepNames[b.kind] : pageNames[id]!;
  };

  function goOn() {
    if (beat) {
      save.finish(`${lesson.code}/${beat.id}`);
      if (beat.kind === "clue") save.clue(beat.clueId);
    }
    window.location.assign(link(at + 1));
  }
  if (isLocked(lesson, progress)) return <Door />;
  const ready = !beat || isReady(lesson, beat, progress);

  return (
    <div className="lesson">
      <header className="lesson-head">
        <p className="kicker">
          <a href="#/">{placeOf(lesson)}</a> · {nameOf(now)}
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
        {beat?.kind === "scene" && lesson.needsLessons.length > 0 && <Refreshers codes={lesson.needsLessons} />}
        {beat && <BeatView beat={beat} lesson={lesson} progress={progress} />}
        {now === "practice" && <PracticeSet lesson={lesson} />}
        {now === "done" && <Done lesson={lesson} />}
      </div>

      {now !== "practice" && now !== "done" && (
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

const placeOf = ({ code, track }: Lesson) =>
  code === "Q" ? "The Qualifying Case" : code === "Finale" ? "The finale" : /^\d/.test(code) ? `Case ${track}${code.endsWith("R") ? ", report page" : code.includes("C") ? ", cold case" : `, investigation ${code}`}` : `Track ${track}, lesson ${code}`;

/** Lessons worth a second look before this one. They open in a new tab, so the learner keeps their place. */
function Refreshers({ codes }: { codes: string[] }) {
  return (
    <details className="detail">
      <summary>What this builds on</summary>
      <ul>
        {codes.map((c) => <li key={c}><a href={`#/lesson/${c.toLowerCase()}/n1`} target="_blank" rel="noreferrer">{c}. {findLesson(c)?.title}</a></li>)}
      </ul>
    </details>
  );
}

/** The locked door to the main course. It shows only when LOCKED_DOOR is on in content/settings.ts. */
function Door() {
  const { progress } = useProgress();
  return (
    <div className="prose">
      <h1>This door is still locked</h1>
      <p>The main course uses everything from the Prep Course, so it opens when you have shown those skills. This is what is left:</p>
      <ul>{beforeTheDoor(progress).map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul>
    </div>
  );
}

/** The page after an investigation or a project. */
function Done({ lesson }: { lesson: Lesson }) {
  const { progress } = useProgress();
  if (!isDone(lesson, progress)) return null;
  const next = nextAfter(lesson, progress);
  const ranks = ranksOf(progress);
  const page = lesson.figure || /R$|^Q$|^Finale$/.test(lesson.code);
  return (
    <div className="stack">
      <p className="story">{page ? "This page is now in your Case Report." : "Your clue is on the board."}</p>
      {page && ranks.length > 0 && (
        <>
          <p>Your rank: <strong>{ranks.at(-1)}</strong>.</p>
          <p className="notice">Everything is kept in this browser only. This is a good moment to <a href="#/notebook">save a backup file</a>.</p>
        </>
      )}
      <div className="button-row">
        {next && <a className="primary" href={next.href}>Next: {next.label}</a>}
        {page && <a className="action" href="#/report">See your Case Report</a>}
      </div>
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
