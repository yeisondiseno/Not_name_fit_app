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

// Utils
import { verify as verifyRemote } from "@/api/authApi";
import { ApiError } from "@/api/client";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

const MOCK_CODE = "123456";

export const VerifyScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Verify">>();
  const route = useRoute<RouteProp<OnboardingStackParamList, "Verify">>();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (): Promise<void> => {
    if (code.trim() !== MOCK_CODE) {
      setError(t("verifyMock"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await verifyRemote(route.params.identifier, code.trim(), route.params.purpose ?? "register");
    } catch (err) {
      if (err instanceof ApiError && err.status >= 500) {
        // Offline verify fallback for local dev without backend
      } else if (err instanceof ApiError) {
        setError(err.message);
        setLoading(false);
        return;
      }
    } finally {
      setLoading(false);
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
          testID="verify-code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          error={error ?? undefined}
        />
        <Text variant="meta" muted>
          {t("verifyMock")}
        </Text>
        <Button
          label={t("common:continue")}
          testID="verify-continue"
          onPress={() => void handleVerify()}
          loading={loading}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
