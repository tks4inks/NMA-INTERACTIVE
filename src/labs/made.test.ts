import { describe, expect, test } from "vitest";
import { startOf } from "./make";
import { labs } from "./registry";

const made = Object.entries(labs).flatMap(([id, lab]) => ("spec" in lab && lab.spec ? [[id, lab.spec] as const] : []));

describe("labs made from a list of requests", () => {
  test.each(made)("%s: every request needs a change, and can be met with the sliders", (_, spec) => {
    let v = startOf(spec.controls);
    for (const m of spec.missions) {
      expect(m.ok(v), `already met: ${m.text}`).toBe(false);
      v = { ...v, ...(m.solve as typeof v) };
      expect(m.ok(v), `not solved: ${m.text}`).toBe(true);
      for (const [k, c] of Object.entries(spec.controls)) {
        if (c.kind === "pick") expect(c.options[v[k]!], k).toBeDefined();
        else {
          expect(v[k]).toBeGreaterThanOrEqual(c.min);
          expect(v[k]).toBeLessThanOrEqual(c.max);
          expect(Math.abs(Math.round((v[k]! - c.min) / c.step) - (v[k]! - c.min) / c.step), `${k} is on a step`).toBeLessThan(1e-6);
        }
      }
    }
  });
});
