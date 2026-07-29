// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Text } from "@/ui/Text";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

export const CoachScreen = () => {
  const { t } = useTranslation("coach");
  const { isOffline } = useNetworkStatus();

  return (
    <ScreenScroll>
      <Card>
        <Text variant="h2">{t("title")}</Text>
        <Text muted>{isOffline ? t("offline") : t("placeholder")}</Text>
      </Card>
    </ScreenScroll>
  );
};
