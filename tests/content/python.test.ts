
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadPyodide, type PyodideInterface } from "pyodide";
import { beforeAll, describe, expect, test } from "vitest";
import { tracks } from "../../src/engine/course";
import { lessons, openTrack } from "../../src/engine/lessons";
import type { CodeAnswer } from "../../src/engine/practice";
import { seeded } from "../../src/engine/random";
import type { Code } from "../../src/engine/schema";
import { mixed } from "../../src/python/arrange";
import type { Checked } from "../../src/python/client";


// Runs every piece of the course's Python in the same Python, and through the same checks, as the learner's browser.
// Set NMA_PYODIDE to a folder with the full Pyodide release to run without downloading the packages.
const folder = process.env.NMA_PYODIDE ?? resolve("node_modules/pyodide");
let py: PyodideInterface;

beforeAll(async () => {
  expect(existsSync(folder)).toBe(true);
  py = await loadPyodide({ indexURL: folder, env: { MPLBACKEND: "Agg", HOME: "/home/pyodide" } });
  py.runPython(readFileSync("src/python/harness.py", "utf8"));
}, 60_000);

async function check(source: string, { packages, tests }: Pick<Code, "packages" | "tests">): Promise<Checked> {
  if (packages.length) await py.loadPackage(packages, { messageCallback: () => {} });
  return JSON.parse(py.globals.get("check")(source, JSON.stringify(tests)));
}

async function sound(code: Code | CodeAnswer) {
  const done = await check(code.solution, code);
  expect(done, code.solution).toMatchObject({ status: "passed" });
  expect((await check(code.starter, code)).status, `the starter is unfinished:\n${code.starter}`).not.toBe("passed");
  if (code.level === "arrange") expect((await check(mixed(code.solution).join("\n"), code)).status, "mixed lines").not.toBe("passed");
  for (const line of Object.keys(code.notes)) expect(code.starter.split("\n").concat(code.solution.split("\n")).map((l) => l.trim()), "a note needs its line").toContain(line.trim());
}

const beats = lessons.flatMap((l) => l.beats.flatMap((b) => (b.kind === "code" ? [[`${l.code}/${b.id}`, b] as const] : [])));
const generators = tracks.flatMap((t) => openTrack(t.letter)?.practice ?? []);
const coded = generators.filter((g) => g.make(seeded(0)).answer.kind === "code");
const shown = generators.filter((g) => g.make(seeded(0)).code);

describe("Python in lessons", () => {
  test.each(beats)("%s can be solved, and starts unsolved", (_, beat) => sound(beat), 60_000);
});

describe("Python in practice", () => {
  test.each(coded.map((g) => [g.id, g] as const))("%s can be solved, and starts unsolved", async (_, g) => {
    for (let seed = 0; seed < 4; seed++) await sound(g.make(seeded(seed)).answer as CodeAnswer);
  }, 60_000);

  test.each(shown.map((g) => [g.id, g] as const))("%s shows code that does what its answer says", async (_, g) => {
    for (let seed = 0; seed < 8; seed++) {
      const { code, prompt, answer } = g.make(seeded(seed));
      const run = await check(code!, { packages: /np\.|numpy/.test(code!) ? ["numpy"] : [], tests: [] });
      if (answer.kind === "code") throw new Error("code beside a coding task is not used");
      const right = answer.kind === "number" ? String(answer.value) : answer.options.find((o) => o.correct)!.text;
      if (/^What (does|is|will).*print/.test(prompt) && run.status !== "error") expect(run.printed, `${prompt}\n${code}`).toContain(right === "Nothing" ? "" : right.replace(" and then ", "\n"));
    }
  }, 60_000);
});
