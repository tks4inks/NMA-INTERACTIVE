import { expect, test } from "vitest";
import { parseRoute } from "./route";

test("the empty address and #/ both open the map", () => {
  expect(parseRoute("")).toEqual({ page: "map" });
  expect(parseRoute("#/")).toEqual({ page: "map" });
});

test("lessons, with or without a step", () => {
  expect(parseRoute("#/lesson/a1")).toEqual({ page: "lesson", lesson: "A1", step: undefined });
  expect(parseRoute("#/lesson/a1/p1")).toEqual({ page: "lesson", lesson: "A1", step: "p1" });
  expect(parseRoute("#/track/a/checkpoint")).toEqual({ page: "checkpoint", track: "A" });
});

test("pages that do not exist, or are not open", () => {
  for (const hash of ["#/case/c99", "#/lesson/c1", "#/track/c/board", "#/track/a", "#/about/x", "#/lesson/a1/p1/x"])
    expect(parseRoute(hash), hash).toEqual({ page: "not-found" });
});
