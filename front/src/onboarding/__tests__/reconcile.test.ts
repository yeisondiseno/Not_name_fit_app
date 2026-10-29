// Utils
import { reconcileWith, type ReconcileDeps } from "../reconcileCore";

type OnboardingState = {
  onboarding: { step: number };
};

const state = (step: number): OnboardingState => ({
  onboarding: { step },
});

describe("onboarding reconcile", () => {
  it("flushes the outbox before pulling server state", async () => {
    const order: string[] = [];
    const applied: number[] = [];
    const deps: ReconcileDeps<OnboardingState> = {
      flush: async () => {
        order.push("flush");
      },
      pull: async () => {
        order.push("pull");
        return state(4);
      },
      listPending: async () => [],
      apply: async (next) => {
        applied.push(next.onboarding.step);
      },
    };
    await reconcileWith(deps);
    expect(order).toEqual(["flush", "pull"]);
    expect(applied).toEqual([4]);
  });

  it("does not overwrite when unsent outbox entries have never been attempted", async () => {
    let applied = false;
    const deps: ReconcileDeps<OnboardingState> = {
      flush: async () => undefined,
      pull: async () => state(1),
      listPending: async () => [{ attempts: 0 }],
      apply: async () => {
        applied = true;
      },
    };
    const result = await reconcileWith(deps);
    expect(result?.onboarding.step).toBe(1);
    expect(applied).toBe(false);
  });

  it("applies server state over the optimistic cache after a failed 4xx", async () => {
    const applied: number[] = [];
    const deps: ReconcileDeps<OnboardingState> = {
      flush: async () => undefined,
      pull: async () => state(2),
      listPending: async () => [{ attempts: 1 }],
      apply: async (next) => {
        applied.push(next.onboarding.step);
      },
    };
    await reconcileWith(deps);
    expect(applied).toEqual([2]);
  });
});
