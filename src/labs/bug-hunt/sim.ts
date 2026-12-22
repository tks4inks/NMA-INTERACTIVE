import { framesOf, programs, type Frame, type ProgramId } from "../tracer/programs";

export type Hunt = { id: ProgramId; text: string; bug: number; ask: string; yes: string };
export const hunts: Hunt[] = [
  { id: "bug-mean", bug: 4, text: "This should print the average of two waits, 20 and 30. It prints less than either of them.",
    ask: "Look at each value in turn. Which is the first line whose result is not what you expect?", yes: "Found it. There are two waits, but the line shares the total between three times." },
  { id: "bug-rate", bug: 3, text: "12 spikes in half a second should print 24 hertz. It prints a tenth of that.",
    ask: "Is 500 milliseconds really what the stored value says?", yes: "Found it. A second has 1000 milliseconds, not 100. The wrong rate on the next line only passed the mistake on." },
  { id: "bug-top", bug: 4, text: "This should print the biggest count, 9. It prints 0.",
    ask: "When count is 9 and biggest is 0, should the test pass?", yes: "Found it. The sign points the wrong way. It should be >." },
];

/** What is stored each time a line has finished. */
export function after(id: ProgramId, line: number): Frame[] {
  const frames = framesOf(id);
  return frames.flatMap((f, i) => (f.line === line ? [frames[i + 1]!] : []));
}
export const linesIn = (id: ProgramId) => programs[id].code.split("\n");
