import { extendRest, restSecondsRemaining, restTargetInstant } from "@/training/restTimer";

describe("restTimer", () => {
  it("computes target instant and remaining seconds", () => {
    const start = 1_000;
    const target = restTargetInstant(start, 90);
    expect(target).toBe(91_000);
    expect(restSecondsRemaining(target, 90_500)).toBe(1);
    expect(restSecondsRemaining(target, 92_000)).toBe(0);
  });

  it("extends rest target", () => {
    const target = 10_000;
    expect(extendRest(target, 30)).toBe(40_000);
  });
});