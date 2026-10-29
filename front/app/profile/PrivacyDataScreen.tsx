// React
import { useState } from "react";
// React Native
import { Alert, Linking } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";
import { cacheDirectory, deleteAsync, writeAsStringAsync } from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { deleteAccount, exportAccount } from "@/api/accountApi";
import { policyUrlFor } from "@/onboarding/policy";
import { trackEvent } from "@/analytics/events";
import { wipeLocalData } from "@/session/wipeLocalData";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { todayIsoDate } from "@/db/database";

export const PrivacyDataScreen = () => {
  const { t, i18n } = useTranslation(["profile", "common", "onboarding"]);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [exporting, setExporting] = useState(false);
  const locale = i18n.language.startsWith("en") ? "en" : "es";

  const handleExport = async (): Promise<void> => {
    setExporting(true);
    trackEvent("account_export_requested");
    const uri = `${cacheDirectory ?? ""}not-name-fit-export-${todayIsoDate()}.json`;
    try {
      const payload = await exportAccount();
      await writeAsStringAsync(uri, JSON.stringify(payload));
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/json",
          UTI: "public.json",
          dialogTitle: t("exportData"),
        });
      }
    } catch {
      showSnackbar({ tone: "error", message: t("common:errorGeneric") });
    } finally {
      await deleteAsync(uri, { idempotent: true }).catch(() => undefined);
      setExporting(false);
    }
  };

  const handleDelete = (): void => {
    Alert.alert(t("deleteAccountConfirmTitle"), t("deleteAccountConfirmBody"), [
      { text: t("common:cancel"), style: "cancel" },
      {
        text: t("deleteAccountConfirm"),
        style: "destructive",
        onPress: () => {
          Alert.alert(t("deleteAccountConfirmTitle"), t("deleteAccountAgain"), [
            { text: t("common:cancel"), style: "cancel" },
            {
              text: t("deleteAccount"),
              style: "destructive",
              onPress: () =>
                void (async () => {
                  try {
                    await deleteAccount();
                  } catch {
                    showSnackbar({ tone: "error", message: t("common:errorGeneric") });
                    return;
                  }
                  await wipeLocalData();
                })(),
            },
          ]);
        },
      },
    ]);
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t("privacy")}
        </Text>
        <Button
          label={t("privacyPolicy")}
          variant="secondary"
          onPress={() => void Linking.openURL(policyUrlFor(locale))}
          fullWidth
        />
        <Button
          label={exporting ? t("exporting") : t("exportData")}
          testID="privacy-export"
          onPress={() => void handleExport()}
          loading={exporting}
          fullWidth
        />
        <Button
          label={t("deleteAccount")}
          variant="secondary"
          testID="privacy-delete"
          onPress={handleDelete}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
