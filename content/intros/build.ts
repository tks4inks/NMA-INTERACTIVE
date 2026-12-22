import type { IntroInput } from "../../src/engine/schema";

type Line = IntroInput["scenes"][number]["lines"][number];
/** A line for the Guide. A line that starts with "Assistant: " is the tempting wrong idea. */
const line = (text: string): Line =>
  text.startsWith("Assistant: ") ? { who: "assistant", text: text.slice(11) } : { who: "guide", text };
type SceneText = [title: string, ...lines: string[]];

/** The four scenes of an intro, always in this order. */
export function intro(lesson: string, puzzle: SceneText, principle: SceneText, todo: SceneText, achieve: SceneText): IntroInput {
  const scene = (kind: IntroInput["scenes"][number]["kind"], [title, ...lines]: SceneText) => ({ kind, title, lines: lines.map(line) });
  return { lesson, scenes: [scene("puzzle", puzzle), scene("principle", principle), scene("do", todo), scene("achieve", achieve)] };
}
