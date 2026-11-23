// React
import { useEffect, useState } from "react";
// React Native
import { Alert } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { SafetyEmergencyText } from "@/app/safety/SafetyEmergencyText";

// Utils
import { deleteAccount } from "@/api/accountApi";
import { wipeLocalData } from "@/session/wipeLocalData";
import { markBlocked } from "@/analytics/events";

export const BlockedScreen = () => {
  const { t } = useTranslation(["onboarding", "profile", "common"]);
  const [loading, setLoading] = useState(false);

  const signOut = async (): Promise<void> => {
    await wipeLocalData();
  };

  const handleDelete = (): void => {
    Alert.alert(t("profile:deleteAccountConfirmTitle"), t("profile:deleteAccountConfirmBody"), [
      { text: t("common:cancel"), style: "cancel" },
      {
        text: t("profile:deleteAccountConfirm"),
        style: "destructive",
        onPress: () => {
          Alert.alert(t("profile:deleteAccountConfirmTitle"), t("profile:deleteAccountAgain"), [
            { text: t("common:cancel"), style: "cancel" },
            {
              text: t("profile:deleteAccount"),
              style: "destructive",
              onPress: () =>
                void (async () => {
                  setLoading(true);
                  try {
                    await deleteAccount();
                  } catch {
                    // Still wipe locally so the device cannot keep blocked health data.
                  }
                  await wipeLocalData();
                  setLoading(false);
                })(),
            },
          ]);
        },
      },
    ]);
  };

  useEffect(() => {
    markBlocked();
  }, []);

  return (
    <ScreenScroll safeAreaEdges={["top", "left", "right"]}>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t("blockedTitle")}
        </Text>
        <Text>{t("blockedBody")}</Text>
        <SafetyEmergencyText variant="blocked" testID="blocked-safety-hint" />
        <Button
          label={t("blockedDelete")}
          variant="secondary"
          testID="blocked-delete"
          onPress={handleDelete}
          loading={loading}
          fullWidth
        />
        <Button
          label={t("blockedSignOut")}
          variant="ghost"
          testID="blocked-signout"
          onPress={() => void signOut()}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
