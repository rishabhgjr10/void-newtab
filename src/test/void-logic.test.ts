import { describe, expect, it } from "vitest";

import { evaluateMath, parseCapture } from "@/lib/void/logic";

describe("search bar calculator", () => {
  it("works out percentages like '15% of 250'", () => {
    expect(evaluateMath("15% of 250")).toBe(37.5);
  });
  it("evaluates arithmetic from the spec", () => {
    expect(evaluateMath("24 * 7")).toBe(168);
    expect(evaluateMath("1024 / 8")).toBe(128);
    expect(evaluateMath("(5 + 3) * 12")).toBe(96);
  });
  it("treats plain words and lone numbers as a search, not a sum", () => {
    expect(evaluateMath("github")).toBeNull();
    expect(evaluateMath("2026")).toBeNull();
    expect(evaluateMath("alert(1)")).toBeNull();
  });
});

describe("quick capture prefixes", () => {
  it("reads TODO: as a task", () => {
    expect(parseCapture("TODO: buy domain")).toEqual({ kind: "todo", text: "buy domain" });
  });
  it("reads IDEA:, LINK: and NOTE:", () => {
    expect(parseCapture("idea: dark mode").kind).toBe("idea");
    expect(parseCapture("LINK: void.dev").kind).toBe("link");
    expect(parseCapture("NOTE: hi").kind).toBe("note");
  });
  it("defaults to a note without a prefix", () => {
    expect(parseCapture("call mom")).toEqual({ kind: "note", text: "call mom" });
  });
});
