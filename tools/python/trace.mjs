// Records every step of the programs in src/labs/tracer/programs.ts, using the same Python learners get.
// Run from the repository root, with Node 22.18 or newer: node tools/python/trace.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadPyodide } from "pyodide";

const out = "src/labs/tracer/traces.json";
if (!existsSync(out)) writeFileSync(out, "{}");
const { programs } = await import("../../src/labs/tracer/programs.ts");
const py = await loadPyodide();
py.runPython(readFileSync("tools/python/trace.py", "utf8"));
const trace = py.globals.get("trace");
const runs = Object.entries(programs).map(([id, p]) => [id, JSON.parse(trace(p.code))]);
writeFileSync(out, `{\n${runs.map(([id, f]) => `${JSON.stringify(id)}: [\n${f.map((x) => JSON.stringify(x)).join(",\n")}\n]`).join(",\n")}\n}\n`);
console.log(runs.map(([id, f]) => `${id}: ${f.length} steps`).join("\n"));
