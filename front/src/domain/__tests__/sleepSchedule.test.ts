import { computeRecommendedBedtime, isInNightModeWindow, parseTimeParts } from "@/domain/sleepSchedule";

describe("sleepSchedule", () => {
  describe("computeRecommendedBedtime", () => {
    it("subtracts target sleep and onset buffer from wake time", () => {
      expect(computeRecommendedBedtime("07:00", 8, 15)).toBe("22:45");
    });

    it("wraps across midnight", () => {
      expect(computeRecommendedBedtime("06:00", 8, 15)).toBe("21:45");
      expect(computeRecommendedBedtime("07:00", 9, 0)).toBe("22:00");
    });
  });

  describe("isInNightModeWindow", () => {
    it("is active inside the wind-down to wake window crossing midnight", () => {
      const bedtime = computeRecommendedBedtime("07:00", 8, 15);
      const during = new Date(2026, 7, 11, 23, 0, 0);
      const morning = new Date(2026, 7, 11, 6, 30, 0);
      const afternoon = new Date(2026, 7, 11, 15, 0, 0);

      expect(isInNightModeWindow(during, bedtime, "07:00")).toBe(true);
      expect(isInNightModeWindow(morning, bedtime, "07:00")).toBe(true);
      expect(isInNightModeWindow(afternoon, bedtime, "07:00")).toBe(false);
    });
  });

  describe("parseTimeParts", () => {
    it("parses HH:MM strings", () => {
      expect(parseTimeParts("22:45")).toEqual({ hour: 22, minute: 45 });
    });
  });
});
