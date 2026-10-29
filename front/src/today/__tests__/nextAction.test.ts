// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { resolveNextAction } from "../nextAction";

// Types
import type { NextActionId, NextActionInput } from "../nextAction.types";

type FixtureFile = Omit<NextActionInput, "now"> & {
  now: string;
  expected: NextActionId;
};

const FIXTURES_DIR = join(__dirname, "fixtures");

const loadFixture = (fileName: string): FixtureFile => {
  const raw = readFileSync(join(FIXTURES_DIR, fileName), "utf8");
  const parsed = JSON.parse(raw) as FixtureFile & { expected?: NextActionId };
  return parsed;
};

const expectedByFile: Record<string, NextActionId> = {
  "01-no-sleep.json": "log_sleep",
  "02-no-checkin.json": "check_in",
  "03-start-session-green.json": "start_session",
  "04-start-session-yellow.json": "start_session",
  "05-recovery-red.json": "recovery_or_rest",
  "06-light-limited.json": "light_activity",
  "07-food-after-17.json": "log_food",
  "08-food-after-session.json": "log_food",
  "09-rest-day.json": "rest_day",
  "10-day-closed.json": "day_closed",
};

describe("resolveNextAction", () => {
  const files = readdirSync(FIXTURES_DIR).filter((name) => name.endsWith(".json"));

  it.each(files)("%s", (fileName) => {
    const fixture = loadFixture(fileName);
    const { now: nowIso, ...rest } = fixture;
    const input: NextActionInput = {
      ...rest,
      now: new Date(nowIso),
    };
    const result = resolveNextAction(input);
    expect(result.actionId).toBe(expectedByFile[fileName]);
  });

  it("prioritizes sleep before food after 17:00", () => {
    const result = resolveNextAction({
      now: new Date("2026-10-29T19:00:00"),
      sleepLogged: false,
      checkinDone: true,
      hasPlannedSession: false,
      sessionLogged: false,
      recoveryBand: "green",
      accountState: "active",
      foodLogged: false,
      isRestDay: true,
    });
    expect(result.actionId).toBe("log_sleep");
  });
});
