// React
import { useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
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
import { useSessionStore } from "@/stores/appStores";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const ConsentScreen = () => {
  const { t } = useTranslation("onboarding");
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Consent">>();
  const userId = useSessionStore((state) => state.userId);
  const setSession = useSessionStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);

  const handleAccept = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    await updateUserProfile(userId, { consentGrantedAt: isoNow() });
    setSession({ consentGranted: true });
    setLoading(false);
    navigation.navigate("OnboardingSteps");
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
