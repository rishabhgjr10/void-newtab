import { emptyStore } from "./defaults";
import type { VoidStore } from "./types";

const KEY = "void:v2";

function normalize(raw: unknown): VoidStore {
  const base = emptyStore();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<VoidStore>;
  return {
    version: 2,
    settings: {
      ...base.settings,
      ...(r.settings ?? {}),
      background: { ...base.settings.background, ...(r.settings?.background ?? {}) },
    },
    links: Array.isArray(r.links) ? r.links : base.links,
    tasks: Array.isArray(r.tasks) ? r.tasks : base.tasks,
    captures: Array.isArray(r.captures) ? r.captures : base.captures,
  };
}

/** Browser only: call from an effect. */
export function loadStore(): VoidStore {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : emptyStore();
  } catch {
    return emptyStore();
  }
}

export function saveStore(store: VoidStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* storage full or blocked */
  }
}

export function uid() {
  return crypto.randomUUID();
}
