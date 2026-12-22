import { useSyncExternalStore } from "react";
import { findLesson, openTrack } from "../engine/lessons";

export type Route =
  | { page: "map" | "about" | "glossary" | "notebook" | "second-look" | "not-found" }
  | { page: "lesson"; lesson: string; step?: string }
  | { page: "board" | "checkpoint"; track: string };

export function parseRoute(hash: string): Route {
  const [page = "", id = "", step, ...rest] = hash.replace(/^#?\/?/, "").split("/");
  if (rest.length) return { page: "not-found" };
  if (!id) {
    if (page === "") return { page: "map" };
    if (page === "about" || page === "glossary" || page === "notebook" || page === "second-look") return { page };
  }
  const lesson = page === "lesson" && findLesson(id);
  if (lesson && openTrack(lesson.track)) return { page: "lesson", lesson: lesson.code, step };
  if (page === "track" && openTrack(id) && (step === "board" || step === "checkpoint"))
    return { page: step, track: id.toUpperCase() };
  return { page: "not-found" };
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
