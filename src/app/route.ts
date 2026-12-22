import { useSyncExternalStore } from "react";

export type Route = "map" | "about" | "not-found";

const routes: Record<string, Route> = { "": "map", "/": "map", "/about": "about" };

export const parseRoute = (hash: string): Route => routes[hash.replace(/^#/, "")] ?? "not-found";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const useRoute = () => parseRoute(useSyncExternalStore(subscribe, () => window.location.hash));
