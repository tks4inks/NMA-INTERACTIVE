import { Machine } from "../components/Machine";
import { useId, useState, type ReactNode } from "react";
import { Bars } from "../components/Bars";
import { Disc } from "../components/Disc";
import { EquationView } from "../components/Equation";
import { Reply } from "../components/ExerciseCard";
import { HintPanel } from "../components/Hints";
import { Options } from "../components/Options";
import { Rich } from "../components/Rich";
import type { Lesson } from "../engine/lessons";
import type { Beat, BeatOf, Hints } from "../engine/schema";
import { CodeTask } from "../python/CodeTask";
import { labs } from "../labs/registry";
import { save, type Progress } from "../progress/store";

type Props<K extends Beat["kind"]> = { beat: BeatOf<K>; id: string; lesson: Lesson; progress: Progress };

const visuals: Record<string, ReactNode> = {
  "faint-discs": (
    <div className="disc-row">
      <Disc label="Bold stripes" />
      <Disc strength={0.3} label="Faint stripes" />
      <Disc strength={0.07} label="Stripes that are almost invisible" />
    </div>
  ),
  "tilted-discs": (
    <div className="disc-row">
      <Disc label="Upright stripes" />
      <Disc tilt={60} label="Tilted stripes" />
    </div>
  ),
  "cut-bars": <Bars bars={[{ name: "Before", value: 50 }, { name: "After", value: 54 }]} from={46} to={56} showScale={false} />,
};
export const visualIds = Object.keys(visuals);

function SavedHints({ hints, id, progress, ...rest }: { hints: Hints; id: string; progress: Progress; suggest?: boolean; solution?: string }) {
  return <HintPanel hints={hints} opened={progress.hints[id] ?? 0} onOpen={(n) => save.hint(id, n)} {...rest} />;
}

function SceneBeat({ beat }: Props<"scene">) {
  return (
    <>
      <p className="story">
        <Rich text={beat.text} />
      </p>
      {beat.visual && visuals[beat.visual]}
    </>
  );
}

function PredictBeat({ beat, id, progress }: Props<"predict">) {
  const chosen = progress.picks[id]?.at(-1);
  return (
    <>
      <p className="question">{beat.prompt}</p>
      <Options label="Your guess" options={beat.options.map((o) => ({ key: o.id, text: o.text }))} chosen={chosen} onChoose={(o) => save.pick(id, o)} />
      <div className="reply" aria-live="polite">
        {chosen && (
          <p>
            <strong>Your guess is saved.</strong> {beat.options.find((o) => o.id === chosen)?.followUp} You will test it next.
          </p>
        )}
      </div>
      <SavedHints hints={beat.hints} id={id} progress={progress} />
    </>
  );
}

function LabBeat({ beat, id, progress }: Props<"lab">) {
  const { Lab } = labs[beat.lab]!;
  const { metric, op, value } = beat.goal;
  const reached = progress.goals[id];
  return (
    <div className="with-lab">
      <p className="lab-task">
        <Rich text={beat.task} />
      </p>
      <div className="lab">
        <Lab report={(m) => {
          const now = m[metric];
          if (now !== undefined && (op === ">=" ? now >= value : now <= value)) save.goal(id);
        }} />
      </div>
      <div className="lab-side">
        <p className="reply" aria-live="polite">
          {reached && <strong>You did it. Keep exploring, or continue.</strong>}
        </p>
        <SavedHints hints={beat.hints} id={id} progress={progress} />
      </div>
    </div>
  );
}

function ConfrontBeat({ beat, lesson, progress }: Props<"confront">) {
  const predict = lesson.beats.find((b) => b.id === beat.predictId);
  const first = progress.picks[`${lesson.code}/${beat.predictId}`]?.at(-1);
  const guess = predict?.kind === "predict" && predict.options.find((o) => o.id === first);
  return (
    <>
      <div className="compare">
        <div>
          <h2 className="kicker">Your guess</h2>
          <p>{guess ? guess.text : "You did not save a guess."}</p>
        </div>
        <div>
          <h2 className="kicker">What the lab showed</h2>
          <p>{beat.finding}</p>
        </div>
      </div>
      <p className="question">{beat.ask}</p>
      <p className="quiet">Think it over for a moment. You will write it down next.</p>
    </>
  );
}

