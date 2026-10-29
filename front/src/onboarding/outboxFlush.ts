// Types
import type { OutboxEntry } from "@/onboarding/onboardingRepository";

export type FlushResult = "ok" | "stopped" | "retrying";

export type FlushDeps = {
  listEntries: () => Promise<OutboxEntry[]>;
  incrementAttempt: (id: string, errorCode: string | null) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  send: (entry: OutboxEntry) => Promise<void>;
  sleep: (ms: number) => Promise<void>;
};

const statusOf = (error: unknown): number | null => {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status: unknown }).status;
    return typeof status === "number" ? status : null;
  }
  return null;
};

export const backoffMs = (attempts: number): number =>
  Math.min(60_000, 1000 * 2 ** Math.max(0, attempts - 1));

export const isRetryableError = (error: unknown): boolean => {
  const status = statusOf(error);
  if (status === null) {
    return true;
  }
  return status >= 500 || status === 429;
};

export const errorCodeOf = (error: unknown): string => {
  const status = statusOf(error);
  return status === null ? "network" : `http_${status}`;
};

export const flushOutboxWith = async (deps: FlushDeps): Promise<FlushResult> => {
  const entries = (await deps.listEntries()).sort((a, b) => a.seq - b.seq);
  for (const entry of entries) {
    let current = entry;
    let guard = 0;
    while (guard < 8) {
      guard += 1;
      try {
        await deps.send(current);
        await deps.deleteEntry(current.id);
        break;
      } catch (error) {
        const code = errorCodeOf(error);
        await deps.incrementAttempt(current.id, code);
        if (!isRetryableError(error)) {
          return "stopped";
        }
        await deps.sleep(backoffMs(current.attempts + 1));
        current = { ...current, attempts: current.attempts + 1, lastErrorCode: code };
        if (guard >= 8) {
          return "retrying";
        }
      }
    }
  }
  return "ok";
};
