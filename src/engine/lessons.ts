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
import { intros as introContent } from "../../content/intros";
import timings from "../../content/intro-timings.json";
import type { Progress } from "../progress/store";
import { tracks } from "./course";
import type { Generator } from "./practice";
import { Board, Intro, Investigation, type Beat } from "./schema";

/** A lesson's id on the map, such as "A1", comes from its content id, such as "prep-a1". */
const mapId = (id: string) => id.replace("prep-", "").toUpperCase();

const lessonList = [...lessonsA, ...lessonsB, ...lessonsC, ...lessonsD, ...lessonsE].map((l) => {
  const lesson = Investigation.parse(l);
  return { ...lesson, code: mapId(lesson.id), track: mapId(lesson.id).charAt(0) };
});
export type Lesson = (typeof lessonList)[number];
export const lessons: Lesson[] = lessonList;
export const findLesson = (code: string) => lessons.find((l) => l.code === code.toUpperCase());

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

/** Every page of a lesson, in order. The practice opens once the clue is earned. */
export const stepsOf = (lesson: Lesson) => ["intro", ...lesson.beats.map((b) => b.id), "practice"];

/** The furthest page a learner can open: the first one they have not finished. */
export function furthestStep(lesson: Lesson, p: Progress): string {
  return lesson.beats.find((b) => !p.finished[stepKey(lesson, b.id)])?.id ?? "practice";
}

/** Where a plain lesson link leads. New lessons start with the intro. */
export function resumeStep(lesson: Lesson, p: Progress): string {
  if (isDone(lesson, p)) return "intro";
  return lesson.beats.some((b) => p.finished[stepKey(lesson, b.id)]) ? furthestStep(lesson, p) : "intro";
}

export const passed = (track: string, p: Progress) => p.attempts.some((a) => a.track === track && a.passed);

/** The one next thing to do, for the button on the home page. */
export function nextUp(p: Progress): { href: string; label: string; started: boolean } | undefined {
  const started = Object.keys(p.finished).length > 0;
  for (const { letter } of tracks) {
    const track = openTrack(letter);
    if (!track || passed(letter, p)) continue;
    const lesson = track.investigations.find((l) => !isDone(l, p));
    if (lesson)
      return { href: `#/lesson/${lesson.code.toLowerCase()}`, label: `${lesson.code}. ${lesson.title}`, started };
    const at = `#/track/${letter.toLowerCase()}`;
    if (!p.boards.includes(letter)) return { href: `${at}/board`, label: "Solve the clue board", started };
    return { href: `${at}/checkpoint`, label: `Checkpoint ${letter}`, started };
  }
  return undefined;
}
