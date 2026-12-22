import { z } from "zod";

const question = z.string().refine((s) => s.trim().endsWith("?"), "must be a question");
const plain = z.string().min(1).max(700); // about 120 words

/** Help ladder. Always four rungs, always free to use. */
export const Hints = z.object({
  nudge: question, // a question that redirects attention
  pointer: plain, // where to look
  similar: plain, // a worked example with different numbers
  walkthrough: plain, // the full reasoning, then the answer
});

const Option = z.object({
  id: z.string(),
  text: z.string(),
  correct: z.boolean().default(false),
  misconception: z.string().optional(), // id in content/misconceptions.ts
  followUp: question, // asked whatever the learner picks
});

const Choice = z.object({ prompt: question, options: z.array(Option).min(2).max(4), hints: Hints });
const base = { id: z.string() };

/** One symbol in an equation. `lab` names the slider that changes it in the lesson's lab. */
const Symbol = z.object({
  show: z.string(),
  low: z.string().optional(), // small text below the line, as in x₁
  high: z.string().optional(), // small text above it
  raised: z.boolean().optional(), // a power, written small and high
  means: plain,
  lab: z.string().optional(),
});

/** An equation is always taught five ways: picture, words, numbers, symbols and code. The picture is the lab. */
const Equation = z.object({
  spoken: plain,
  numbers: z.string(),
  parts: z.array(z.union([z.string(), Symbol])).refine((p) => p.some((x) => typeof x !== "string"), "needs a symbol"),
  code: z.string(),
});

const CodeTest = z.object({ name: z.string(), code: z.string(), ask: question });

/** A piece of Python for the learner to run, arrange, complete or write. */
const Code = z.object({
  level: z.enum(["run", "arrange", "fill", "write"]),
  starter: z.string(), // "arrange" starts from the solution's lines, shuffled, so it leaves this empty
  solution: z.string(),
  packages: z.array(z.enum(["numpy", "scipy", "matplotlib", "scikit-learn"])).default([]),
  tests: z.array(CodeTest).min(1),
  carry: z.boolean().default(false), // starts from what the learner wrote in the code task before this one
  notes: z.record(z.string(), z.string()).default({}), // what a line does, keyed by the line itself
});

export const Beat = z.discriminatedUnion("kind", [
  z.object({ ...base, kind: z.literal("scene"), text: plain, visual: z.string().optional() }),
  // Commit to a guess. Never marked right or wrong at this point.
  z.object({ ...base, kind: z.literal("predict"), ...Choice.shape }),
  z.object({
    ...base,
    kind: z.literal("lab"),
    lab: z.string(), // id in the lab registry
    task: plain,
    goal: z.object({ metric: z.string(), op: z.enum([">=", "<="]), value: z.number() }),
    hints: Hints,
  }),
  // Puts the learner's own prediction beside what the lab showed.
  z.object({ ...base, kind: z.literal("confront"), predictId: z.string(), finding: plain, ask: question }),
  // Free text. The learner compares it with key ideas; the app never grades it.
  z.object({
    ...base,
    kind: z.literal("explain"),
    ask: question,
    recall: z.string().optional(), // an earlier answer to show above the question, such as "3.R/e1"
    keyIdeas: z.array(z.string()).min(2).max(4),
    sample: plain,
  }),
  // The technical word arrives only here.
  z.object({ ...base, kind: z.literal("name"), term: z.string(), meaning: plain, equation: Equation.optional() }),
  // The one diagram that every machine learning idea is drawn on. Each lesson or case changes only a part of it.
  z.object({
    ...base,
    kind: z.literal("machine"),
    lead: plain,
    parts: z.object({ inputs: z.string(), weights: z.string(), total: z.string(), rule: z.string(), prediction: z.string(), error: z.string() }), // "" where a part is not used
    changed: z.array(z.enum(["inputs", "weights", "total", "rule", "prediction", "error"])).min(1),
    // Each technical word three ways: in everyday life, in this experiment, and what would go wrong without it.
    words: z.array(z.object({ word: z.string(), life: plain, here: plain, without: plain })).min(1).max(4),
  }),
  z.object({ ...base, kind: z.literal("transfer"), ...Choice.shape }),
  z.object({ ...base, kind: z.literal("code"), task: plain, ...Code.shape, hints: Hints }),
  z.object({ ...base, kind: z.literal("clue"), clueId: z.string(), text: plain }),
]);

