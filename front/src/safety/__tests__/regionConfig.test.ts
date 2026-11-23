import coFixture from "../../../../rulesets/safety/fixtures/co_verified.json";
import usFixture from "../../../../rulesets/safety/fixtures/us_unverified_fallback.json";
import { resolveRegion } from "@/units/region";

describe("regionConfig offline", () => {
  it("resolves Colombia verified keys", () => {
    const region = resolveRegion("CO");
    expect(region.emergency_key).toBe(coFixture.expected.emergency_key);
    expect(region.crisis_key).toBe(coFixture.expected.crisis_key);
    expect(region.copy_verified).toBe(true);
  });

  it("falls back for unverified US", () => {
    const region = resolveRegion("US");
    expect(region.emergency_key).toBe(usFixture.expected.emergency_key);
    expect(region.copy_verified).toBe(false);
  });
});