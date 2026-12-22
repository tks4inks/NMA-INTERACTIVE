import { useState, type ReactNode } from "react";
import { acts, nmaOrder, tracks, tutorial } from "../engine/course";
import { finale, findCase, isDone, lessonHref, nextUp, openTrack, passed, qualifyingCase, type Lesson } from "../engine/lessons";
import type { Case, Track } from "../engine/map-schema";
import { isDue } from "../engine/second-look";
import { useProgress } from "../progress/store";
import { TwoPictures } from "./TwoPictures";

function Sources({ ids, label }: { ids: string[]; label: string }) {
  if (!ids.length) return null;
  return (
    <div className="sources">
      <h4>{label}</h4>
      <ul>
        {ids.map((id) => (
          <li key={id}>
            <a href={tutorial(id).url}>{tutorial(id).title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row(props: { tab: string; title: string; note: string; open: boolean; status?: string; children: ReactNode }) {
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
          <span className="status">{props.status ?? (props.open ? "Open" : "Not open yet")}</span>
        </summary>
        <div className="row-body">{props.children}</div>
      </details>
    </li>
  );
}

function TrackRow({ track }: { track: Track }) {
  const { progress } = useProgress();
  const open = openTrack(track.letter);
  const at = `#/track/${track.letter.toLowerCase()}`;
  const done = open?.investigations.filter((l) => isDone(l, progress)).map((l) => l.code) ?? [];
  return (
    <Row
      tab={track.letter}
      title={track.title}
      note={`Track ${track.letter}, ${track.lessons.length} lessons`}
      open={Boolean(open)}
      status={passed(track.letter, progress) ? "Complete" : done.length ? `${done.length} of ${track.lessons.length} done` : undefined}
    >
      <h4>By the end, you can</h4>
      <ol className="lessons">
        {track.lessons.map((lesson) => (
          <li key={lesson.id}>
            {open ? (
              <a href={`#/lesson/${lesson.id.toLowerCase()}`}>{lesson.title}</a>
            ) : (
              <strong>{lesson.title}</strong>
            )}
            <span>
              {lesson.canDo}
              {done.includes(lesson.id) && " (done)"}
            </span>
          </li>
        ))}
      </ol>
      {open && (
        <div className="button-row">
          <a className="action" href={`${at}/board`}>Clue board</a>
          <a className="action" href={`${at}/checkpoint`}>Checkpoint {track.letter}</a>
        </div>
      )}
      <Sources
        label="Adapted from these NMA lessons"
        ids={[...new Set(track.lessons.flatMap((l) => l.nmaSource))]}
      />
    </Row>
  );
}

/** Links to investigations, with a note on those that are done. */
function Links({ items }: { items: Lesson[] }) {
  const { progress } = useProgress();
  return (
    <ul className="questions">
      {items.map((l) => <li key={l.code}><a href={lessonHref(l)}>{l.title}</a>{isDone(l, progress) && " (done)"}</li>)}
    </ul>
  );
}

function CaseRow({ item }: { item: Case }) {
  const { progress } = useProgress();
  const open = findCase(item.number);
  const done = open?.investigations.filter((l) => isDone(l, progress)).length ?? 0;
  return (
    <Row
      tab={String(item.number)}
      title={item.title}
      note={`Case ${item.number}, NMA ${item.nmaDay} ${item.nmaTopic}`}
      open={Boolean(open)}
      status={open && isDone(open.report, progress) ? "Complete" : done ? `${done} of ${item.investigations.length} done` : undefined}
    >
      <h4>Questions you will investigate</h4>
      {open ? (
        <>
          <Links items={open.investigations} />
          <div className="button-row">
            <a className="action" href={`#/case/${item.number}/board`}>Clue board</a>
            <a className="action" href={lessonHref(open.report)}>Report page</a>
          </div>
          {open.cold.length > 0 && <><h4>Cold cases, if you want more</h4><Links items={open.cold} /></>}
        </>
      ) : (
        <ul className="questions">
          {item.investigations.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      )}
      <Sources label="Adapted from these NMA tutorials" ids={item.nmaSource} />
      <Sources label="Optional extra cases" ids={item.coldCases} />
    </Row>
  );
}

function Section(props: { title: string; intro: string; children: ReactNode }) {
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

function QualifyingCase() {
  const { progress } = useProgress();
  return (
    <Row tab="Q" title="Build a neuron from an empty page" note="The Qualifying Case" open status={isDone(qualifyingCase, progress) ? "Complete" : undefined}>
      <p>
        You write a working model of a brain cell yourself, starting from a blank page. It uses every track
        above, and it is the best way to get ready for Case 1.
      </p>
      <a className="action" href={lessonHref(qualifyingCase)}>Open the Qualifying Case</a>
    </Row>
  );
}

function Finale() {
  const { progress } = useProgress();
  return (
    <Section title="Finale" intro="Finish with a certificate and your own Case Report.">
      <Row tab="?" title={finale.title} note="Your final project" open status={isDone(finale, progress) ? "Complete" : undefined}>
        <p>
          You use what you built to predict the mouse’s choices from its brain activity. Then you test your
          answer, try to break it, and say what it does not show.
        </p>
        <div className="button-row">
          <a className="action" href={lessonHref(finale)}>Open the finale</a>
          <a className="action" href="#/report">Your Case Report</a>
        </div>
      </Row>
    </Section>
  );
}

function LearningOrder() {
  return (
    <>
      <Section
        title="Prep Course"
        intro="Start here from zero. You learn the brain basics, maths and Python by building one brain cell."
      >
        {tracks.map((t) => (
          <TrackRow key={t.id} track={t} />
        ))}
        <QualifyingCase />
      </Section>
      {acts.map((act) => (
        <Section key={act.number} title={`Act ${act.number}: ${act.title}`} intro={`Earns the rank of ${act.rank}.`}>
          {act.cases.map((c) => (
            <CaseRow key={c.id} item={c} />
          ))}
        </Section>
      ))}
      <Finale />
    </>
  );
}

function NmaOrder() {
  return (
    <>
      <Section title="NMA pre-course" intro="The preparation Neuromatch Academy asks for.">
        {nmaOrder.precourse.map((t) => (
          <TrackRow key={t.id} track={t} />
        ))}
      </Section>
      <Section title="Added here" intro="Extra help that is not part of NMA, for people starting from zero.">
        {nmaOrder.added.map((t) => (
          <TrackRow key={t.id} track={t} />
        ))}
        <QualifyingCase />
      </Section>
      {nmaOrder.weeks.map(({ week, cases }) => (
        <Section key={week} title={`NMA week ${week}`} intro="In the order NMA teaches it.">
          {cases.map((c) => (
            <CaseRow key={c.id} item={c} />
          ))}
        </Section>
      ))}
      <Finale />
    </>
  );
}

export function CourseMap() {
  const [inNmaOrder, setInNmaOrder] = useState(false);
  const { progress } = useProgress();
  const next = nextUp(progress);
  return (
    <>
      <div className="opening">
        <div>
          <h1>How does a mouse’s brain decide between left and right?</h1>
          <p className="lead">
            Learn how scientists read the brain by solving that question yourself, one clue at a time. You need
            no maths or coding to begin.
          </p>
          <div className="begin">
            {next ? (
              <a className="primary" href={next.href}>
                {next.started ? "Continue" : "Start here"}: {next.label}
              </a>
            ) : (
              <p>
                <strong>You have finished everything that is open.</strong>
              </p>
            )}
          </div>
          {isDue(progress) && (
            <p className="notice">
              Welcome back. <a href="#/second-look">Take a second look</a>: three quick questions from earlier lessons. You can skip it.
            </p>
          )}
          <p>Everything on this map is open. Going in order is the easiest way.</p>
        </div>
        <TwoPictures />
      </div>
      <label className="order-switch">
        <input type="checkbox" checked={inNmaOrder} onChange={(e) => setInNmaOrder(e.target.checked)} />
        Show in NMA order
      </label>
      {inNmaOrder ? <NmaOrder /> : <LearningOrder />}
    </>
  );
}
