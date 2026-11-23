import {
  EVENT_SCHEMA,
  resetAnalyticsForTests,
  setAnalyticsSinkForTests,
  trackEvent,
} from "../events";

const captured: { event: string; props: Record<string, unknown> }[] = [];

const FORBIDDEN_PROP_NAMES = /band|reason|pain|decision|load|weight|birth|area|red/i;

describe("analytics v3 guided session (slice 136)", () => {
  beforeEach(() => {
    (globalThis as unknown as { __DEV__: boolean }).__DEV__ = false;
    captured.length = 0;
    resetAnalyticsForTests();
    setAnalyticsSinkForTests((event, props) => {
      captured.push({ event, props });
    });
  });

  it("session_started and session_finished allow only session_type and outcome", () => {
    trackEvent("session_started", { session_type: "normal", band: "green" } as never);
    trackEvent("session_started", { session_type: "deload" });
    trackEvent("session_finished", {
      outcome: "partial",
      session_type: "normal",
      band: "yellow",
    } as never);
    trackEvent("session_finished", { outcome: "done", session_type: "deload" });
    expect(captured).toEqual([
      { event: "session_started", props: { session_type: "deload" } },
      {
        event: "session_finished",
        props: { outcome: "done", session_type: "deload" },
      },
    ]);
  });

  it("exercise_substituted has no properties", () => {
    trackEvent("exercise_substituted", { reason: "pain" } as never);
    trackEvent("exercise_substituted");
    expect(captured).toEqual([{ event: "exercise_substituted", props: {} }]);
  });

  it("session_sets_logged uses bucket enums only", () => {
    trackEvent("session_sets_logged", {
      sets_logged: "1-5",
      sets_planned: "6-10",
      reps: 8,
    } as never);
    trackEvent("session_sets_logged", {
      sets_logged: "21+",
      sets_planned: "0",
    });
    expect(captured).toEqual([
      {
        event: "session_sets_logged",
        props: { sets_logged: "21+", sets_planned: "0" },
      },
    ]);
  });

  it("v3 schema has no band on session_finished or session_started", () => {
    expect(EVENT_SCHEMA.session_started).not.toHaveProperty("band");
    expect(EVENT_SCHEMA.session_finished).not.toHaveProperty("band");
    expect(EVENT_SCHEMA.exercise_substituted).toEqual({});
  });

  it("no v3 event schema exposes forbidden property names", () => {
    const v3Events = [
      "session_started",
      "session_sets_logged",
      "exercise_substituted",
      "session_finished",
      "routine_item_shown",
      "walk_logged",
      "review_card_shown",
    ] as const;
    for (const name of v3Events) {
      const props = EVENT_SCHEMA[name];
      for (const key of Object.keys(props ?? {})) {
        expect(key).not.toMatch(FORBIDDEN_PROP_NAMES);
      }
    }
  });
});