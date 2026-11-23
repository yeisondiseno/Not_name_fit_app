import {
  bedtimeFor,
  clampTarget,
  cycleOptions,
  hoursInBed,
  lastCoffeeTime,
  prefillHoursAsleep,
  summarizeWeek,
  wearPattern,
  windDownAt,
} from "@/domain/sleepSchedule";

describe("sleep schedule", () => {
  it("keeps the target inside 7–9 h", () => {
    expect(clampTarget(5.5)).toBe(7);
    expect(clampTarget(8.2)).toBe(8);
    expect(clampTarget(10)).toBe(9);
  });

  it("derives bedtime from wake − target − 30 min, wrapping midnight", () => {
    expect(bedtimeFor("06:00", 7.5)).toBe("22:00");
    expect(bedtimeFor("05:00", 9)).toBe("19:30");
    expect(bedtimeFor("09:00", 7)).toBe("01:30");
    expect(windDownAt("22:00", 45)).toBe("21:15");
  });

  it("puts the last coffee ~9 h before bed, rounded earlier", () => {
    expect(lastCoffeeTime("22:00")).toBe("13:00");
    expect(lastCoffeeTime("22:45")).toBe("13:30");
  });

  it("computes time in bed across midnight and pre-fills hours asleep", () => {
    expect(hoursInBed("23:00", "06:30")).toBe(7.5);
    expect(prefillHoursAsleep("23:00", "06:30")).toBe(7);
  });

  it("offers only cycle bedtimes that reach the target", () => {
    expect(cycleOptions("06:30", 7)).toEqual([
      { cycles: 5, hours: 7.5, bedtime: "22:30" },
      { cycles: 6, hours: 9, bedtime: "21:00" },
    ]);
    expect(cycleOptions("06:30", 8).map((o) => o.cycles)).toEqual([6]);
  });

  it("never lets a long night offset short ones", () => {
    const week = summarizeWeek(
      [
        { hours: 6, wakeTime: "06:00" },
        { hours: 9.5, wakeTime: "08:30" },
        { hours: 6.5, wakeTime: "06:45" },
      ],
      7,
      "06:00",
    );
    expect(week.nightsBelow).toBe(2);
    expect(week.hoursBelow).toBe(1.5);
    expect(week.averageHours).toBe(7.3);
    expect(week.onSchedule).toBe(2);
  });

  it("reads physical wear without overriding the band", () => {
    const week = summarizeWeek([{ hours: 6, wakeTime: null }, { hours: 6, wakeTime: null }, { hours: 6.5, wakeTime: null }], 7, null);
    const base = { week, targetH: 7, band: "yellow" as const, loadContribution: -0.05 };
    expect(wearPattern({ ...base, lastNightHours: 8.5, previousNightShort: true })).toBe("recovering");
    expect(wearPattern({ ...base, lastNightHours: 6, previousNightShort: true })).toBe("accumulated");
    expect(wearPattern({ ...base, band: "green", loadContribution: 0.02, lastNightHours: 6.5, previousNightShort: false })).toBe("lever");
    const fewNights = summarizeWeek([{ hours: 7, wakeTime: null }], 7, null);
    expect(wearPattern({ ...base, week: fewNights, lastNightHours: 5.5, previousNightShort: false })).toBe("oneoff");
  });
});
