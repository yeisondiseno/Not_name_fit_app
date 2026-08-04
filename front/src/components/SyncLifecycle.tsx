// React
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";

// Hooks
import { useSyncLifecycle } from "@/hooks/useSyncLifecycle";

// Utils
import { useSessionStore } from "@/stores/appStores";
import { useSyncStore } from "@/stores/syncStore";

export const SyncLifecycle = () => {
  const onboardingComplete = useSessionStore((state) => state.onboardingComplete);
  useSyncLifecycle();
  const { t } = useTranslation("common");
  const status = useSyncStore((state) => state.status);
  const lastError = useSyncStore((state) => state.lastError);

  if (!onboardingComplete) {
    return null;
  }

  if (status === "offline") {
    return <Banner message={t("offline")} variant="offline" />;
  }
  if (status === "syncing") {
    return <Banner message={t("syncing")} variant="info" />;
  }
  if (status === "error" && lastError) {
    return <Banner message={t(lastError === "sync_failed" ? "syncFailed" : "errorGeneric")} variant="warning" />;
  }
  return null;
};
