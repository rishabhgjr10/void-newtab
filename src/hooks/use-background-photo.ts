import { useEffect, useRef, useState } from "react";

import { listPhotos } from "@/lib/void/photos";
import { pickPhotoIndex } from "@/lib/void/rotation";
import type { BackgroundSettings } from "@/lib/void/types";

const TAB_KEY = "void:tab";

type TabState = { n: number; last: number | null };

function readTab(): TabState {
  try {
    const raw = localStorage.getItem(TAB_KEY);
    const t = raw ? (JSON.parse(raw) as TabState) : { n: 0, last: null };
    return { n: Number(t.n) || 0, last: typeof t.last === "number" ? t.last : null };
  } catch {
    return { n: 0, last: null };
  }
}

/** Picks this tab's background photo. `version` changes whenever photos are added or removed. */
export function useBackgroundPhoto(bg: BackgroundSettings, ready: boolean, version: number) {
  const [url, setUrl] = useState<string | null>(null);
  const tab = useRef<TabState | null>(null);

  useEffect(() => {
    if (!ready || !bg.enabled) {
      setUrl(null);
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;

    void listPhotos()
      .then((photos) => {
        if (cancelled) return;
        if (!tab.current) {
          // Advance the new-tab counter once per page load.
          const prev = readTab();
          tab.current = { n: prev.n + 1, last: prev.last };
        }
        const idx = pickPhotoIndex({
          mode: bg.rotate,
          count: photos.length,
          now: new Date(),
          tabCounter: tab.current.n,
          lastIndex: tab.current.last,
          pinnedIndex: photos.findIndex((p) => p.id === bg.pinnedId),
        });
        const photo = photos[idx];
        if (!photo) {
          setUrl(null);
          return;
        }
        try {
          localStorage.setItem(TAB_KEY, JSON.stringify({ n: tab.current.n, last: idx }));
        } catch {
          /* ignore */
        }
        objectUrl = URL.createObjectURL(photo.blob);
        setUrl(objectUrl);
      })
      .catch(() => setUrl(null));

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ready, bg.enabled, bg.rotate, bg.pinnedId, version]);

  return url;
}
