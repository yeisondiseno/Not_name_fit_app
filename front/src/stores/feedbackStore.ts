// Libraries
import { create } from "zustand";

export type SnackbarTone = "success" | "error" | "info";

export type SnackbarMessage = {
  id: number;
  message?: string;
  messageKey?: string;
  tone: SnackbarTone;
  actionLabel?: string;
  onAction?: () => void;
};

type FeedbackState = {
  snackbar: SnackbarMessage | null;
  showSnackbar: (payload: Omit<SnackbarMessage, "id">) => void;
  dismissSnackbar: () => void;
};

export const useFeedbackStore = create<FeedbackState>((set) => ({
  snackbar: null,
  showSnackbar: (payload) => set({ snackbar: { ...payload, id: Date.now() } }),
  dismissSnackbar: () => set({ snackbar: null }),
}));
