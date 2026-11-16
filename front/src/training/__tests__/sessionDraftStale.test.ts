import { currentLogicalDate, isStaleSessionDraft } from "@/training/sessionDraftStale";

describe("sessionDraftStale", () => {
  it("treats same logical day as fresh", () => {
    const now = new Date("2026-03-02T10:00:00");
    expect(isStaleSessionDraft("2026-03-02", now)).toBe(false);
  });

  it("treats prior logical day as stale after boundary", () => {
    const now = new Date("2026-03-02T10:00:00");
    expect(isStaleSessionDraft("2026-03-01", now)).toBe(true);
  });

  it("before 04:00 belongs to previous logical day", () => {
    const now = new Date("2026-03-02T03:30:00");
    expect(isStaleSessionDraft("2026-03-01", now)).toBe(false);
    expect(isStaleSessionDraft("2026-02-28", now)).toBe(true);
  });

  it("currentLogicalDate matches boundary helper", () => {
    expect(currentLogicalDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});