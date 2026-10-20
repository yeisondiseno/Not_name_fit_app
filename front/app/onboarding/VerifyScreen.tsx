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
import { isUnreachable } from "@/api/authErrors";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

// Constants
const MOCK_CODE = "123456";
const CODE_LENGTH = 6;

export const VerifyScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Verify">>();
  const route = useRoute<RouteProp<OnboardingStackParamList, "Verify">>();
  const purpose = route.params.purpose ?? "register";
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (): Promise<void> => {
    const trimmed = code.trim();
    if (trimmed.length !== CODE_LENGTH) {
      setError(t("errorCodeLength"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await verifyRemote(route.params.identifier, trimmed, purpose);
    } catch (err) {
      // Local dev without a backend: accept the mock code so the offline slice stays testable.
      const devBypass = __DEV__ && isUnreachable(err) && trimmed === MOCK_CODE;
      if (!devBypass) {
        setError(t(isUnreachable(err) ? "errorOffline" : "errorCodeInvalid"));
        setLoading(false);
        return;
      }
    }
    setLoading(false);
    navigation.navigate("Consent", { purpose });
  };

  return (
    <ScreenScroll>
      <Stack>
        <Stack gap="md">
          <Text variant="h1" accessibilityRole="header">
            {t("verifyTitle")}
          </Text>
          <Text muted>{t("verifyHint")}</Text>
          <Text variant="labelLg">{route.params.identifier}</Text>
        </Stack>
        <TextField
          label={t("codeLabel")}
          testID="verify-code"
          value={code}
          onChangeText={(value) => {
            setCode(value.replace(/\D/g, ""));
            setError(null);
          }}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={CODE_LENGTH}
          error={error ?? undefined}
        />
        {__DEV__ ? (
          <Text variant="meta" muted>
            {t("verifyMock")}
          </Text>
        ) : null}
        <Button
          label={t("common:continue")}
          testID="verify-continue"
          onPress={() => void handleVerify()}
          loading={loading}
          disabled={code.length !== CODE_LENGTH}
          fullWidth
        />
        <Button
          label={t("changeIdentifier")}
          variant="ghost"
          onPress={() => navigation.goBack()}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
