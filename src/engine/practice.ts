import type { Hints } from "./schema";
import { int, seeded, shuffle, type Rng } from "./random";

export type Figure = {
  summary: string; // what the picture shows, for anyone who can't see it
  points: [number, number][];
  x: { label: string; min: number; max: number; ticks: number[] };
  y: { label: string; min: number; max: number; ticks: number[] };
  line?: { y: number; label: string }; // a dashed line across, such as a threshold
};

type ChoiceAnswer = { kind: "choice"; options: { text: string; correct: boolean; ask: string }[] };
type NumberAnswer = {
  kind: "number";
  value: number;
  tolerance: number; // how far off a reading may be
  unit: string;
  slips: { value: number; ask: string }[]; // likely wrong answers, each with its own question
  ask: string; // for any other wrong answer
};

export type Exercise = {
  prompt: string;
  figure?: Figure;
  answer: ChoiceAnswer | NumberAnswer;
  hints: Hints;
};

export type Generator = { id: string; skill: string; make: (rng: Rng) => Exercise };
export type Task = Exercise & { key: string; skill: string };

/** The reply to a wrong number: a question about that slip, or a general one. */
export function replyToNumber(answer: NumberAnswer, given: number): { correct: boolean; ask?: string } {
  if (Math.abs(given - answer.value) <= answer.tolerance) return { correct: true };
  const slip = answer.slips.find((s) => Math.abs(s.value - given) < 1e-9);
  return { correct: false, ask: slip?.ask ?? answer.ask };
}

/** Keeps slips that differ from the answer and from each other, so every reply fits the mistake. */
export const distinct = (value: number, slips: NumberAnswer["slips"]) =>
  slips.filter((s, i) => s.value !== value && slips.findIndex((x) => x.value === s.value) === i);

/** Two tasks are the same if the question, the picture and the right answer all match. */
export function identity({ prompt, figure, answer }: Exercise) {
  const right = answer.kind === "number" ? answer.value : answer.options.find((o) => o.correct)?.text;
  return [prompt, figure?.summary, right].join("|");
}

/** Makes one task per generator, in order, trying again when a task has already been used. */
function build(generators: Generator[], rng: Rng): Task[] {
  const used = new Set<string>();
  return generators.map((g, i) => {
    let exercise = g.make(rng);
    for (let tries = 0; tries < 40 && used.has(identity(exercise)); tries++) exercise = g.make(rng);
    used.add(identity(exercise));
    return { ...exercise, key: `${i}-${g.id}`, skill: g.skill };
  });
}

/** Eight tasks, from familiar to new. Later lessons bring back two from earlier ones. */
export function practiceSet(all: Generator[], skill: string, seed: number): Task[] {
  const rng = seeded(seed);
  const own = all.filter((g) => g.skill === skill);
  const earlier = all.slice(0, all.findIndex((g) => g.skill === skill));
  const back = shuffle(rng, earlier).slice(0, 2);
  const count = 8 - back.length;
  const chosen = Array.from({ length: count }, (_, i) => own[Math.floor((i * own.length) / count)]!);
  return build([...chosen.slice(0, 4), ...back, ...chosen.slice(4)], rng);
}

/** Two tasks of different kinds for every skill in the track. */
export function checkpointSet(all: Generator[], seed: number): Task[] {
  const rng = seeded(seed);
  const skills = [...new Set(all.map((g) => g.skill))];
  return build(skills.flatMap((s) => shuffle(rng, all.filter((g) => g.skill === s)).slice(0, 2)), rng);
}

export type Marked = { skill: string; right: boolean };

/** A pass needs 80% overall, and at least one task right for every skill. */
export function markCheckpoint(results: Marked[]) {
  const skills: Record<string, { right: number; total: number }> = {};
  for (const r of results) {
    const s = (skills[r.skill] ??= { right: 0, total: 0 });
    s.total += 1;
    if (r.right) s.right += 1;
  }
  const right = results.filter((r) => r.right).length;
  const passed =
    results.length > 0 && right / results.length >= 0.8 && Object.values(skills).every((s) => s.right > 0);
  return { right, total: results.length, passed, skills };
}

/** Builds a choice from one right answer and some tempting ones, in a random order. */
export function choice(rng: Rng, right: { text: string; ask: string }, wrong: { text: string; ask: string }[]): ChoiceAnswer {
  return {
    kind: "choice",
    options: shuffle(rng, [{ ...right, correct: true }, ...wrong.map((w) => ({ ...w, correct: false }))]),
  };
}

/** A whole-number multiple of `step`, from low to high. */
export const stepped = (rng: Rng, low: number, high: number, step: number) =>
  int(rng, low / step, high / step) * step;
