import { expect, test } from "vitest";
import { tracks } from "../engine/course";
import { parseRoute } from "./route";

test("the empty address and #/ both open the map", () => {
  expect(parseRoute("")).toEqual({ page: "map" });
  expect(parseRoute("#/")).toEqual({ page: "map" });
});

test("lessons, with or without a step", () => {
  expect(parseRoute("#/lesson/a1")).toEqual({ page: "lesson", lesson: "A1", step: undefined });
  expect(parseRoute("#/lesson/a1/p1")).toEqual({ page: "lesson", lesson: "A1", step: "p1" });
  expect(parseRoute("#/track/a/checkpoint")).toEqual({ page: "checkpoint", group: "A" });
  expect(parseRoute("#/lesson/q")).toEqual({ page: "lesson", lesson: "Q", step: undefined });
});

test("the research level, and a project in it", () => {
  expect(parseRoute("#/research")).toEqual({ page: "research" });
  expect(parseRoute("#/research/c08")).toEqual({ page: "research", project: "c08" });
});

test("pages that do not exist, or are not open", () => {
  const closed = tracks.filter((t) => t.status !== "open").map((t) => t.letter.toLowerCase());
  for (const hash of [...closed.flatMap((c) => [`#/lesson/${c}1`, `#/track/${c}/board`]), "#/case/c99", "#/lesson/a99", "#/track/z/board", "#/track/a", "#/about/x", "#/research/c99", "#/research/c08/x", "#/lesson/a1/p1/x"])
    expect(parseRoute(hash), hash).toEqual({ page: "not-found" });
});