function ExplainBeat({ beat, id, progress }: Props<"explain">) {
  const field = useId();
  const answer = progress.answers[id] ?? { text: "", ticked: [], compared: false };
  const tick = (i: number) =>
    save.answer(id, { ...answer, ticked: answer.ticked.includes(i) ? answer.ticked.filter((x) => x !== i) : [...answer.ticked, i] });
  const before = beat.recall && progress.answers[beat.recall]?.text.trim();
  return (
    <>
      {beat.recall && (
        <div className="ticket">
          <p><strong>What you wrote earlier</strong></p>
          <p>{before || <>Nothing yet. You can still <a href={`#/lesson/${beat.recall.split("/")[0]!.toLowerCase()}`}>write that page</a>, or start fresh here.</>}</p>
        </div>
      )}
      <label className="question" htmlFor={field}>
        {beat.ask}
      </label>
      <textarea id={field} rows={4} value={answer.text} onChange={(e) => save.answer(id, { ...answer, text: e.target.value })} />
      <p className="quiet">Rough words are fine. Nobody grades this, and it stays on your device.</p>
      {!answer.compared ? (
        <button type="button" className="action" onClick={() => save.answer(id, { ...answer, compared: true })}>
          Compare with the key ideas
        </button>
      ) : (
        <div className="key-ideas">
          <fieldset>
            <legend>Which of these did you cover?</legend>
            {beat.keyIdeas.map((idea, i) => (
              <label key={idea}>
                <input type="checkbox" checked={answer.ticked.includes(i)} onChange={() => tick(i)} />
                {idea}
              </label>
            ))}
          </fieldset>
          <p>
            <strong>One way to say it:</strong> {beat.sample}
          </p>
        </div>
      )}
    </>
  );
}

function NameBeat({ beat, lesson }: Props<"name">) {
  const lab = lesson.beats.find((b) => b.kind === "lab");
  return (
    <>
      <p className="quiet">Scientists have a name for what you found.</p>
      <h2 className="term-name">{beat.term}</h2>
      <p className="story">
        <Rich text={beat.meaning} />
      </p>
      {beat.equation && lab?.kind === "lab" && <EquationView equation={beat.equation} Lab={labs[lab.lab]!.Lab} />}
    </>
  );
}

function TransferBeat({ beat, id, progress }: Props<"transfer">) {
  const picks = progress.picks[id] ?? [];
  const chosen = beat.options.find((o) => o.id === picks.at(-1));
  function choose(option: string) {
    const right = beat.options.find((o) => o.id === option)?.correct;
    if (right && !picks.length && (progress.hints[id] ?? 0) < 4) save.star(id);
    save.pick(id, option);
  }
  return (
    <>
      <p className="question">{beat.prompt}</p>
      <Options label="Answers" options={beat.options.map((o) => ({ key: o.id, text: o.text }))} chosen={chosen?.id} onChoose={choose} />
      <Reply reply={chosen && { correct: chosen.correct, ask: chosen.followUp }} />
      {chosen?.correct && progress.stars.includes(id) && <p className="quiet">★ First try. You earned an insight star.</p>}
      <SavedHints hints={beat.hints} id={id} progress={progress} suggest={picks.length >= 2 && !chosen?.correct} />
    </>
  );
}

const codeAsk = {
  run: "Read it first and guess what it will do. Then run it.",
  arrange: "Put the lines in an order that works. Then run them.",
  fill: "Fill the gap where you see ___. Then run it.",
  write: "Write it yourself. Then run it.",
};

function CodeBeat({ beat, id, lesson, progress }: Props<"code">) {
  const before = lesson.beats.slice(0, lesson.beats.indexOf(beat)).findLast((b) => b.kind === "code");
  const carried = beat.carry && before && progress.goals[`${lesson.code}/${before.id}`] ? progress.code[`${lesson.code}/${before.id}`] : undefined;
  const [tries, setTries] = useState(0);
  const done = progress.goals[id];
  return (
    <>
      <p className="story"><Rich text={beat.task} /></p>
      <p className="quiet">{codeAsk[beat.level]}</p>
      <CodeTask code={beat} saved={progress.code[id] ?? carried} onSave={(t) => save.code(id, t)}
        onResult={(passed) => {
          setTries(tries + 1);
          if (passed) save.goal(id);
        }} />
      <SavedHints hints={beat.hints} id={id} progress={progress} suggest={tries >= 2 && !done} solution={beat.solution} />
    </>
  );
}

export function ClueCard({ text, code, fresh }: { text: string; code: string; fresh?: boolean }) {
  return (
    <div className={fresh ? "clue fresh" : "clue"}>
      <p className="kicker">Clue {code}</p>
      <p>{text}</p>
    </div>
  );
}

export function BeatView({ beat, lesson, progress }: { beat: Beat; lesson: Lesson; progress: Progress }) {
  const shared = { id: `${lesson.code}/${beat.id}`, lesson, progress };
  switch (beat.kind) {
    case "scene": return <SceneBeat beat={beat} {...shared} />;
    case "predict": return <PredictBeat beat={beat} {...shared} />;
    case "lab": return <LabBeat beat={beat} {...shared} />;
    case "confront": return <ConfrontBeat beat={beat} {...shared} />;
    case "explain": return <ExplainBeat beat={beat} {...shared} />;
    case "name": return <NameBeat beat={beat} {...shared} />;
    case "machine": return <Machine beat={beat} />;
    case "transfer": return <TransferBeat beat={beat} {...shared} />;
    case "code": return <CodeBeat key={beat.id} beat={beat} {...shared} />;
    case "clue": return <ClueCard text={beat.text} code={lesson.code} fresh />;
  }
}
