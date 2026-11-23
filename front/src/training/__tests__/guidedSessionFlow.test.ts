import { deriveSessionOutcome } from "@/training/outcomeRule";
import { sessionReducer } from "@/training/sessionReducer";
import { initialSessionState } from "@/training/sessionTypes";
import { isStaleSessionDraft } from "@/training/sessionDraftStale";
import { logicalIsoDate } from "@/today/dayBoundary";

describe("guided session flow (slice 137)", () => {
  const active = sessionReducer(initialSessionState(), {
    type: "START",
    planSessionClientId: "ps",
    workoutLogClientId: "wl",
    logicalDate: "2026-03-01",
    exerciseIds: ["a", "b"],
    workingSetsPlanned: 10,
  });

  it("marks partial when finishing below 60% of planned working sets", () => {
    const partial = { ...active, workingSetsDone: 4, workingSetsPlanned: 10 };
    expect(deriveSessionOutcome("done", partial.workingSetsDone, partial.workingSetsPlanned)).toBe("partial");
  });

  it("keeps skipped exercise at end after skip for now", () => {
    const skipped = sessionReducer(active, { type: "SKIP_FOR_NOW" });
    expect(skipped.exerciseOrder).toEqual(["b", "a"]);
    expect(skipped.exerciseOrder).toHaveLength(2);
  });

  it("substitutes exercise id in order", () => {
    const next = sessionReducer(active, {
      type: "SUBSTITUTE",
      fromExerciseId: "a",
      toExerciseId: "a_alt",
    });
    expect(next.exerciseOrder[0]).toBe("a_alt");
    expect(next.substitutionCount).toBe(1);
  });

  it("restores an in-progress snapshot", () => {
    const mid = sessionReducer(active, { type: "LOG_SET", setType: "working", restSeconds: 60 });
    const restored = sessionReducer(initialSessionState(), { type: "RESTORE", snapshot: mid });
    expect(restored.workingSetsDone).toBe(1);
    expect(restored.status).toBe("active");
  });

  it("flags a draft from a prior logical day as stale", () => {
    const now = new Date("2026-03-02T10:00:00Z");
    expect(isStaleSessionDraft("2026-03-02", now)).toBe(false);
    expect(isStaleSessionDraft("2026-03-01", now)).toBe(true);
    expect(logicalIsoDate(now)).toBe("2026-03-02");
  });
});