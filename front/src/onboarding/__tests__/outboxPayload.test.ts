import {
  clearPendingBirthDate,
  stashPendingBirthDate,
  takePendingBirthDate,
} from "@/onboarding/pendingBirthDate";
import { preparePatchScreenOutbox } from "@/onboarding/outboxPayload";

describe("preparePatchScreenOutbox", () => {
  beforeEach(() => {
    void clearPendingBirthDate();
  });

  it("removes birth_date from durable payload and holds it in memory", async () => {
    const prepared = await preparePatchScreenOutbox({
      screen: 1,
      client_updated_at: "2026-01-01T00:00:00.000Z",
      values: {
        birth_date: "1990-05-15",
        sex: "female",
        weight: { value: 68, unit: "kg" },
      },
    });
    expect(prepared.uses_pending_birth_date).toBe(true);
    expect(prepared.values.birth_date).toBeUndefined();
    expect(JSON.stringify(prepared)).not.toContain("1990-05-15");
    await expect(takePendingBirthDate()).resolves.toBe("1990-05-15");
  });

  it("clears in-memory DOB on sensitive draft wipe", async () => {
    await stashPendingBirthDate("2000-01-01");
    await clearPendingBirthDate();
    await expect(takePendingBirthDate()).resolves.toBeNull();
  });
});