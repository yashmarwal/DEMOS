import { useSyncExternalStore } from "react";
import { SEED_CONTENT, SEED_DESIGNS } from "./data";
import type { Design, TextileContent } from "./data";

/**
 * The fabric catalogue and homepage text for the Kesar Fabrics sample. The Admin Panel demo
 * edits this, and the sample website reads it, so changes made in the panel show on the site
 * (same browser). In a real build both talk to one database through an API.
 */
const KEY = "phaseline-demo-textile-v2";
const EVT = "phaseline-textile";

type State = { designs: Design[]; content: TextileContent };

let cache: State | null = null;

function load(): State {
  if (cache) return cache;
  let s: State = { designs: SEED_DESIGNS, content: SEED_CONTENT };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw);
      if (Array.isArray(v.designs) && v.content) s = { designs: v.designs, content: { ...SEED_CONTENT, ...v.content } };
    }
  } catch {
    /* fall back to seed */
  }
  cache = s;
  return s;
}

function save(next: State) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: keep in memory */
  }
  window.dispatchEvent(new Event(EVT));
}

function subscribe(fn: () => void) {
  const h = (e: Event) => {
    if (e instanceof StorageEvent) {
      if (e.key !== KEY) return;
      cache = null;
    }
    fn();
  };
  window.addEventListener(EVT, h);
  window.addEventListener("storage", h);
  return () => {
    window.removeEventListener(EVT, h);
    window.removeEventListener("storage", h);
  };
}

export function useTextile() {
  return useSyncExternalStore(subscribe, load, load);
}

export const textileStore = {
  get: load,
  setDesigns(designs: Design[]) {
    save({ ...load(), designs });
  },
  setContent(content: TextileContent) {
    save({ ...load(), content });
  },
  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    cache = null;
    window.dispatchEvent(new Event(EVT));
  },
};
