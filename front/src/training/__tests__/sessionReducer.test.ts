import { initialSessionState } from "@/training/sessionTypes";
import { sessionReducer } from "@/training/sessionReducer";

describe("sessionReducer", () => {
  const active = sessionReducer(initialSessionState(), {
    type: "START",
    planSessionClientId: "ps1",
    workoutLogClientId: "wl1",
    logicalDate: "2026-03-01",
    exerciseIds: ["ex_a", "ex_b"],
    workingSetsPlanned: 6,
  });

  it("starts active with exercise order", () => {
    expect(active.status).toBe("active");
    expect(active.exerciseOrder).toEqual(["ex_a", "ex_b"]);
    expect(active.workingSetsPlanned).toBe(6);
  });

  it("counts working sets and sets rest deadline", () => {
    const after = sessionReducer(active, { type: "LOG_SET", setType: "working", restSeconds: 90 });
    expect(after.workingSetsDone).toBe(1);
    expect(after.pendingRestEndsAt).not.toBeNull();
  });

  it("stops after pain on second exercise", () => {
    const one = sessionReducer(active, { type: "HOW", result: "pain" });
    expect(one.status).toBe("active");
    expect(one.painFlaggedExercises).toBe(1);
    const two = sessionReducer(one, { type: "HOW", result: "pain" });
    expect(two.status).toBe("stopped_symptom");
  });

  it("rotates exercise on skip for now", () => {
    const next = sessionReducer(active, { type: "SKIP_FOR_NOW" });
    expect(next.exerciseOrder[0]).toBe("ex_b");
    expect(next.exerciseOrder[1]).toBe("ex_a");
  });

  it("restores snapshot", () => {
    const snap = { ...active, workingSetsDone: 3 };
    const restored = sessionReducer(initialSessionState(), { type: "RESTORE", snapshot: snap });
    expect(restored).toEqual(snap);
  });

  it("substitutes exercise and counts substitutions", () => {
    const next = sessionReducer(active, {
      type: "SUBSTITUTE",
      fromExerciseId: "ex_a",
      toExerciseId: "ex_alt",
    });
    expect(next.exerciseOrder[0]).toBe("ex_alt");
    expect(next.substitutionCount).toBe(1);
  });

  it("skip-for-now keeps every exercise in the order", () => {
    const next = sessionReducer(active, { type: "SKIP_FOR_NOW" });
    expect(next.exerciseOrder.sort()).toEqual(["ex_a", "ex_b"]);
  });

  it("HOW cant does not stop the session", () => {
    const next = sessionReducer(active, { type: "HOW", result: "cant" });
    expect(next.status).toBe("active");
  });
});