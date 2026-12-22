import traces from "./traces.json" with { type: "json" };

/** One moment of a running program: the line about to run, what is stored, and what has been printed. */
export type Frame = { line: number; vars: [name: string, value: string][]; inside?: string; printed: string };
/**
 * A place where the program waits for a guess. `visit` counts how many times the line has come round.
 * With `name`, the learner says what it will hold after the line. Without, they say which line runs next.
 */
export type Stop = { line: number; visit: number; name?: string; ask: string };
export type Program = { code: string; stops: Stop[] };

/** After changing any code here, run tools/python/trace.mjs to record the steps again. */
export const programs = {
  names: {
    code: `voltage = -70
push = 15
voltage = voltage + push
push = 2
after = voltage
voltage = voltage - 5
print(after)`,
    stops: [
      { line: 3, visit: 1, name: "voltage", ask: "The right side is worked out first. What is -70 plus 15?" },
      { line: 4, visit: 1, name: "voltage", ask: "Does this line mention voltage at all?" },
      { line: 5, visit: 1, name: "after", ask: "What number is stored in voltage at this moment?" },
      { line: 6, visit: 1, name: "after", ask: "Line 5 copied a number. Does the copy hear about later changes?" },
    ],
  },
  loop: {
    code: `counts = [3, 0, 4]
total = 0
for count in counts:
    total = total + count
print(total)`,
    stops: [
      { line: 3, visit: 1, name: "count", ask: "The loop starts at the front of the list. What is there?" },
      { line: 4, visit: 1, name: "total", ask: "total is 0 now. What gets added to it?" },
      { line: 4, visit: 2, name: "total", ask: "What does adding nothing do?" },
      { line: 4, visit: 3, name: "total", ask: "What was total before this turn, and what is count?" },
      { line: 3, visit: 4, ask: "Is anything left in the list? If not, where does the program go?" },
    ],
  },
  tool: {
    code: `def settle(rest, push):
    end = rest + push
    return end

first = settle(-70, 10)
second = settle(-65, 12)
print(first, second)`,
    stops: [
      { line: 1, visit: 1, ask: "def only writes the recipe down. Has anyone asked to cook it yet?" },
      { line: 5, visit: 1, ask: "This line uses the function. Where does its work begin?" },
      { line: 2, visit: 1, name: "end", ask: "Inside the function, what number did rest receive, and what did push?" },
      { line: 2, visit: 2, name: "end", ask: "This is a new use, with new inputs. What are they this time?" },
    ],
  },
  "bug-mean": {
    code: `times = [10, 30, 60]
waits = [30 - 10, 60 - 30]
total = sum(waits)
mean = total / len(times)
print(mean)`,
    stops: [],
  },
  "bug-rate": {
    code: `spikes = 12
milliseconds = 500
seconds = milliseconds / 100
rate = spikes / seconds
print(rate)`,
    stops: [],
  },
  "bug-top": {
    code: `counts = [3, 9, 4]
biggest = 0
for count in counts:
    if count < biggest:
        biggest = count
print(biggest)`,
    stops: [],
  },
} satisfies Record<string, Program>;
export type ProgramId = keyof typeof programs;

export const framesOf = (id: ProgramId) => (traces as unknown as Record<string, Frame[]>)[id]!;
export const valueIn = (frame: Frame | undefined, name: string) => frame?.vars.find(([n]) => n === name)?.[1];

/** Every stop with the frame it waits at and its right answer, worked out from the recorded run. */
export function questionsIn(id: ProgramId) {
  const frames = framesOf(id);
  return (programs[id] as Program).stops.map((stop) => {
    const at = frames.map((f, i) => (f.line === stop.line ? i : -1)).filter((i) => i >= 0)[stop.visit - 1]!;
    const next = frames[at + 1]!;
    return { ...stop, at, answer: stop.name ? valueIn(next, stop.name)! : String(next.line) };
  });
}
