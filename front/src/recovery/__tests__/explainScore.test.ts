import { explainScore } from "@/recovery/explainScore";
import type { ScoreInputs, ScoreOutput } from "@/recovery/types";

const score = (overrides: Partial<ScoreOutput>): ScoreOutput => ({
  value: 60,
  band: "yellow",
  confidence: "high",
  factors: {},
  ruleset_version: "1.0.0",
  ...overrides,
});

const inputs: ScoreInputs = {
  date: "2026-10-20",
  baseline: { target_sleep_hours: 8 },
  sleep: { hours: 5.5, quality: 3 },
  checkin: { energy: 3, mood: 3, soreness: 2 },
};

describe("explainScore", () => {
  it("names the short night with the user's own numbers", () => {
    const reason = explainScore(score({ factors: { sleep: -0.12, checkin: 0.03 } }), inputs);
    expect(reason).toEqual({
      key: "reason_sleep_short",
      params: { hours: 5.5, diff: 2.5, target: 8 },
    });
  });

  it("explains a yellow/red day with what is pulling it down", () => {
    const withWorkouts = { ...inputs, workouts: [{ date: "2026-10-19", duration_min: 60, rpe: 8 }] };
    const reason = explainScore(
      score({ band: "yellow", factors: { sleep: 0.15, load: -0.09 } }),
      withWorkouts,
    );
    expect(reason).toEqual({ key: "reason_load_high" });
  });

  it("explains a green day with what is lifting it", () => {
    const reason = explainScore(
      score({ band: "green", factors: { sleep: 0.04, checkin: -0.09 } }),
      inputs,
    );
    expect(reason).toEqual({ key: "reason_sleep_good", params: { hours: 5.5 } });
  });

  it("never credits an empty training week as a light load", () => {
    const reason = explainScore(
      score({ band: "yellow", factors: { load: 0.136, checkin: -0.045 } }),
      { ...inputs, workouts: [], checkin: { energy: 2, mood: 3, soreness: 5 } },
    );
    expect(reason).toEqual({ key: "reason_checkin_soreness", params: { value: 5 } });
  });

  it("calls out high soreness from the check-in", () => {
    const reason = explainScore(score({ factors: { checkin: -0.08 } }), {
      ...inputs,
      checkin: { energy: 4, mood: 4, soreness: 5 },
    });
    expect(reason).toEqual({ key: "reason_checkin_soreness", params: { value: 5 } });
  });

  it("falls back to generic copy when raw inputs are unavailable", () => {
    expect(explainScore(score({ factors: { sleep: -0.1 } }), null)).toEqual({
      key: "reason_sleep_low_generic",
    });
  });

  it("returns null when no factor moved the index meaningfully", () => {
    expect(explainScore(score({ factors: { sleep: 0.01, load: -0.01 } }), inputs)).toBeNull();
  });

  it("names the missing log at low confidence", () => {
    expect(explainScore(score({ confidence: "low", factors: {} }), null)).toEqual({
      key: "reason_missing_sleep",
    });
    expect(explainScore(score({ confidence: "low", factors: { sleep: 0.05 } }), null)).toEqual({
      key: "reason_missing_checkin",
    });
  });
});
