import { day, type Progress } from "../progress/store";
import { isDone, lessons, openTrack, type Lesson } from "./lessons";
import { choice, fresh, type Generator, type Task } from "./practice";
import { seeded, shuffle } from "./random";

export const QUESTIONS = 3;

/** How much trouble a lesson gave: a missed prediction or transfer question, or hints. */
export function trouble(lesson: Lesson, p: Progress): number {
  return lesson.beats.reduce((sum, b) => {
    const key = `${lesson.code}/${b.id}`;
    const first = p.picks[key]?.[0];
    const missed = "options" in b && first !== undefined && !b.options.find((o) => o.id === first)?.correct;
    return sum + (missed ? 2 : 0) + ((p.hints[key] ?? 0) >= 4 ? 1 : 0);
  }, 0);
}

/** Quick questions about a lesson. In the main course, that is the one that tried the idea somewhere new. */
function quick(l: Lesson): Generator[] {
  const track = openTrack(l.track);
  if (track) return track.practice.filter((g) => g.skill === l.code && !g.write);
  return l.beats.flatMap((b) => (b.kind !== "transfer" ? [] : [{
    id: `${l.code}-${b.id}`, skill: l.code,
    make: (rng) => { const [right, ...wrong] = [...b.options].sort((x, y) => Number(y.correct) - Number(x.correct)).map((o) => ({ text: o.text, ask: o.followUp })); return { prompt: b.prompt, hints: b.hints, answer: choice(rng, right!, wrong) }; },
  } satisfies Generator]));
}

/** Up to three short questions from finished lessons, with the ones that gave trouble first. */
export function secondLook(p: Progress, seed: number): Task[] {
  const rng = seeded(seed);
  const chosen = shuffle(rng, lessons.filter((l) => isDone(l, p) && quick(l).length))
    .sort((a, b) => trouble(b, p) - trouble(a, p))
    .slice(0, QUESTIONS);
  return fresh(chosen.flatMap((l) => shuffle(rng, quick(l)).slice(0, 1)), rng);
}

/** Offered once a day, from the day after the learner first finished something. */
export const isDue = (p: Progress, now = day()) => p.looked !== "" && p.looked !== now && lessons.some((l) => isDone(l, p));
