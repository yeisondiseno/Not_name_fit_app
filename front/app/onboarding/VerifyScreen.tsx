// React
import { useState } from "react";
// Libraries
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

const MOCK_CODE = "123456";

export const VerifyScreen = () => {
  const { t } = useTranslation("onboarding");
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Verify">>();
  const route = useRoute<RouteProp<OnboardingStackParamList, "Verify">>();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleVerify = (): void => {
    if (code.trim() !== MOCK_CODE) {
      setError(t("verifyMock"));
      return;
    }
    navigation.navigate("Consent");
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("verifyTitle")}</Text>
        <Text muted>{t("verifyHint")}</Text>
        <Text variant="meta" muted>
          {route.params.identifier}
        </Text>
        <TextField
          label={t("codeLabel")}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          error={error ?? undefined}
        />
        <Text variant="meta" muted>
          {t("verifyMock")}
        </Text>
        <Button label={t("continue", { ns: "common" })} onPress={handleVerify} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
