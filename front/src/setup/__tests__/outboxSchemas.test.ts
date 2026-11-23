import { assertOutboxPayload } from "@/setup/outboxSchemas";

describe("setup outbox schemas", () => {
  it("accepts recurring_put with an empty activity list", () => {
    expect(() =>
      assertOutboxPayload("recurring_put", {
        client_updated_at: new Date().toISOString(),
        activities: [],
      }),
    ).not.toThrow();
  });

  it("rejects setup_step with unknown keys", () => {
    expect(() =>
      assertOutboxPayload("setup_step", {
        step: 5,
        values: {},
        client_updated_at: new Date().toISOString(),
        answers: true,
      }),
    ).toThrow();
  });
});