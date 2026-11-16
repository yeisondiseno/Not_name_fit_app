import { computeLiftsDown } from "@/plan/liftsDown";
import type { LocalExerciseLog, WorkoutLog } from "@/domain/types";

const workout = (clientId: string, date: string): WorkoutLog => ({
  id: clientId,
  userId: "u",
  clientId,
  date,
  type: "strength",
  durationMin: 45,
  rpe: 6,
  planSessionClientId: "ps",
  outcome: "done",
  sessionType: null,
  place: "gym",
  setsDone: 3,
  setsPlanned: 3,
  substitutionCount: 0,
  bandApplied: "green",
  source: "plan",
  updatedAt: `${date}T12:00:00.000Z`,
  deletedAt: null,
});

const setRow = (
  workoutClientId: string,
  loadKg: number,
  updatedAt: string,
): LocalExerciseLog => ({
  id: `${workoutClientId}-${loadKg}`,
  userId: "u",
  clientId: `${workoutClientId}-${loadKg}`,
  workoutLogClientId: workoutClientId,
  exerciseId: "squat",
  setIndex: 0,
  loadKg,
  reps: 8,
  rir: 2,
  exerciseOrder: 0,
  setType: "working",
  loadKind: null,
  loadValue: null,
  loadUnit: null,
  bandLevel: null,
  seconds: null,
  setState: "done",
  painFlag: false,
  painAreaClientId: null,
  restSeconds: null,
  substitutedForExerciseId: null,
  substitutionReason: null,
  updatedAt,
  deletedAt: null,
});

describe("computeLiftsDown", () => {
  it("returns false with fewer than three plan sessions", () => {
    const workouts = [workout("w1", "2026-03-01"), workout("w2", "2026-03-03")];
    expect(computeLiftsDown([setRow("w1", 100, "2026-03-01"), setRow("w2", 90, "2026-03-03")], workouts)).toBe(
      false,
    );
  });

  it("returns true when two sessions drop peak load", () => {
    const workouts = [
      workout("w1", "2026-03-01"),
      workout("w2", "2026-03-03"),
      workout("w3", "2026-03-05"),
      workout("w4", "2026-03-07"),
    ];
    const logs = [
      setRow("w1", 100, "2026-03-01"),
      setRow("w2", 95, "2026-03-03"),
      setRow("w3", 90, "2026-03-05"),
      setRow("w4", 85, "2026-03-07"),
    ];
    expect(computeLiftsDown(logs, workouts)).toBe(true);
  });
});