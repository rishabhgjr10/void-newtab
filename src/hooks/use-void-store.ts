import { useCallback, useEffect, useRef, useState } from "react";

import { emptyStore } from "@/lib/void/defaults";
import { loadStore, saveStore } from "@/lib/void/storage";
import type { VoidStore } from "@/lib/void/types";

/** Single device-local store. Reads after hydration, saves debounced by 180ms. */
export function useVoidStore() {
  const [store, setStore] = useState<VoidStore>(emptyStore);
  const [ready, setReady] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setStore(loadStore());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveStore(store), 180);
    return () => window.clearTimeout(timer.current);
  }, [store, ready]);

  useEffect(() => {
    document.documentElement.dataset["accent"] = store.settings.accent;
  }, [store.settings.accent]);

  const update = useCallback((fn: (s: VoidStore) => VoidStore) => setStore(fn), []);
  return { store, update, ready };
}
