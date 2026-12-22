import { expect, test } from "vitest";
import { empty, type Progress } from "../progress/store";
import { lessons } from "./lessons";
import { isDue, secondLook, trouble } from "./second-look";

const finish = (codes: string[], p: Progress = empty): Progress => ({ ...p, finished: Object.fromEntries(lessons.filter((l) => codes.includes(l.code)).flatMap((l) => l.beats.map((b) => [`${l.code}/${b.id}`, true]))) });

test("asks up to three quick questions, only from finished lessons", () => {
  expect(secondLook(empty, 1)).toEqual([]);
  expect(secondLook(finish(["A1"]), 1).map((t) => t.skill)).toEqual(["A1"]);
  for (let seed = 0; seed < 50; seed++) {
    const tasks = secondLook(finish(["A1", "A2", "B1", "C1", "D3"]), seed);
    expect(new Set(tasks.map((t) => t.skill)).size).toBe(3);
    expect(tasks.every((t) => t.answer.kind !== "code")).toBe(true);
  }
});

test("lessons that gave trouble come first", () => {
  const p = finish(["A1", "A2", "A3", "A4", "B1"]);
  const a3 = lessons.find((l) => l.code === "A3")!;
  const t = a3.beats.find((b) => b.kind === "transfer")!;
  const missed = { ...p, picks: { [`A3/${t.id}`]: ["options" in t ? t.options.find((o) => !o.correct)!.id : ""] } };
  expect(trouble(a3, missed)).toBe(2);
  for (let seed = 0; seed < 20; seed++) expect(secondLook(missed, seed)[0]!.skill).toBe("A3");
});

test("is offered once a day, and not on the first day", () => {
  const p = finish(["A1"]);
  expect(isDue(p, "2027-01-02")).toBe(false);
  expect(isDue({ ...p, looked: "2027-01-01" }, "2027-01-02")).toBe(true);
  expect(isDue({ ...p, looked: "2027-01-02" }, "2027-01-02")).toBe(false);
});
