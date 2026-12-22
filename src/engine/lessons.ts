import { caseContents } from "../../content/cases";
import { finale as finaleContent } from "../../content/finale";
import { qualifying } from "../../content/prep/qualifying";
import { LOCKED_DOOR } from "../../content/settings";
import { board as boardA } from "../../content/prep/a/board";
import { lessons as lessonsA } from "../../content/prep/a/lessons";
import { practice as practiceA } from "../../content/prep/a/practice";
import { board as boardB } from "../../content/prep/b/board";
import { lessons as lessonsB } from "../../content/prep/b/lessons";
import { practice as practiceB } from "../../content/prep/b/practice";
import { board as boardC } from "../../content/prep/c/board";
import { lessons as lessonsC } from "../../content/prep/c/lessons";
import { practice as practiceC } from "../../content/prep/c/practice";
import { board as boardD } from "../../content/prep/d/board";
import { lessons as lessonsD } from "../../content/prep/d/lessons";
import { practice as practiceD } from "../../content/prep/d/practice";
import { board as boardE } from "../../content/prep/e/board";
import { lessons as lessonsE } from "../../content/prep/e/lessons";
import { practice as practiceE } from "../../content/prep/e/practice";
import { board as boardF } from "../../content/prep/f/board";
import { lessons as lessonsF } from "../../content/prep/f/lessons";
import { practice as practiceF } from "../../content/prep/f/practice";
import { board as boardG } from "../../content/prep/g/board";
import { lessons as lessonsG } from "../../content/prep/g/lessons";
import { practice as practiceG } from "../../content/prep/g/practice";
import { intros as introContent } from "../../content/intros";
import timings from "../../content/intro-timings.json";
import type { Progress } from "../progress/store";
import { codeOf, groupOf } from "./codes";
import { cases, tracks } from "./course";
import type { Generator } from "./practice";
import { Board, Intro, Investigation, Project, type Beat } from "./schema";

const named = <T extends { id: string }>(l: T) => ({ ...l, code: codeOf(l.id), track: groupOf(codeOf(l.id)) });
const investigation = (l: unknown) => named(Investigation.parse(l));
const project = (l: unknown) => named(Project.parse(l));

/** Everything a learner can open: lessons, investigations and projects, in the order they meet them. */
export type Lesson = ReturnType<typeof investigation> & { figure?: string };
export const prep: Lesson[] = [...lessonsA, ...lessonsB, ...lessonsC, ...lessonsD, ...lessonsE, ...lessonsF, ...lessonsG].map(investigation);
export const qualifyingCase: Lesson = project(qualifying);
export const openCases = caseContents.map((c) => ({
  number: c.number,
  board: Board.parse(c.board),
  investigations: c.lessons.map(investigation) as Lesson[],
  report: project(c.report) as Lesson,
  cold: (c.cold ?? []).map(investigation) as Lesson[],
}));
/** The last project: the learner answers the question they wrote in Case 3. */
export const finale: Lesson = project(finaleContent);
export type OpenCase = (typeof openCases)[number];
export const findCase = (n: number | string) => openCases.find((c) => String(c.number) === String(n));
export const lessons: Lesson[] = [...prep, qualifyingCase, ...openCases.flatMap((c) => [...c.investigations, c.report, ...c.cold]), finale];
export const findLesson = (code: string) => lessons.find((l) => l.code.toUpperCase() === code.toUpperCase());

export type Timing = { seconds: number; lines: { text: string; start: number; end: number }[] };
export const intros = introContent.map((i) => {
  const timing = (timings as Record<string, Timing>)[i.lesson];
  if (!timing) throw new Error(`Record the voices for intro ${i.lesson}`);
  return { ...Intro.parse(i), timing };
});
export type TimedIntro = (typeof intros)[number];
export const findIntro = (code: string) => intros.find((i) => i.lesson === code);

const parts: Record<string, { board: Board; practice: Generator[] }> = {
  A: { board: Board.parse(boardA), practice: practiceA },
  B: { board: Board.parse(boardB), practice: practiceB },
  C: { board: Board.parse(boardC), practice: practiceC },
  D: { board: Board.parse(boardD), practice: practiceD },
  E: { board: Board.parse(boardE), practice: practiceE },
  F: { board: Board.parse(boardF), practice: practiceF },
  G: { board: Board.parse(boardG), practice: practiceG },
};

/** An open track with everything needed to teach it, or undefined. */
export function openTrack(letter: string) {
  const track = tracks.find((t) => t.letter === letter.toUpperCase() && t.status === "open");
  const extra = track && parts[track.letter];
  return track && extra && { ...track, ...extra, investigations: lessons.filter((l) => l.track === track.letter) };
}
export type OpenTrack = NonNullable<ReturnType<typeof openTrack>>;

export const clueOf = (lesson: Lesson) => lesson.beats.find((b) => b.kind === "clue")!;
export const allClues = lessons.map((l) => ({ lesson: l, clue: clueOf(l) }));

const stepKey = (lesson: Lesson, step: string) => `${lesson.code}/${step}`;

/** May the learner move on from this step? Opening the walkthrough always counts, so nobody is stuck. */
export function isReady(lesson: Lesson, beat: Beat, p: Progress): boolean {
  const key = stepKey(lesson, beat.id);
  const sawWalkthrough = (p.hints[key] ?? 0) >= 4;
  switch (beat.kind) {
    case "predict":
      return Boolean(p.picks[key]?.length);
    case "lab":
    case "code":
      return Boolean(p.goals[key]) || sawWalkthrough;
    case "explain":
      return Boolean(p.answers[key]?.compared);
    case "transfer":
      return sawWalkthrough || Boolean(p.picks[key]?.some((id) => beat.options.find((o) => o.id === id)?.correct));
    default:
      return true;
  }
}

