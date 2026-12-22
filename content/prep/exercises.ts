import { choice, distinct, type Exercise, type Figure, type Generator } from "../../src/engine/practice";
import type { Rng } from "../../src/engine/random";
import { Beat, type CodeInput, type Hints } from "../../src/engine/schema";

/** Short ways to write practice exercises, shared by the tracks. */
export type Slip = [value: number, ask: string];
type Extra = { code?: string; figure?: Figure };

/** An answer that is one whole number. Slips that match the answer, or each other, are dropped. */
export const num = (prompt: string, value: number, unit: string, ask: string, slips: Slip[], hints: Hints, extra: Extra = {}): Exercise => ({
  prompt, ...extra, hints,
  answer: { kind: "number", value, tolerance: 0, unit, ask, slips: distinct(value, slips.map(([v, a]) => ({ value: v, ask: a }))) },
});

type Pair = [text: string, ask: string];
/** One right answer among tempting ones. Wrong answers with the same words as another are dropped. */
export const which = (rng: Rng, prompt: string, right: Pair, wrong: Pair[], hints: Hints, extra: Extra = {}): Exercise => {
  const option = ([text, ask]: Pair) => ({ text, ask });
  const others = wrong.filter(([t], i) => t !== right[0] && wrong.findIndex(([x]) => x === t) === i);
  return { prompt, ...extra, hints, answer: choice(rng, option(right), others.map(option)) };
};

type Coding = Pick<CodeInput, "solution" | "packages" | "tests"> & { starter?: string; level?: CodeInput["level"] };
/** Python for the learner to write. The tests decide, so any wording that works is right. */
export const write = (prompt: string, { starter = "", level = "write", ...rest }: Coding, hints: Hints): Exercise => {
  const code = Beat.parse({ id: "x", kind: "code", task: prompt, level, starter, hints, ...rest });
  if (code.kind !== "code") throw new Error("unreachable");
  return { prompt, hints, answer: { kind: "code", level: code.level, starter: code.starter, solution: code.solution, packages: code.packages, tests: code.tests, notes: {}, carry: false } };
};

/** Names a generator after its lesson. `code` marks the ones that ask for Python. */
export const make = (skill: string, name: string, f: Generator["make"], code = false): Generator => ({ id: `${skill.toLowerCase()}-${name}`, skill, make: f, ...(code && { write: true }) });
