// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";

// Utils
import { useSessionStore } from "@/stores/appStores";
import { useSyncStore } from "@/stores/syncStore";

/**
 * Connectivity status for signed-in screens. Routine syncing stays silent; only states
 * the user should know about (offline, a failed sync) take a line under the header.
 */
export const SyncStatusBanner = () => {
  const { t } = useTranslation("common");
  const onboardingComplete = useSessionStore((state) => state.onboardingComplete);
  const status = useSyncStore((state) => state.status);
  const lastError = useSyncStore((state) => state.lastError);

  if (!onboardingComplete) {
    return null;
  }
  if (status === "offline") {
    return <Banner message={t("offline")} variant="offline" />;
  }
  if (status === "error" && lastError) {
    return (
      <Banner
        message={t(lastError === "sync_failed" ? "syncFailed" : "errorGeneric")}
        variant="warning"
      />
    );
  }
  return null;
};
