import * as content from "../../content/course-map";
import { nmaTutorials } from "../../content/nma-tutorials";
import { Case, Track } from "./map-schema";

export const tracks = content.tracks.map((t) => Track.parse(t));
export const cases = content.cases.map((c) => Case.parse(c));

export const acts = [
  { number: 1, title: "Look closely", rank: "Observer" },
  { number: 2, title: "Build a brain cell", rank: "Modeller" },
  { number: 3, title: "Read the code", rank: "Decoder" },
  { number: 4, title: "Decide", rank: "Lead Investigator" },
].map((act) => ({ ...act, cases: cases.filter((c) => c.act === act.number) }));

/** The earliest NMA tutorial something is built from, or undefined for our own additions. */
const firstSource = (ids: string[]) => [...ids].sort()[0];
const trackSource = (t: Track) => firstSource(t.lessons.flatMap((l) => l.nmaSource));
const byNma = (a = "", b = "") => a.localeCompare(b);

/** The same course, arranged the way NMA teaches it. */
export const nmaOrder = {
  precourse: tracks
    .filter((t) => trackSource(t))
    .sort((a, b) => byNma(trackSource(a), trackSource(b))),
  added: tracks.filter((t) => !trackSource(t)),
  weeks: [1, 2, 3].map((week) => ({
    week,
    cases: cases
      .filter((c) => c.nmaDay.startsWith(`W${week}`))
      .sort((a, b) => byNma(firstSource(a.nmaSource), firstSource(b.nmaSource))),
  })),
};

export function tutorial(id: string) {
  const found = nmaTutorials[id];
  if (!found) throw new Error(`Unknown NMA tutorial: ${id}`);
  return { title: found.title, url: `https://github.com/NeuromatchAcademy/${found.path}` };
}
