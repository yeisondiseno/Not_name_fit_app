import { preparePatchScreenOutbox } from "@/onboarding/outboxPayload";

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe("preparePatchScreenOutbox", () => {
  it("removes birth_date from durable payload", async () => {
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
  });
});