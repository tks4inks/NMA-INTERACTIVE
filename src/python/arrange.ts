import { seeded, shuffle } from "../engine/random";

export const linesOf = (code: string) => code.split("\n").filter((l) => l.trim());

/** The solution's lines in a mixed order that is never already right, and is always the same for one task. */
export function mixed(solution: string): string[] {
  const lines = linesOf(solution);
  if (new Set(lines).size < 2) return lines;
  for (let seed = lines.length; ; seed++) {
    const out = shuffle(seeded(seed), lines);
    if (out.join("\n") !== lines.join("\n")) return out;
  }
}

export const inOrder = (code: string, solution: string) => linesOf(code).join("\n") === linesOf(solution).join("\n");
