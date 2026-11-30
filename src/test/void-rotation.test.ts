import { describe, expect, it } from "vitest";

import { effectiveDim, MIN_DIM, pickPhotoIndex } from "@/lib/void/rotation";

const base = { count: 5, tabCounter: 0, lastIndex: null, pinnedIndex: -1 } as const;

describe("background photo rotation", () => {
  it("hour mode keeps one photo within an hour and changes on the hour", () => {
    const a = pickPhotoIndex({ ...base, mode: "hour", now: new Date(2026, 10, 30, 14, 0, 0) });
    const b = pickPhotoIndex({ ...base, mode: "hour", now: new Date(2026, 10, 30, 14, 59, 59) });
    const c = pickPhotoIndex({ ...base, mode: "hour", now: new Date(2026, 10, 30, 15, 0, 0) });
    expect(a).toBe(b);
    expect(c).not.toBe(b);
  });

  it("day mode keeps one photo all day and changes at midnight", () => {
    const a = pickPhotoIndex({ ...base, mode: "day", now: new Date(2026, 10, 30, 0, 0, 1) });
    const b = pickPhotoIndex({ ...base, mode: "day", now: new Date(2026, 10, 30, 23, 59, 59) });
    const c = pickPhotoIndex({ ...base, mode: "day", now: new Date(2026, 11, 1, 0, 0, 1) });
    expect(a).toBe(b);
    expect(c).not.toBe(b);
  });

  it("tab mode never shows the same photo twice in a row", () => {
    let last: number | null = null;
    for (let n = 0; n < 20; n++) {
      const idx = pickPhotoIndex({ ...base, count: 2, mode: "tab", now: new Date(), tabCounter: n % 3, lastIndex: last });
      expect(idx).not.toBe(last);
      last = idx;
    }
  });

  it("keep-one mode returns the pinned photo", () => {
    expect(pickPhotoIndex({ ...base, mode: "fixed", now: new Date(), pinnedIndex: 3 })).toBe(3);
  });

  it("returns no photo when there are none", () => {
    expect(pickPhotoIndex({ ...base, count: 0, mode: "tab", now: new Date() })).toBe(-1);
  });
});

describe("photo darkness", () => {
  it("never goes below the readable minimum, even in zen mode", () => {
    expect(effectiveDim(35, true)).toBe(MIN_DIM);
    expect(effectiveDim(70, false)).toBe(70);
    expect(effectiveDim(70, true)).toBe(55);
  });
});
