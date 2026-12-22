import { describe, expect, test } from "vitest";
import * as content from "../../content/course-map";
import { nmaTutorials } from "../../content/nma-tutorials";
import { cases, nmaOrder, tracks } from "../../src/engine/course";

const lessons = tracks.flatMap((t) => t.lessons);
const all = Object.keys(nmaTutorials).sort();
const unique = (ids: string[]) => [...new Set(ids)].sort();

describe("the course map", () => {
  test("has 60 prep lessons in 7 tracks, and 15 cases in order", () => {
    expect(tracks.map((t) => t.letter).join("")).toBe("ABCDEFG");
    expect(lessons).toHaveLength(60);
    expect(cases.map((c) => c.number)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  test("uses all 22 pre-course tutorials in the Prep Course", () => {
    const precourse = all.filter((id) => id.startsWith("W0"));
    expect(precourse).toHaveLength(22);
    expect(unique(lessons.flatMap((l) => l.nmaSource))).toEqual(precourse);
  });

  test("uses all 52 main course tutorials in the cases", () => {
    const main = all.filter((id) => !id.startsWith("W0"));
    expect(main).toHaveLength(52);
    expect(unique(cases.flatMap((c) => [...c.nmaSource, ...c.coldCases]))).toEqual(main);
  });

  test("draws each case only from its own NMA day", () => {
    for (const c of cases)
      for (const id of [...c.nmaSource, ...c.coldCases]) expect(id.startsWith(c.nmaDay), `${c.id} ${id}`).toBe(true);
  });

  test("shows the same tracks and cases in NMA order", () => {
    expect([...nmaOrder.precourse, ...nmaOrder.added].map((t) => t.letter).join("")).toBe("ACFEDBG");
    expect(nmaOrder.weeks.flatMap((w) => w.cases.map((c) => c.number))).toEqual([
      1, 2, 8, 9, 10, 11, 3, 7, 4, 5, 6, 12, 13, 14, 15,
    ]);
  });
});

test("the map avoids words that make learners feel slow", () => {
  const strings = JSON.stringify(content).match(/"[^"]+"/g) ?? [];
  expect(strings.filter((s) => /\b(simply|just|obviously|clearly|trivial)\b/i.test(s))).toEqual([]);
});
