import { existsSync, statSync } from "node:fs";
import { describe, expect, test } from "vitest";
import * as research from "../../content/research";
import { define, glossary } from "../../content/glossary";
import { intros as introContent } from "../../content/intros";
import { misconceptions } from "../../content/misconceptions";
import { cases, tracks } from "../../src/engine/course";
import { allClues, finale, findCase, intros, lessons, openCases, openTrack, prep, qualifyingCase } from "../../src/engine/lessons";
import { checkpointSet, identity, markCheckpoint, practiceSet, replyToNumber, type Exercise } from "../../src/engine/practice";
import { seeded } from "../../src/engine/random";
import { drawings } from "../../src/intro/drawings";
import { figures } from "../../src/report/figures";
import { labs } from "../../src/labs/registry";
import { moves } from "../../src/labs/voltage-meter/sim";
import { events } from "../../src/labs/powers-of-ten/sim";
import { requests } from "../../src/labs/letter-machine/sim";
import { askAbout } from "../../src/labs/mystery-machines/sim";
import { orders } from "../../src/labs/sum-boxes/sim";
import { missions } from "../../src/labs/choose-a-tool/sim";
import { plan } from "../../src/labs/plan-the-day/sim";
import { questions } from "../../src/labs/zoom-levels/sim";
import { visualIds } from "../../src/lesson/Beats";
import * as errorClinic from "../../src/labs/error-clinic/sim";
import * as pickFromList from "../../src/labs/pick-from-list/sim";
import * as whichBranch from "../../src/labs/which-branch/sim";
import * as barCount from "../../src/labs/bar-count/sim";
import * as stepTheVoltage from "../../src/labs/step-the-voltage/sim";
import * as cutASlice from "../../src/labs/cut-a-slice/sim";
import * as rowsAndColumns from "../../src/labs/rows-and-columns/sim";
import * as noisyRaster from "../../src/labs/noisy-raster/sim";
import * as restPeriod from "../../src/labs/rest-period/sim";
import * as bugHunt from "../../src/labs/bug-hunt/sim";
import * as blueprint from "../../src/labs/blueprint/sim";
import { programs } from "../../src/labs/tracer/programs";

const open = tracks.filter((t) => t.status === "open").map((t) => openTrack(t.letter)!);
const generators = open.flatMap((t) => t.practice);

