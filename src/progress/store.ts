import { useSyncExternalStore } from "react";
import { z } from "zod";

const KEY = "nma-progress";
const VERSION = 1;

const Attempt = z.object({
  track: z.string(),
  at: z.string(),
  right: z.number(),
  total: z.number(),
  passed: z.boolean(),
  skills: z.record(z.string(), z.object({ right: z.number(), total: z.number() })),
});

/** Keys look like "A1/p1": the lesson, then the step. */
const Progress = z.object({
  version: z.literal(VERSION),
  finished: z.record(z.string(), z.literal(true)), // steps the learner has moved on from
  picks: z.record(z.string(), z.array(z.string())), // every option chosen, in order
  answers: z.record(z.string(), z.object({ text: z.string(), ticked: z.array(z.number()), compared: z.boolean() })),
  hints: z.record(z.string(), z.number()), // how many of the four were opened
  goals: z.record(z.string(), z.literal(true)), // labs whose goal was reached
  code: z.record(z.string(), z.string()).default({}), // the learner's own code, for each task
  clues: z.array(z.string()),
  stars: z.array(z.string()),
  practised: z.array(z.string()),
  boards: z.array(z.string()),
  attempts: z.array(Attempt),
  certificate: z.object({ name: z.string(), on: z.string() }).default({ name: "", on: "" }), // the name to print, and the day it was first filled in
  looked: z.string().default(""), // the day of the last second look, or of the first finished step
});

export type Progress = z.infer<typeof Progress>;
export type Attempt = z.infer<typeof Attempt>;

export const empty: Progress = {
  version: VERSION,
  finished: {},
  picks: {},
  answers: {},
  hints: {},
  goals: {},
  code: {},
  clues: [],
  stars: [],
  practised: [],
  boards: [],
  attempts: [],
  certificate: { name: "", on: "" },
  looked: "",
};

/** Reads a saved copy. When the shape changes, raise VERSION and convert older copies here. */
export function parseProgress(text: string): Progress {
  return Progress.parse(JSON.parse(text));
}

/** "blocked": nothing can be saved. "unreadable": an old copy was kept aside. */
export type Problem = "blocked" | "unreadable" | undefined;
type State = { progress: Progress; problem: Problem };

function load(): State {
  let text: string | null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    return { progress: empty, problem: "blocked" };
  }
  if (!text) return { progress: empty, problem: undefined };
  try {
    return { progress: parseProgress(text), problem: undefined };
  } catch {
    try {
      localStorage.setItem(`${KEY}-unreadable`, text); // never thrown away
    } catch {
      return { progress: empty, problem: "blocked" };
    }
    return { progress: empty, problem: "unreadable" };
  }
}

let state: State | undefined;
const listeners = new Set<() => void>();
const current = () => (state ??= load());

export function update(change: (p: Progress) => Progress) {
  const progress = change(current().progress);
  let problem = current().problem;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
    if (problem === "blocked") problem = undefined;
  } catch {
    problem = "blocked";
  }
  state = { progress, problem };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  // Another tab saved something: read it, so this tab does not overwrite it later.
  const other = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = load();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", other);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", other);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, current);

export const day = () => new Date().toLocaleDateString("en-CA"); // such as 2027-01-31
const once = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

export const save = {
  finish: (key: string) => update((p) => ({ ...p, looked: p.looked || day(), finished: { ...p.finished, [key]: true } })),
  /** Keeps the day of the first time, and changes the name. */
  certificate: (name: string) => update((p) => ({ ...p, certificate: { name, on: p.certificate.on || day() } })),
  looked: () => update((p) => ({ ...p, looked: day() })),
  pick: (key: string, option: string) =>
    update((p) => ({ ...p, picks: { ...p.picks, [key]: [...(p.picks[key] ?? []), option] } })),
  answer: (key: string, answer: Progress["answers"][string]) =>
    update((p) => ({ ...p, answers: { ...p.answers, [key]: answer } })),
  hint: (key: string, count: number) =>
    update((p) => ({ ...p, hints: { ...p.hints, [key]: Math.max(count, p.hints[key] ?? 0) } })),
  goal: (key: string) => update((p) => (p.goals[key] ? p : { ...p, goals: { ...p.goals, [key]: true } })),
  code: (key: string, text: string) => update((p) => ({ ...p, code: { ...p.code, [key]: text } })),
  clue: (id: string) => update((p) => ({ ...p, clues: once(p.clues, id) })),
  star: (key: string) => update((p) => ({ ...p, stars: once(p.stars, key) })),
  practised: (lesson: string) => update((p) => ({ ...p, practised: once(p.practised, lesson) })),
  board: (track: string) => update((p) => ({ ...p, boards: once(p.boards, track) })),
  attempt: (attempt: Attempt) => update((p) => ({ ...p, attempts: [...p.attempts, attempt] })),
  replace: (progress: Progress) => update(() => progress),
};
