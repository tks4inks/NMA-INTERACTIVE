import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { lessons as trackA } from "../../content/prep/a/lessons";
import { lessons as trackB } from "../../content/prep/b/lessons";
import { lessons as trackC } from "../../content/prep/c/lessons";
import { lessons as trackD } from "../../content/prep/d/lessons";
import { lessons as trackE } from "../../content/prep/e/lessons";
import { lessons as trackF } from "../../content/prep/f/lessons";
import { lessons as trackG } from "../../content/prep/g/lessons";
import { caseContents } from "../../content/cases";
import { finale } from "../../content/finale";
import { qualifying } from "../../content/prep/qualifying";
import { codeOf } from "../../src/engine/codes";

export const lessons = [...trackA, ...trackB, ...trackC, ...trackD, ...trackE, ...trackF, ...trackG, ...caseContents.flatMap((c) => [...c.lessons, ...(c.cold ?? [])])];
/** Projects have steps of any kind, and no intro or practice of their own. */
export const projects = [qualifying, ...caseContents.map((c) => c.report), finale];
export const code = (id: string) => codeOf(id).toLowerCase();
export const main = (page: Page) => page.locator("main");
export const goOn = (page: Page) => page.getByRole("button", { name: /^(Continue|Pin it to your board)$/ }).click();

/** Saved progress in which every open lesson is finished. */
export function finishedTrack() {
  const all = [...lessons, ...projects];
  const beats = all.flatMap((l) => l.beats.map((b) => [`${codeOf(l.id)}/${b.id}`, true]));
  const clues = all.flatMap((l) => l.beats.flatMap((b) => (b.kind === "clue" ? [b.clueId] : [])));
  return { version: 1, finished: Object.fromEntries(beats), picks: {}, answers: {}, hints: {}, goals: {}, clues, stars: [], practised: [], boards: [], attempts: [] };
}
export const startWith = (page: Page, progress: object) =>
  page.addInitScript((p) => {
    if (!localStorage.getItem("nma-progress")) localStorage.setItem("nma-progress", p);
  }, JSON.stringify(progress));

/** Slides a range input to a value, as a learner dragging it would. */
export const slide = (page: Page, name: string, value: number) => page.getByRole("slider", { name, exact: true }).fill(String(value));

export async function noFaults(page: Page, where: string) {
  // A clue card fades in. Judge it once it has landed.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${where}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
}

const pyodide = process.env.NMA_PYODIDE;
/** Set NMA_PYODIDE to a folder with the full Pyodide release to test Python without the internet. */
export async function servePython(page: Page) {
  if (!pyodide) return;
  await page.route("https://cdn.jsdelivr.net/pyodide/**", (r) => {
    const name = new URL(r.request().url()).pathname.split("/").pop()!;
    const type = name.endsWith(".wasm") ? "application/wasm" : name.endsWith(".mjs") ? "text/javascript" : name.endsWith(".json") ? "application/json" : "application/octet-stream";
    return r.fulfill({ body: readFileSync(`${pyodide}/${name}`), contentType: type, headers: { "access-control-allow-origin": "*" } });
  });
}
