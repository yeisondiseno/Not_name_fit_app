// Libraries
import { create } from "zustand";

export type SyncStatus = "idle" | "syncing" | "error" | "offline";

type SyncState = {
  status: SyncStatus;
  lastSyncedAt: string | null;
  lastError: string | null;
  setStatus: (status: SyncStatus) => void;
  setError: (message: string | null) => void;
  setSynced: (iso: string) => void;
};

export const useSyncStore = create<SyncState>((set) => ({
  status: "idle",
  lastSyncedAt: null,
  lastError: null,
  setStatus: (status) => set((state) => (state.status === status ? state : { status })),
  setError: (lastError) => set({ lastError, status: lastError ? "error" : "idle" }),
  setSynced: (lastSyncedAt) => set({ lastSyncedAt, status: "idle", lastError: null }),
}));