const about = {
  id: z.string(),
  title: z.string(),
  question: question,
  minutes: z.number(),
  nmaSource: z.array(z.string().regex(/^W\dD\d_T\d{1,2}$/)).default([]), // may be empty in Prep tracks B and G, and in projects
  needsLessons: z.array(z.string()).default([]), // earlier lessons worth a second look, such as "D2"
  beats: z.array(Beat).min(3),
};
type About = z.infer<z.ZodObject<typeof about>>;

/** What holds for every lesson, investigation and project. */
function checkBeats(inv: About, fail: (message: string) => void) {
  if (inv.beats.at(-1)?.kind !== "clue") fail("must end by awarding a clue");
  const ids = inv.beats.map((b) => b.id);
  if (new Set(ids).size !== ids.length) fail("beat ids must be unique");
  if (ids.some((id) => ["intro", "practice", "done"].includes(id))) fail('"intro", "practice" and "done" are page names');
  for (const b of inv.beats) {
    if (b.kind === "confront" && !inv.beats.some((p) => p.kind === "predict" && p.id === b.predictId))
      fail(`${b.id} points at a prediction that does not exist`);
    if (b.kind === "predict" || b.kind === "transfer") {
      if (b.options.filter((o) => o.correct).length !== 1) fail(`${b.id} needs exactly one correct option`);
      for (const o of b.options)
        if (!o.correct && !o.misconception) fail(`${b.id}/${o.id} needs a misconception id`);
    }
  }
}

export const Investigation = z.object({ ...about, minutes: z.number().max(30) }).superRefine((inv, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: "custom", message: `${inv.id}: ${message}` });
  if (!inv.nmaSource.length && !/^prep-[bg]/.test(inv.id)) fail("needs an NMA source");
  const at = (k: string) => inv.beats.findIndex((b) => b.kind === k);
  for (const k of ["predict", "lab", "confront", "explain", "name", "transfer", "clue"])
    if (at(k) < 0) fail(`missing a "${k}" beat`);
  if (!(at("predict") < at("lab") && at("lab") < at("confront") && at("confront") < at("name")))
    fail("order must be predict, lab, confront, then name");
  checkBeats(inv, fail);
});

/** A guided project: the Qualifying Case, the report page of a case, or the finale. What the learner writes goes into the Case Report. */
export const Project = z.object({ ...about, figure: z.string().optional() }).superRefine((inv, ctx) => {
  const fail = (message: string) => ctx.addIssue({ code: "custom", message: `${inv.id}: ${message}` });
  if (!inv.beats.some((b) => b.kind === "explain")) fail("needs something for the learner to write");
  checkBeats(inv, fail);
});

const Scene = z.object({
  kind: z.enum(["puzzle", "principle", "do", "achieve"]),
  title: z.string().min(1).max(40),
  lines: z.array(z.object({ who: z.enum(["guide", "assistant"]), text: z.string().min(1).max(200) })).min(1).max(4),
});

/** The animated intro before a lesson: the puzzle, the first principles, what you do, what you will achieve. */
export const Intro = z.object({
  lesson: z.string(),
  scenes: z
    .array(Scene)
    .refine((s) => s.map((x) => x.kind).join() === "puzzle,principle,do,achieve", "needs the four scenes in order"),
});

export const Board = z
  .object({
    track: z.string(),
    title: z.string(),
    intro: plain,
    decoys: z.array(z.object({ id: z.string(), text: plain })).min(2),
    blanks: z.array(z.object({ id: z.string(), prompt: question, answer: z.string(), ask: question })).min(3).max(5),
    solved: plain,
  })
  .refine((b) => new Set(b.blanks.map((x) => x.answer)).size === b.blanks.length, "each blank needs its own clue");

export type CodeTest = z.infer<typeof CodeTest>;
export type Code = z.infer<typeof Code>;
export type CodeInput = z.input<typeof Code>;
export type Package = Code["packages"][number];
export type Hints = z.infer<typeof Hints>;
export type Option = z.infer<typeof Option>;
export type Beat = z.infer<typeof Beat>;
export type BeatOf<K extends Beat["kind"]> = Extract<Beat, { kind: K }>;
export type Equation = z.infer<typeof Equation>;
export type Investigation = z.infer<typeof Investigation>;
export type InvestigationInput = z.input<typeof Investigation>;
export type Project = z.infer<typeof Project>;
export type ProjectInput = z.input<typeof Project>;
export type Scene = z.infer<typeof Scene>;
export type Intro = z.infer<typeof Intro>;
export type IntroInput = z.input<typeof Intro>;
export type Board = z.infer<typeof Board>;
export type BoardInput = z.input<typeof Board>;
