import { deriveFoodBranches, f4CodesForStorage } from "@/food/foodBranches";

describe("foodBranches", () => {
  it("treats prefer_not_to_say as ED signal", () => {
    const derived = deriveFoodBranches({
      f4_stored: { E1: "prefer_not_to_say" },
    });
    expect(derived.training_flags.ed_signals).toBe(true);
  });

  it("drops no answers from storage helper", () => {
    expect(f4CodesForStorage({ E1: "no", E2: "yes" })).toEqual({ E2: "yes" });
  });
});