// Utils
import {
  progressLabel,
  routeForStep,
  SCREENS_BY_VARIANT,
  screensFor,
} from "../screens";

describe("onboarding screens", () => {
  it("maps steps to routes for the full variant", () => {
    const screens = screensFor("full");
    expect(routeForStep(0, screens)).toBe("Consent");
    expect(routeForStep(1, screens)).toBe("AboutYou");
    expect(routeForStep(2, screens)).toBe("HealthCheck");
    expect(routeForStep(3, screens)).toBe("Body");
    expect(routeForStep(4, screens)).toBe("Goal");
    expect(routeForStep(5, screens)).toBe("Week");
    expect(routeForStep(6, screens)).toBe("SleepBaseline");
    expect(routeForStep(7, screens)).toBe("PlanReveal");
  });

  it("skips body and sleep in the short variant", () => {
    const screens = screensFor("short");
    expect(screens).toEqual(SCREENS_BY_VARIANT.short);
    expect(routeForStep(3, screens)).toBe("Goal");
    expect(routeForStep(6, screens)).toBe("PlanReveal");
  });

  it("formats progress as n of N among question screens", () => {
    expect(progressLabel(1, SCREENS_BY_VARIANT.full)).toBe("1 of 6");
    expect(progressLabel(3, SCREENS_BY_VARIANT.full)).toBe("3 of 6");
    expect(progressLabel(7, SCREENS_BY_VARIANT.full)).toBe("6 of 6");
    expect(progressLabel(1, SCREENS_BY_VARIANT.short)).toBe("1 of 4");
    expect(progressLabel(2, SCREENS_BY_VARIANT.short)).toBe("2 of 4");
    expect(progressLabel(7, SCREENS_BY_VARIANT.short)).toBe("4 of 4");
  });
});
