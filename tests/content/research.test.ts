import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { cases } from "../../src/engine/course";
import { caseProjects, projects, support } from "../../src/engine/research";

type Cell = { cell_type: string; source: string | string[]; execution_count?: number | null; outputs?: { output_type: string }[] };
const folder = "research/notebooks";
const cells = (name: string) => (JSON.parse(readFileSync(`${folder}/${name}.ipynb`, "utf8")) as { cells: Cell[] }).cells;
const text = (c: Cell) => [c.source].flat().join("");

test("there is a project for every case, three support units and a finale", () => {
  expect(caseProjects.map((p) => p.id)).toEqual(cases.map((c) => c.id));
  expect(support).toHaveLength(3);
  expect(readdirSync(folder).filter((f) => f.endsWith(".ipynb")).sort()).toEqual(projects.flatMap((p) => [`${p.file}.ipynb`, `${p.file}_solution.ipynb`]).sort());
});

describe.each(projects.map((p) => [p.file, p] as const))("%s", (file, project) => {
  const learner = cells(file);
  const solved = cells(`${file}_solution`);

  test("leaves gaps for the learner, and none in the solution", () => {
    expect(learner.filter((c) => text(c).includes("raise NotImplementedError")).length).toBeGreaterThanOrEqual(3);
    expect(solved.filter((c) => text(c).includes("raise NotImplementedError"))).toEqual([]);
  });

  test("its solution was run from start to end, without errors", () => {
    const code = solved.filter((c) => c.cell_type === "code");
    expect(code.map((c) => c.execution_count)).toEqual(code.map((_, i) => i + 1));
    expect(code.flatMap((c) => c.outputs ?? []).filter((o) => o.output_type === "error")).toEqual([]);
  });

  test("says on its first lines where its data come from, as the site does", () => {
    const opening = text(learner[0]!);
    expect(/real/i.test(opening.split("**")[1]!), opening).toBe(/real/i.test(project.data));
    expect(/simulated/i.test(opening.split("**Before")[0]!), opening).toBe(/simulated/i.test(project.data));
  });

  test("the data files it needs are in the repository, with a note", () => {
    const notes = readFileSync("research/data/README.md", "utf8");
    for (const [, name] of learner.map(text).join("\n").matchAll(/fetch\(f?"([^"{]+)"\)/g)) {
      expect(existsSync(`research/data/${name}`), name).toBe(true);
      expect(notes, name).toContain(name!.startsWith("session_") ? "session_*.npz" : name);
    }
  });
});
