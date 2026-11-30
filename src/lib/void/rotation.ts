import type { RotateMode } from "./types";

export const MIN_DIM = 35;

type Pick = {
  mode: RotateMode;
  count: number;
  now: Date;
  /** Increases by one on every new tab. */
  tabCounter: number;
  /** Photo shown on the previous tab, or null. */
  lastIndex: number | null;
  /** Index of the pinned photo, or -1. */
  pinnedIndex: number;
};

/** Which photo to show. Hour and day follow the local clock; returns -1 when there are no photos. */
export function pickPhotoIndex({ mode, count, now, tabCounter, lastIndex, pinnedIndex }: Pick): number {
  if (count <= 0) return -1;
  const local = now.getTime() - now.getTimezoneOffset() * 60_000;
  switch (mode) {
    case "fixed":
      return pinnedIndex >= 0 && pinnedIndex < count ? pinnedIndex : 0;
    case "hour":
      return Math.floor(local / 3_600_000) % count;
    case "day":
      return Math.floor(local / 86_400_000) % count;
    case "tab": {
      const idx = ((tabCounter % count) + count) % count;
      return count >= 2 && idx === lastIndex ? (idx + 1) % count : idx;
    }
  }
}

/** Darkness actually applied: never below the readable minimum, a little lighter in zen mode. */
export function effectiveDim(dim: number, zen: boolean): number {
  return Math.max(MIN_DIM, Math.min(90, dim - (zen ? 15 : 0)));
}
