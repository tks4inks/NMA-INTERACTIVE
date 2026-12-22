import { expect, test } from "vitest";
import { furthestStep, isReady, lessons, nextUp, resumeStep } from "../engine/lessons";
import { empty, parseProgress, type Progress } from "./store";

const a1 = lessons[0]!;
const finish = (code: string, p: Progress = empty): Progress => {
  const lesson = lessons.find((l) => l.code === code)!;
  return { ...p, finished: { ...p.finished, ...Object.fromEntries(lesson.beats.map((b) => [`${code}/${b.id}`, true as const])) } };
};
const beat = (kind: string) => a1.beats.find((b) => b.kind === kind)!;

test("a backup survives a round trip, and anything else is refused", () => {
  expect(parseProgress(JSON.stringify(finish("A1")))).toEqual(finish("A1"));
  for (const bad of ["{}", "[]", "hello", JSON.stringify({ ...empty, version: 99 })]) expect(() => parseProgress(bad)).toThrow();
});

test("a new learner starts at the cartoon, and a returning one where they stopped", () => {
  expect(resumeStep(a1, empty)).toBe("intro");
  const some: Progress = { ...empty, finished: { "A1/s1": true } };
  expect(resumeStep(a1, some)).toBe("p1");
  expect(furthestStep(a1, some)).toBe("p1");
  expect(furthestStep(a1, finish("A1"))).toBe("practice");
});

test("the walkthrough always lets a stuck learner move on", () => {
  for (const kind of ["lab", "transfer"]) {
    const key = `A1/${beat(kind).id}`;
    expect(isReady(a1, beat(kind), empty)).toBe(false);
    expect(isReady(a1, beat(kind), { ...empty, hints: { [key]: 3 } })).toBe(false);
    expect(isReady(a1, beat(kind), { ...empty, hints: { [key]: 4 } })).toBe(true);
  }
});

test("a wrong transfer answer does not open the next step, and a right one does", () => {
  const t = beat("transfer");
  const options = "options" in t ? t.options : [];
  const answer = (right: boolean) => ({ ...empty, picks: { [`A1/${t.id}`]: [options.find((o) => o.correct === right)!.id] } });
  expect(isReady(a1, t, answer(false))).toBe(false);
  expect(isReady(a1, t, answer(true))).toBe(true);
});

test("the next thing to do runs from lessons to board to Checkpoint", () => {
  expect(nextUp(empty)).toMatchObject({ href: "#/lesson/a1", started: false });
  expect(nextUp(finish("A1"))).toMatchObject({ href: "#/lesson/a2", started: true });
  const all = lessons.reduce((p, l) => finish(l.code, p), empty);
  expect(nextUp(all)?.href).toBe("#/track/a/board");
  expect(nextUp({ ...all, boards: ["A"] })?.href).toBe("#/track/a/checkpoint");
  const pass = { track: "A", at: "", right: 14, total: 14, passed: true, skills: {} };
  expect(nextUp({ ...empty, attempts: [pass] })?.href).toBe("#/lesson/b1");
  expect(nextUp({ ...empty, attempts: lessons.map((l) => ({ ...pass, track: l.track })) })).toBeUndefined();
});
