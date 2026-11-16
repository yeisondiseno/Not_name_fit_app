import { detectPersistentPlaceChange } from "@/plan/placeChange";
import type { WorkoutLog } from "@/domain/types";

const log = (place: "gym" | "home", daysAgo: number): WorkoutLog => ({
  id: "1",
  userId: "u",
  clientId: `c-${place}-${daysAgo}`,
  date: "2026-03-01",
  type: "strength",
  durationMin: 45,
  rpe: 7,
  planSessionClientId: "ps",
  outcome: "done",
  sessionType: "normal",
  place,
  setsDone: 6,
  setsPlanned: 8,
  substitutionCount: 0,
  bandApplied: "green",
  source: "plan",
  updatedAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  deletedAt: null,
});

describe("placeChange detector", () => {
  it("returns false below three mismatched sessions", () => {
    expect(
      detectPersistentPlaceChange([log("home", 1), log("home", 2)], "gym"),
    ).toBe(false);
  });

  it("returns true with three recent mismatched sessions", () => {
    expect(
      detectPersistentPlaceChange(
        [log("home", 1), log("home", 2), log("home", 3)],
        "gym",
      ),
    ).toBe(true);
  });
});