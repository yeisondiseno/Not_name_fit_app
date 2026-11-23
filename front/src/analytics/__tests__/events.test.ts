// Utils
import {
  expectedTrainingSetupEventNames,
  flushAgeGateBuffer,
  markBlocked,
  resetAnalyticsForTests,
  setAnalyticsSinkForTests,
  trackEvent,
} from "../events";

const captured: { event: string; props: Record<string, unknown> }[] = [];

describe("analytics allow-list", () => {
  beforeEach(() => {
    (globalThis as unknown as { __DEV__: boolean }).__DEV__ = false;
    captured.length = 0;
    resetAnalyticsForTests();
    setAnalyticsSinkForTests((event, props) => {
      captured.push({ event, props });
    });
  });

  it("drops unknown events and properties", () => {
    trackEvent("not_a_real_event");
    trackEvent("onboarding_completed", { variant: "full", extra: true });
    expect(captured).toEqual([]);
  });

  it("buffers screens 0 and 1 until the age check passes", () => {
    trackEvent("onboarding_screen_completed", { screen_index: 0, variant: "full" });
    trackEvent("onboarding_screen_completed", { screen_index: 1, variant: "full" });
    expect(captured).toEqual([]);
    flushAgeGateBuffer();
    expect(captured.map((item) => item.props.screen_index)).toEqual([0, 1]);
  });

  it("drops the age-gate buffer when blocked", () => {
    trackEvent("onboarding_screen_completed", { screen_index: 0, variant: "full" });
    markBlocked();
    flushAgeGateBuffer();
    trackEvent("onboarding_completed", { variant: "full" });
    expect(captured).toEqual([]);
  });

  it("sends nothing before identify when there is no test sink", () => {
    setAnalyticsSinkForTests(null);
    trackEvent("onboarding_screen_viewed", { screen_index: 2, variant: "full" });
    expect(captured).toEqual([]);
  });

  it("keeps v1 events without properties", () => {
    trackEvent("checkin_completed", { nope: true });
    trackEvent("checkin_completed");
    expect(captured).toEqual([{ event: "checkin_completed", props: {} }]);
  });

  it("accepts v3 training setup events without extra properties", () => {
    trackEvent("setup_started", { block: "training" });
    trackEvent("health_check_completed", { answered_in: "training" });
    trackEvent("setup_step_completed", { block: "training", step: 1 });
    trackEvent("inventory_completed", { place: "home" });
    trackEvent("plan_days_offered", { days_asked: 3, days_offered: 2, low_stimulus: true });
    trackEvent("plan_revealed");
    trackEvent("setup_completed", { block: "training" });
    expect(captured.map((row) => row.event)).toEqual([
      "setup_started",
      "health_check_completed",
      "setup_step_completed",
      "inventory_completed",
      "plan_days_offered",
      "plan_revealed",
      "setup_completed",
    ]);
    expect(captured.every((row) => Object.keys(row.props).every((key) => key !== "status"))).toBe(
      true,
    );
  });

  it("lists the slice-2 training funnel events", () => {
    expect(expectedTrainingSetupEventNames()).toContain("plan_revealed");
    expect(expectedTrainingSetupEventNames()).not.toContain("plan_generated");
  });
});
