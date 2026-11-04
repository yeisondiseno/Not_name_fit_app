// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { fetchCurrentScreening, postClearance } from "@/api/screeningApi";
import { getCurrentScreening, saveCurrentScreening } from "@/screening/screeningStore";
import { CLEARANCE_WORDING_VERSION } from "@/onboarding/limits";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { useSessionStore } from "@/stores/appStores";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";

export const ClearanceScreen = () => {
  const { t } = useTranslation(["profile", "common"]);
  const navigation = useNavigation();
  const setSession = useSessionStore((state) => state.setSession);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [obstetric, setObstetric] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const local = await getCurrentScreening();
      setObstetric(Boolean(local?.requires_obstetric_clearance));
      try {
        const remote = await fetchCurrentScreening();
        setObstetric(remote.requires_obstetric_clearance);
      } catch {
        // Offline: keep the cached obstetric flag.
      }
    })();
  }, []);

  const handleConfirm = async (): Promise<void> => {
    setLoading(true);
    try {
      const result = await postClearance({
        kind: obstetric ? "obstetric" : "general",
        wording_version: CLEARANCE_WORDING_VERSION,
      });
      await saveCurrentScreening({
        status: result.status,
        effective_status: result.effective_status,
        flagged_questions: (await getCurrentScreening())?.flagged_questions ?? [],
        requires_obstetric_clearance: obstetric,
      });
      const user = await getActiveUser();
      if (user && result.effective_status === "cleared") {
        await updateUserProfile(user.id, { accountState: "active" });
        setSession({ accountState: "active" });
      }
      navigation.goBack();
    } catch {
      showSnackbar({ tone: "error", message: t("common:errorGeneric") });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t("clearanceTitle")}
        </Text>
        <Text>{t(obstetric ? "clearanceBodyObstetric" : "clearanceBody")}</Text>
        <Button
          label={t("clearanceConfirm")}
          testID="clearance-confirm"
          onPress={() => void handleConfirm()}
          loading={loading}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
