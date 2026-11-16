import { pickSubstitute } from "@/training/substitute";

describe("pickSubstitute", () => {
  it("returns first unused substitute", () => {
    expect(pickSubstitute(["alt_a", "alt_b"], ["squat"], "squat")).toBe("alt_a");
  });

  it("skips substitutes already in the session", () => {
    expect(pickSubstitute(["alt_a", "alt_b"], ["squat", "alt_a"], "squat")).toBe("alt_b");
  });

  it("returns null when list empty", () => {
    expect(pickSubstitute([], [], "squat")).toBeNull();
  });
});