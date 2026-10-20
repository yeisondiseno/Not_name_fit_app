// React
import { useCallback, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Utils
import { todayIsoDate } from "@/db/database";
import { logAndRecompute, type IndexDelta } from "@/recovery/logAndRecompute";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

type LogActionOptions = {
  /** Snackbar action, e.g. undo. */
  action?: { label: string; onPress: () => void };
  /** Overrides the default "saved" message. */
  successMessage?: string;
};

/**
 * Wraps a log write so every pillar saves the same way: busy state, index recompute,
 * a snackbar that shows how the index moved, and a recoverable error that keeps the form.
 */
export const useLogAction = () => {
  const { t, i18n } = useTranslation("common");
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const [loading, setLoading] = useState(false);

  const describeDelta = useCallback(
    ({ previous, next }: IndexDelta): string =>
      previous === null || previous === next
        ? t("savedIndex", { value: next })
        : t("savedIndexDelta", { from: previous, to: next }),
    [t],
  );

  const run = useCallback(
    async (write: () => Promise<void>, options: LogActionOptions = {}): Promise<boolean> => {
      if (!userId) {
        return false;
      }
      setLoading(true);
      try {
        const delta = await logAndRecompute(userId, todayIsoDate(), locale, write);
        showSnackbar({
          tone: "success",
          message: options.successMessage
            ? `${options.successMessage} · ${describeDelta(delta)}`
            : describeDelta(delta),
          actionLabel: options.action?.label,
          onAction: options.action?.onPress,
        });
        return true;
      } catch {
        showSnackbar({ tone: "error", message: t("saveFailed") });
        return false;
      } finally {
        setLoading(false);
      }
    },
    [userId, locale, showSnackbar, describeDelta, t],
  );

  return { run, loading, userId, locale };
};
