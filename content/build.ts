import type { Hints, InvestigationInput, ProjectInput } from "../src/engine/schema";

/**
 * Short ways to write lesson content. The schema in src/engine/schema.ts still checks everything they produce.
 */
export const hints = (nudge: string, pointer: string, similar: string, walkthrough: string): Hints => ({ nudge, pointer, similar, walkthrough });

type BeatInput = InvestigationInput["beats"][number];
type Input<K extends BeatInput["kind"]> = Omit<Extract<BeatInput, { kind: K }>, "id" | "kind">;
type OptionInput = Input<"predict">["options"][number];

/** An answer that fits. */
export const yes = (text: string, followUp: string): Omit<OptionInput, "id"> => ({ text, correct: true, followUp });
/** A tempting answer. `misconception` is an id in content/misconceptions. */
export const no = (text: string, misconception: string, followUp: string): Omit<OptionInput, "id"> => ({ text, misconception, followUp });

type Question = { prompt: string; options: Omit<OptionInput, "id">[]; hints: Hints };
const asked = (q: Question) => ({ ...q, options: q.options.map((o, i) => ({ ...o, id: "abcd".charAt(i) })) });

export type LessonInput = Omit<InvestigationInput, "beats"> & {
  scene: Input<"scene"> | string;
  predict: Question;
  lab: Omit<Input<"lab">, "goal"> & { goal: [metric: string, atLeast: number] };
  confront: Omit<Input<"confront">, "predictId">;
  explain: Input<"explain">;
  name: Input<"name">;
  machine?: Input<"machine">;
  transfer: Question;
  code?: Input<"code">[];
  clue: [id: string, text: string];
};

/** Puts the parts of a lesson in the order of the investigation loop. */
export function lesson({ scene, predict, lab, confront, explain, name, machine, transfer, code = [], clue, ...about }: LessonInput): InvestigationInput {
  return {
    ...about,
    beats: [
      { id: "s1", kind: "scene", ...(typeof scene === "string" ? { text: scene } : scene) },
      { id: "p1", kind: "predict", ...asked(predict) },
      { id: "l1", kind: "lab", ...lab, goal: { metric: lab.goal[0], op: ">=", value: lab.goal[1] } },
      { id: "k1", kind: "confront", predictId: "p1", ...confront },
      { id: "e1", kind: "explain", ...explain },
      { id: "n1", kind: "name", ...name },
      ...(machine ? [{ id: "m1", kind: "machine" as const, ...machine }] : []),
      { id: "t1", kind: "transfer", ...asked(transfer) },
      ...code.map((c, i): BeatInput => ({ id: `c${i + 1}`, kind: "code", ...c })),
      { id: "z1", kind: "clue", clueId: clue[0], text: clue[1] },
    ],
  };
}

type ProjectBeat = { [K in BeatInput["kind"]]: { kind: K } & Omit<Extract<BeatInput, { kind: K }>, "id" | "kind"> }[BeatInput["kind"]];
type ProjectText = Omit<ProjectInput, "beats"> & { beats: ProjectBeat[] };

/** A question with its answers numbered, for use in a project. */
export const ask = (q: Question): ProjectBeat => ({ kind: "transfer", ...asked(q) });

/** A guided project. It numbers the steps of each kind, such as c1 and c2 for code. */
export function project({ beats, ...about }: ProjectText): ProjectInput {
  const seen: Record<string, number> = {};
  return { ...about, beats: beats.map((b) => ({ id: `${b.kind === "clue" ? "z" : b.kind === "confront" ? "k" : b.kind.charAt(0)}${(seen[b.kind] = (seen[b.kind] ?? 0) + 1)}`, ...b }) as BeatInput) };
}
