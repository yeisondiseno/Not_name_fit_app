import { computeDayKinds, summarizeDayKinds } from "@/plan/dayKinds";

describe("computeDayKinds", () => {
  it("matches app-flow example for 3 strength days (Mon Wed Fri)", () => {
    const map = computeDayKinds([1, 3, 5], 3);
    expect(map).toEqual({
      "1": "strength",
      "2": "complementary",
      "3": "strength",
      "4": "complementary",
      "5": "strength",
      "6": "walk",
      "7": "rest",
    });
    expect(summarizeDayKinds(map)).toEqual({
      strength: 3,
      complementary: 2,
      walk: 1,
      rest: 1,
    });
  });

  it("assigns exactly one rest day for 4 strength days", () => {
    const map = computeDayKinds([1, 2, 4, 5], 4);
    const tally = summarizeDayKinds(map);
    expect(tally.strength).toBe(4);
    expect(tally.rest).toBe(1);
    expect(tally.complementary).toBe(1);
    expect(tally.walk).toBe(1);
  });
});