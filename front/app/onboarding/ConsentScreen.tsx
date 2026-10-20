// React
import { useState } from "react";
// Libraries
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { updateUserProfile } from "@/repositories/userRepository";
import { runFullSync } from "@/sync/engine";
import { useSessionStore } from "@/stores/appStores";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const ConsentScreen = () => {
  const { t } = useTranslation("onboarding");
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Consent">>();
  const route = useRoute<RouteProp<OnboardingStackParamList, "Consent">>();
  const isReturningUser = route.params?.purpose === "login";
  const userId = useSessionStore((state) => state.userId);
  const setSession = useSessionStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);

  const handleAccept = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    try {
      await updateUserProfile(userId, {
        consentGrantedAt: isoNow(),
        onboardingComplete: isReturningUser,
      });
      if (isReturningUser) {
        // Returning users already have a baseline on the server; pull it instead of asking again.
        await runFullSync().catch(() => undefined);
        setSession({ consentGranted: true, onboardingComplete: true });
        return;
      }
      setSession({ consentGranted: true });
      navigation.navigate("OnboardingSteps");
    } catch {
      showSnackbar({ tone: "error", message: t("errorGeneric") });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("consentTitle")}</Text>
        <Card>
          <Text>{t("consentBody")}</Text>
        </Card>
        <Button
          label={t("consentAccept")}
          testID="consent-accept"
          onPress={() => void handleAccept()}
          loading={loading}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
