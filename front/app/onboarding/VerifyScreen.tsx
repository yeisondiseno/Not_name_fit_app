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
import { createLocalUser, getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { reconcileOnboarding } from "@/onboarding/reconcile";
import { wipeLocalData } from "@/session/wipeLocalData";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { AuthStackParamList } from "@/navigation/types";
import type { AccountState } from "@/domain/types";

const MOCK_CODE = "123456";
const CODE_LENGTH = 6;

export const VerifyScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Verify">>();
  const route = useRoute<RouteProp<AuthStackParamList, "Verify">>();
  const setSession = useSessionStore((state) => state.setSession);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const applySession = async (
    identifier: string,
    accountState: AccountState,
    onboardingStep: number,
  ): Promise<void> => {
    const existing = await getActiveUser();
    if (existing?.identifier && existing.identifier !== identifier) {
      await wipeLocalData();
    }
    let user = await getActiveUser();
    if (!user) {
      user = await createLocalUser(identifier, { accountState, onboardingStep });
    } else {
      user = await updateUserProfile(user.id, { identifier, accountState, onboardingStep });
    }
    // Route from verify before reconcile; pull/sync can exceed E2E wait windows.
    setSession({
      userId: user.id,
      clientId: user.clientId,
      identifier: user.identifier,
      accountState,
      onboardingStep,
      onboardingComplete: accountState === "active" || accountState === "active_limited",
      consentGranted: false,
    });
    try {
      await reconcileOnboarding();
    } catch {
      // Offline or slow sync: verify payload above already routed onboarding.
    }
  };

  const handleVerify = async (): Promise<void> => {
    const trimmed = code.trim();
    if (trimmed.length !== CODE_LENGTH) {
      setError(t("errorCodeLength"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await verifyRemote(route.params.identifier, trimmed);
      await applySession(route.params.identifier, result.account_state, result.onboarding_step);
    } catch (err) {
      const devBypass = __DEV__ && isUnreachable(err) && trimmed === MOCK_CODE;
      if (!devBypass) {
        setError(t(isUnreachable(err) ? "errorOffline" : "errorCodeInvalid"));
        setLoading(false);
        return;
      }
      await applySession(route.params.identifier, "onboarding", 0);
    }
    setLoading(false);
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