export const isDone = (lesson: Lesson, p: Progress) => lesson.beats.every((b) => p.finished[stepKey(lesson, b.id)]);

const isPrep = (lesson: Lesson) => lesson.track in parts;
/** Every page of a lesson, in order. The last one opens once the clue is earned: practice in the Prep Course, or what to do next. */
export const stepsOf = (lesson: Lesson) => [...(findIntro(lesson.code) ? ["intro"] : []), ...lesson.beats.map((b) => b.id), lastStep(lesson)];
const lastStep = (lesson: Lesson) => (isPrep(lesson) ? "practice" : "done");

/** The furthest page a learner can open: the first one they have not finished. */
export function furthestStep(lesson: Lesson, p: Progress): string {
  return lesson.beats.find((b) => !p.finished[stepKey(lesson, b.id)])?.id ?? lastStep(lesson);
}

/** Where a plain lesson link leads. New lessons start with the intro, if they have one. */
export function resumeStep(lesson: Lesson, p: Progress): string {
  if (isDone(lesson, p)) return stepsOf(lesson)[0]!;
  return lesson.beats.some((b) => p.finished[stepKey(lesson, b.id)]) ? furthestStep(lesson, p) : stepsOf(lesson)[0]!;
}

export const passed = (track: string, p: Progress) => p.attempts.some((a) => a.track === track && a.passed);
export const lessonHref = (lesson: Lesson) => `#/lesson/${lesson.code.toLowerCase()}`;

/** A clue board and what surrounds it, for a track or a case. */
export function boardOf(id: string) {
  const track = openTrack(id);
  if (track) return { id: track.letter, label: `Track ${track.letter}`, board: track.board, investigations: track.investigations, next: { href: `#/track/${id.toLowerCase()}/checkpoint`, label: `Go to Checkpoint ${track.letter}` } };
  const found = findCase(id);
  return found && { id, label: `Case ${id}`, board: found.board, investigations: found.investigations, next: { href: lessonHref(found.report), label: "Write your report page" } };
}

type Step = { href: string; label: string };
/** What is left of a track or the Prep Course, first thing first. */
const nextInTrack = (letter: string, p: Progress): Step | undefined => {
  const track = openTrack(letter);
  if (!track || passed(letter, p)) return undefined;
  const lesson = track.investigations.find((l) => !isDone(l, p));
  if (lesson) return { href: lessonHref(lesson), label: `${lesson.code}. ${lesson.title}` };
  const at = `#/track/${letter.toLowerCase()}`;
  return p.boards.includes(letter) ? { href: `${at}/checkpoint`, label: `Checkpoint ${letter}` } : { href: `${at}/board`, label: "Solve the clue board" };
};
const nextInCase = (c: OpenCase, p: Progress): Step | undefined => {
  if (isDone(c.report, p)) return undefined;
  const lesson = c.investigations.find((l) => !isDone(l, p));
  if (lesson) return { href: lessonHref(lesson), label: `${lesson.code}. ${lesson.title}` };
  return p.boards.includes(String(c.number)) ? { href: lessonHref(c.report), label: `Report page for Case ${c.number}` } : { href: `#/case/${c.number}/board`, label: "Solve the clue board" };
};

/** What still stands before the main course: Checkpoints to pass, then the Qualifying Case. */
export function beforeTheDoor(p: Progress): Step[] {
  const left = tracks.filter((t) => openTrack(t.letter) && !passed(t.letter, p)).map((t) => ({ href: `#/track/${t.letter.toLowerCase()}/checkpoint`, label: `Checkpoint ${t.letter}: ${t.title}` }));
  return isDone(qualifyingCase, p) ? left : [...left, { href: lessonHref(qualifyingCase), label: "The Qualifying Case" }];
}
export const isLocked = (lesson: Lesson, p: Progress) => LOCKED_DOOR && !isPrep(lesson) && lesson !== qualifyingCase && beforeTheDoor(p).length > 0;

/** The one next thing to do, for the button on the home page. */
export function nextUp(p: Progress): (Step & { started: boolean }) | undefined {
  const steps = [
    ...tracks.map((t) => () => nextInTrack(t.letter, p)),
    () => (isDone(qualifyingCase, p) ? undefined : { href: lessonHref(qualifyingCase), label: "The Qualifying Case" }),
    ...openCases.map((c) => () => nextInCase(c, p)),
    () => (isDone(finale, p) ? undefined : { href: lessonHref(finale), label: "The finale" }),
  ];
  for (const step of steps) {
    const next = step();
    if (next) return { ...next, started: Object.keys(p.finished).length > 0 };
  }
  return undefined;
}

/** What to do after a page of the main course: the next thing in its own case, then whatever comes next overall. */
export function nextAfter(lesson: Lesson, p: Progress): Step | undefined {
  const own = findCase(lesson.track);
  return (own && nextInCase(own, p)) ?? nextUp(p);
}

const ranks = ["Observer", "Modeller", "Decoder", "Lead Investigator"];
/** The ranks a learner has earned: one for the Prep Course, and one for each act. */
export function ranksOf(p: Progress): string[] {
  const acts = ranks.filter((_, i) => {
    const own = cases.filter((c) => c.act === i + 1);
    return own.every((c) => { const found = findCase(c.number); return found && isDone(found.report, p); });
  });
  return isDone(qualifyingCase, p) ? ["Investigator", ...acts] : acts;
}
