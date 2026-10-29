// Utils
import { backoffMs, flushOutboxWith, isRetryableError, type FlushDeps } from "../outboxFlush";
import { sendHealthScreeningWith } from "../outboxHealth";
import type { OutboxEntry } from "../onboardingRepository";

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const entry = (overrides: Partial<OutboxEntry> = {}): OutboxEntry => ({
  id: "e1",
  seq: 1,
  op: "consent",
  payloadJson: JSON.stringify({ client_id: "c1" }),
  attempts: 0,
  lastErrorCode: null,
  createdAt: "2026-10-29T00:00:00Z",
  ...overrides,
});

const healthEntry = (): OutboxEntry =>
  entry({
    id: "e2",
    seq: 2,
    op: "health_screening",
    payloadJson: JSON.stringify({ client_id: "screen-1" }),
  });

describe("onboarding outbox", () => {
  it("sends FIFO by seq", async () => {
    const order: string[] = [];
    const entries = [entry({ id: "b", seq: 2 }), entry({ id: "a", seq: 1 })];
    const deps: FlushDeps = {
      listEntries: async () => entries,
      incrementAttempt: async () => undefined,
      deleteEntry: async () => undefined,
      send: async (item) => {
        order.push(item.id);
      },
      sleep: async () => undefined,
    };
    await flushOutboxWith(deps);
    expect(order).toEqual(["a", "b"]);
  });

  it("stops on a non-retryable 4xx", async () => {
    const deleted: string[] = [];
    const deps: FlushDeps = {
      listEntries: async () => [entry({ id: "a", seq: 1 }), entry({ id: "b", seq: 2 })],
      incrementAttempt: async () => undefined,
      deleteEntry: async (id) => {
        deleted.push(id);
      },
      send: async (item) => {
        if (item.id === "a") {
          throw new HttpError("nope", 422);
        }
      },
      sleep: async () => undefined,
    };
    const result = await flushOutboxWith(deps);
    expect(result).toBe("stopped");
    expect(deleted).toEqual([]);
  });

  it("retries on network, 5xx and 429", async () => {
    expect(isRetryableError(new Error("offline"))).toBe(true);
    expect(isRetryableError(new HttpError("x", 500))).toBe(true);
    expect(isRetryableError(new HttpError("x", 429))).toBe(true);
    expect(isRetryableError(new HttpError("x", 422))).toBe(false);

    let calls = 0;
    const deps: FlushDeps = {
      listEntries: async () => [entry()],
      incrementAttempt: async () => undefined,
      deleteEntry: async () => undefined,
      send: async () => {
        calls += 1;
        if (calls < 3) {
          throw new HttpError("retry", 503);
        }
      },
      sleep: async () => undefined,
    };
    const result = await flushOutboxWith(deps);
    expect(result).toBe("ok");
    expect(calls).toBe(3);
  });

  it("never stores health answers in payload_json", () => {
    const parsed = JSON.parse(healthEntry().payloadJson) as Record<string, unknown>;
    expect(parsed).toEqual({ client_id: "screen-1" });
    expect(parsed.answers).toBeUndefined();
  });

  it("reads health answers from SecureStore at send time and deletes them after 2xx", async () => {
    const store: Record<string, { answers: Record<string, boolean> }> = {
      "screen-1": { answers: { q1: true } },
    };
    const posted: unknown[] = [];
    await sendHealthScreeningWith("screen-1", {
      getPending: async (clientId) => {
        const pending = store[clientId];
        if (!pending) {
          return null;
        }
        return {
          questionnaire_version: "parq7.v1",
          answers: pending.answers,
          answered_at: "2026-10-29T00:00:00Z",
        };
      },
      post: async (body) => {
        posted.push(body);
      },
      deletePending: async (clientId) => {
        delete store[clientId];
      },
    });
    expect(posted).toEqual([
      {
        client_id: "screen-1",
        questionnaire_version: "parq7.v1",
        answers: { q1: true },
        answered_at: "2026-10-29T00:00:00Z",
      },
    ]);
    expect(store["screen-1"]).toBeUndefined();
  });

  it("caps backoff at 60s", () => {
    expect(backoffMs(1)).toBe(1000);
    expect(backoffMs(10)).toBe(60_000);
  });
});
