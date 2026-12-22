import type { CodeTest, Package } from "../engine/schema";

export type PythonError = { kind: string; line: number | null; detail: string; ask: string };
export type Checked = {
  status: "passed" | "failed" | "error" | "blank";
  tests: { name: string; passed: boolean; ask?: string; error?: PythonError }[];
  error?: PythonError;
  printed: string;
  figures: string[]; // PNG pictures, in base64
};
export type Outcome = Checked | { status: "timeout" } | { status: "unavailable"; detail: string };

export type Job = { id: number; source: string; tests: CodeTest[]; packages: Package[] };
export type Message =
  | { id: number; type: "started" }
  | { id: number; type: "result"; result: Checked }
  | { id: number; type: "unavailable"; detail: string };

const LIMIT = 10_000; // milliseconds a learner's code may run, not counting the download

let worker: Worker | undefined;
let count = 0;

function stop() {
  worker?.terminate();
  worker = undefined;
}

/** Runs code and its tests in a separate worker, so an endless loop can never freeze the page. */
export function runPython(source: string, tests: CodeTest[], packages: Package[]): Promise<Outcome> {
  const id = ++count;
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (outcome: Outcome) => {
      clearTimeout(timer);
      worker?.removeEventListener("message", listen);
      worker?.removeEventListener("error", fail);
      resolve(outcome);
    };
    const fail = () => {
      finish({ status: "unavailable", detail: "The Python worker could not start." });
      stop();
    };
    function listen(e: MessageEvent<Message>) {
      const message = e.data;
      if (message.id !== id) return;
      if (message.type === "started") {
        // The only way to interrupt running Python is to end its worker and start another.
        timer = setTimeout(() => {
          finish({ status: "timeout" });
          stop();
        }, LIMIT);
      } else if (message.type === "result") finish(message.result);
      else finish({ status: "unavailable", detail: message.detail });
    }
    worker ??= new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" });
    worker.addEventListener("message", listen);
    worker.addEventListener("error", fail);
    worker.postMessage({ id, source, tests, packages } satisfies Job);
  });
}
