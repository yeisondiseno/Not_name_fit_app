// Utils
import {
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
});