/** Python is read by the learner's computer, so the language rules don't apply to it. */
const PYTHON = new Set(["code", "starter", "solution", "line", "fixed", "message"]);
/** Every string inside some content. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => (PYTHON.has(k) && typeof v === "string" ? [] : strings(v)));
  return [];
}
const plainWords = (s: string) => s.replace(/\[\[|\]\]/g, "");
const wordCount = (s: string) => s.split(/\s+/).filter((w) => /\w/.test(w)).length;
const sentences = (s: string) => plainWords(s).split(/(?<=[.?!]["”]?)\s+(?=["“]?[A-Z0-9])/).filter((x) => /\s/.test(x.trim()));

const samples = generators.flatMap((g) => Array.from({ length: 40 }, (_, i) => g.make(seeded(i))));
const newLabs = [errorClinic.faults, bugHunt.hunts, programs, ...[pickFromList, whichBranch, barCount, stepTheVoltage, cutASlice, rowsAndColumns, noisyRaster, restPeriod, blueprint].map((l) => l.requests)];
const madeLabs = Object.values(labs).flatMap((l) => (l.spec ? [l.spec.missions, l.spec.after, Object.values(l.spec.controls).map((c) => [c.label, ...(c.kind === "pick" ? c.options : [])])] : []));
const taught = [newLabs, madeLabs, lessons, introContent, open.map((t) => t.board), openCases.map((c) => c.board), Object.values(figures).map((f) => f.caption), glossary, misconceptions, missions, plan, questions, moves, events, requests, askAbout, orders, samples, research];
const allText = [...new Set(taught.flatMap(strings))];

describe("lessons", () => {
  test("every open track teaches every lesson on its map, from the same sources", () => {
    for (const t of open) {
      expect(t.investigations.map((l) => l.code)).toEqual(t.lessons.map((l) => l.id));
      for (const [i, l] of t.investigations.entries()) {
        expect(l.nmaSource).toEqual(t.lessons[i]!.nmaSource);
        expect(l.title).toBe(t.lessons[i]!.title);
      }
    }
  });

  test("every reference exists, and every lab goal can be reached", () => {
    for (const lesson of lessons)
      for (const b of lesson.beats) {
        if (b.kind === "lab") {
          const best = labs[b.lab]?.best[b.goal.metric];
          expect(best, `${lesson.code} ${b.lab}.${b.goal.metric}`).toBeDefined();
          expect(b.goal.op === ">=" ? best! >= b.goal.value : best! <= b.goal.value).toBe(true);
        }
        if (b.kind === "explain" && b.recall) expect(lessons.flatMap((l) => l.beats.flatMap((x) => (x.kind === "explain" ? [`${l.code}/${x.id}`] : [])))).toContain(b.recall);
        if (b.kind === "scene" && b.visual) expect(visualIds).toContain(b.visual);
        if (b.kind === "machine") for (const { word } of b.words) expect(define(word), word).toBeDefined();
        if (b.kind === "name") for (const word of b.term.split(" and ")) expect(define(word), word).toBeDefined();
        if (b.kind === "name")
          for (const s of b.equation?.parts ?? []) if (typeof s !== "string") expect(define(s.show), s.show).toBeDefined();
        if (b.kind === "name") {
          const lab = lesson.beats.find((x) => x.kind === "lab");
          const controls = lab && labs[lab.lab]?.spec?.controls;
          for (const s of b.equation?.parts ?? []) if (controls && typeof s !== "string" && s.lab) expect(Object.values(controls).map((c) => c.label), lesson.code).toContain(s.lab);
        }
        if (b.kind === "predict" || b.kind === "transfer")
          for (const o of b.options) if (o.misconception) expect(misconceptions, o.misconception).toHaveProperty(o.misconception);
      }
    for (const text of allText)
      for (const [, word] of text.matchAll(/\[\[([^[\],]+)\]\]/g)) expect(define(word!), word).toBeDefined();
  });

  test("clue ids are unique, and no misconception is unused", () => {
    const ids = allClues.map(({ clue }) => ("clueId" in clue ? clue.clueId : ""));
    expect(new Set(ids).size).toBe(ids.length);
    const used = new Set(lessons.flatMap((l) => l.beats).flatMap((b) => ("options" in b ? b.options.map((o) => o.misconception) : [])));
    expect(Object.keys(misconceptions).filter((m) => !used.has(m))).toEqual([]);
  });

  test("every open case follows its map, and draws on every tutorial it promises", () => {
    for (const c of cases) {
      const found = findCase(c.number);
      if (!found) continue;
      expect(found.investigations.map((l) => l.title)).toEqual(c.investigations);
      const used = (list: typeof lessons) => [...new Set(list.flatMap((l) => l.nmaSource))].sort();
      expect(used([...found.investigations, found.report]), c.id).toEqual([...c.nmaSource].sort());
      expect(used(found.cold), `${c.id}, cold cases`).toEqual([...c.coldCases].sort());
    }
    for (const l of lessons) for (const code of l.needsLessons) expect(prep.map((x) => x.code), l.code).toContain(code);
  });

  test("every report page has a picture and something to write", () => {
    for (const l of [qualifyingCase, ...openCases.map((c) => c.report), finale]) expect(figures, l.code).toHaveProperty(l.figure ?? "missing");
  });

  test("each clue board can be solved from its own track's clues", () => {
    for (const t of [...open, ...openCases]) {
      const own = t.investigations.flatMap((l) => l.beats.flatMap((b) => (b.kind === "clue" ? [b.clueId] : [])));
      for (const b of t.board.blanks) expect(own).toContain(b.answer);
      for (const d of t.board.decoys) expect(own).not.toContain(d.id);
    }
  });
});

describe("animated intros", () => {
  test("every open lesson has one, with a drawing for each scene", () => {
    expect(intros.map((i) => i.lesson)).toEqual(lessons.filter((l) => openTrack(l.track) || l === qualifyingCase || l === finale || openCases.some((c) => c.investigations[0] === l)).map((l) => l.code));
    for (const i of intros) for (const s of i.scenes) expect(drawings[i.lesson]?.[s.kind], `${i.lesson} ${s.kind}`).toBeTypeOf("function");
  });

  test("each lasts under a minute, and its recording says the words on screen", () => {
    for (const i of intros) {
      expect(i.timing.seconds, i.lesson).toBeLessThan(60);
      // If this fails, the words changed after recording. Run tools/intros/record.py again.
      expect(i.timing.lines.map((l) => l.text)).toEqual(i.scenes.flatMap((s) => s.lines.map((l) => l.text)));
      i.timing.lines.forEach((l, n) => expect(l.start).toBeGreaterThanOrEqual(i.timing.lines[n - 1]?.end ?? 0));
      const file = `public/intros/${i.lesson.toLowerCase()}.mp3`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size).toBeLessThan(400_000);
    }
  });
});

function checkExercise(e: Exercise, where: string) {
  expect(e.hints.nudge, where).toMatch(/\?$/);
  expect(strings(e).join(" "), where).not.toMatch(/undefined|NaN|Infinity/);
  if (e.answer.kind === "choice") {
    const { options } = e.answer;
    expect(options.filter((o) => o.correct), where).toHaveLength(1);
    expect(new Set(options.map((o) => o.text)).size, where).toBe(options.length);
    expect(options.length, where).toBeGreaterThan(1);
    for (const o of options) expect(o.ask, where).toMatch(/\?$/);
  } else if (e.answer.kind === "number") {
    const { answer } = e;
    expect(Number.isFinite(answer.value) && Math.abs(answer.value) < 1000, where).toBe(true);
    expect(Number.isInteger(answer.value), `${where}: ${answer.value}`).toBe(true);
    expect(replyToNumber(answer, answer.value).correct, where).toBe(true);
    for (const s of answer.slips) {
      expect(replyToNumber(answer, s.value), `${where}: slip ${s.value} for ${answer.value}`).toEqual({ correct: false, ask: s.ask });
      expect(s.ask, where).toMatch(/\?$/);
    }
    if (!e.figure?.summary.includes("hill")) expect(e.hints.walkthrough.replaceAll("−", "-"), where).toContain(String(answer.value));
  }
}

describe("practice", () => {
  test.each(generators.map((g) => [g.id, g] as const))("%s is sound for 500 seeds", (id, g) => {
    for (let seed = 0; seed < 500; seed++) checkExercise(g.make(seeded(seed)), `${id} seed ${seed}`);
  });

  test("every skill has at least two kinds of task", () => {
    for (const t of open)
      for (const l of t.lessons) expect(t.practice.filter((g) => g.skill === l.id).length, l.id).toBeGreaterThanOrEqual(2);
  });

  test("sets have eight tasks, no repeats, and bring back earlier skills", () => {
    for (const t of open)
      for (const [n, l] of t.lessons.entries())
        for (let seed = 0; seed < 60; seed++) {
          const set = practiceSet(t.practice, l.id, seed);
          expect(set).toHaveLength(8);
          expect(new Set(set.map(identity)).size, `${l.id} seed ${seed}`).toBe(8);
          expect(set.filter((e) => e.skill !== l.id)).toHaveLength(n ? 2 : 0);
        }
  });

  test("a Checkpoint has 10 to 15 tasks and covers every skill, twice in a short track", () => {
    for (const t of open)
      for (let seed = 0; seed < 60; seed++) {
        const set = checkpointSet(t.practice, seed);
        expect(set.length).toBeGreaterThanOrEqual(10);
        expect(set.length).toBeLessThanOrEqual(15);
        for (const l of t.lessons) expect(set.filter((e) => e.skill === l.id).length).toBeGreaterThanOrEqual(t.lessons.length > 7 ? 1 : 2);
        expect(set.filter((e) => e.answer.kind === "code").length).toBeLessThanOrEqual(8);
      }
  });

  test("a pass needs 80%, and at least one right for every skill", () => {
    const mark = (wrong: number[]) =>
      markCheckpoint(Array.from({ length: 14 }, (_, i) => ({ skill: `S${i >> 1}`, right: !wrong.includes(i) }))).passed;
    expect(mark([])).toBe(true);
    expect(mark([0, 5])).toBe(true); // 12 of 14
    expect(mark([0, 5, 9])).toBe(false); // 11 of 14
    expect(mark([0, 1])).toBe(false); // 12 of 14, but one skill has none
    expect(markCheckpoint([]).passed).toBe(false);
  });

  test("a second chance can prove a missed skill, but never lifts the 80%", () => {
    const sat = (wrong: number) => Array.from({ length: 14 }, (_, i) => ({ skill: `S${i}`, right: i >= wrong }));
    expect(markCheckpoint(sat(2))).toMatchObject({ passed: false, enough: true, missing: ["S0", "S1"] });
    const again = [{ skill: "S0", right: true, again: true }, { skill: "S1", right: true, again: true }];
    expect(markCheckpoint([...sat(2), ...again])).toMatchObject({ passed: true, right: 12, total: 14 });
    expect(markCheckpoint([...sat(3), ...again]).enough).toBe(false);
  });
});

describe("language", () => {
  test("avoids words that make learners feel slow", () => {
    expect(allText.filter((s) => /\b(simply|just|obviously|clearly|trivial|oops|incorrect)\b/i.test(s))).toEqual([]);
  });

  test("keeps sentences short", () => {
    const all = allText.flatMap(sentences);
    expect(all.filter((s) => wordCount(s) > 28)).toEqual([]);
    expect(all.reduce((sum, s) => sum + wordCount(s), 0) / all.length).toBeLessThan(18);
  });

  test("shows at most 120 words before the learner does something", () => {
    const long: string[] = [];
    for (const lesson of lessons)
      for (const b of lesson.beats) {
        const shown = b.kind === "explain" ? [b.ask] : b.kind === "predict" || b.kind === "transfer" ? [b.prompt, ...b.options.map((o) => o.text)] : b.kind === "machine" ? [b.lead, ...Object.values(b.parts)] : b.kind === "code" ? [b.task] : strings({ ...b, hints: undefined }); // notes on code and the words of a machine show one at a time, when tapped
        const words = wordCount(shown.join(" "));
        if (words > 120) long.push(`${lesson.code}/${b.id}: ${words}`);
      }
    expect(long).toEqual([]);
  });

  test("practice never shows a number with a tail like 62.99999999999999", () => {
    // The hidden checks of a coding task and the exact value of an answer are never on screen.
    const seen = (s: unknown) => JSON.stringify(s, (key, v: unknown) => (key === "tests" || key === "value" ? undefined : v));
    for (const s of samples) expect(seen(s)).not.toMatch(/\b(?!0\.0{8})\d+\.\d*(0{8}|9{8})\d/);
  });

  test("every technical word in the lessons is in the glossary", () => {
    const technical = /\b(neurotransmitters?|synapses?|spikes?|neurons?|voltages?|thresholds?|circuits?|molecules?|millivolts?|milliseconds?|contrast|hypothesis|excitation|inhibition|stimulus|resolution|tuning curves?|psychometric curve|firing rate|calcium imaging|fMRI|EEG|MEG|LFP|channels?|axons?|dendrites?|cortex|electrodes?|ions?|action potentials?|hertz|percentages?|decimals?|fractions?|formulas?|logarithms?|axis|average|scientific notation)\b/gi;
    const used = new Set(allText.filter((s) => s.includes(" ")).flatMap((s) => [...s.matchAll(technical)].map((m) => m[0])));
    expect([...used].filter((w) => !define(w) && !(w.toLowerCase() === "action potential"))).toEqual([]);
  });
});
