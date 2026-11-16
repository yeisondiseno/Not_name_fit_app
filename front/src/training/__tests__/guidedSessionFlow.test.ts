import { deriveSessionOutcome } from "@/training/outcomeRule";
import { sessionReducer } from "@/training/sessionReducer";
import { initialSessionState } from "@/training/sessionTypes";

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
});