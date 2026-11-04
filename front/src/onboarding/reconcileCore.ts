export type ReconcileDeps<T> = {
  flush: () => Promise<unknown>;
  pull: () => Promise<T>;
  listPending: () => Promise<{ attempts: number }[]>;
  apply: (state: T) => Promise<void>;
};

export const reconcileWith = async <T>(deps: ReconcileDeps<T>): Promise<T | null> => {
  await deps.flush();
  const pending = await deps.listPending();
  const unattempted = pending.some((entry) => entry.attempts === 0);
  const state = await deps.pull();
  if (unattempted) {
    return state;
  }
  await deps.apply(state);
  return state;
};
