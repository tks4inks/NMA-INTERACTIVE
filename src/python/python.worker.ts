import { loadPyodide, version, type PyodideInterface } from "pyodide";
import harness from "./harness.py?raw";
import type { Job, Message } from "./client";

let ready: Promise<PyodideInterface> | undefined;
const send = (message: Message) => self.postMessage(message);

async function boot() {
  const py = await loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`, env: { MPLBACKEND: "Agg", HOME: "/home/pyodide" } });
  py.runPython(harness);
  return py;
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, source, tests, packages } = e.data;
  try {
    const py = await (ready ??= boot());
    if (packages.length) {
      await py.loadPackage(packages);
      // Importing Matplotlib for the first time is slow, and that must not count as slow code.
      for (const name of packages) await py.runPythonAsync(`import ${name === "scikit-learn" ? "sklearn" : name === "matplotlib" ? "matplotlib.pyplot" : name}`);
    }
    send({ id, type: "started" }); // the caller starts its time limit here
    const check = py.globals.get("check");
    send({ id, type: "result", result: JSON.parse(check(source, JSON.stringify(tests))) });
    check.destroy();
  } catch (err) {
    ready = undefined; // let the learner retry after a failed download
    send({ id, type: "unavailable", detail: String(err) });
  }
};
