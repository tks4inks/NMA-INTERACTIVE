import { useSyncExternalStore } from "react";
import { boardOf, findLesson, openTrack } from "../engine/lessons";
import { findProject } from "../engine/research";

export type Route =
  | { page: "map" | "about" | "glossary" | "notebook" | "second-look" | "report" | "not-found" }
  | { page: "research"; project?: string }
  | { page: "lesson"; lesson: string; step?: string }
  | { page: "board" | "checkpoint"; group: string };

export function parseRoute(hash: string): Route {
  const [page = "", id = "", step, ...rest] = hash.replace(/^#?\/?/, "").split("/");
  if (rest.length) return { page: "not-found" };
  if (!id) {
    if (page === "") return { page: "map" };
    if (page === "research") return { page };
    if (page === "about" || page === "glossary" || page === "notebook" || page === "second-look" || page === "report") return { page };
  }
  if (page === "research" && findProject(id) && !step) return { page, project: id };
  const lesson = page === "lesson" && findLesson(id);
  if (lesson) return { page: "lesson", lesson: lesson.code, step };
  if (page === "track" && openTrack(id) && (step === "board" || step === "checkpoint"))
    return { page: step, group: id.toUpperCase() };
  if (page === "case" && boardOf(id) && step === "board") return { page: "board", group: id };
  return { page: "not-found" };
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
