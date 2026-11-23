import { deriveSessionOutcome } from "@/training/outcomeRule";

describe("deriveSessionOutcome", () => {
  it("returns partial below 60% of planned working sets", () => {
    expect(deriveSessionOutcome("done", 2, 5)).toBe("partial");
  });

  it("keeps client outcome at or above 60%", () => {
    expect(deriveSessionOutcome("done", 3, 5)).toBe("done");
    expect(deriveSessionOutcome("adjusted", 4, 5)).toBe("adjusted");
  });
});