import { expect, test } from "vitest";
import { parseRoute } from "./route";

test("the empty address and #/ both open the map", () => {
  expect(parseRoute("")).toBe("map");
  expect(parseRoute("#/")).toBe("map");
});

test("known and unknown pages", () => {
  expect(parseRoute("#/about")).toBe("about");
  expect(parseRoute("#/case/c99")).toBe("not-found");
});
