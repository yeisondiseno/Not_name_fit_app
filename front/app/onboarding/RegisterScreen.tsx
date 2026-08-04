// React
import { useMemo, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

// Utils
import { register as registerRemote } from "@/api/authApi";
import { ApiError } from "@/api/client";
import { createLocalUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const RegisterScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Register">>();
  const setSession = useSessionStore((state) => state.setSession);
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  const canContinue = useMemo(() => identifier.trim().length >= 5, [identifier]);

  const handleContinue = async (): Promise<void> => {
    if (!canContinue) {
      return;
    }
    setLoading(true);
    setError(null);
    setDevCodeHint(null);
    try {
      const trimmed = identifier.trim();
      try {
        const remote = await registerRemote(trimmed);
        setDevCodeHint(remote.dev_code ?? null);
      } catch (remoteError) {
        if (!(remoteError instanceof ApiError) || remoteError.status >= 500) {
          // Offline or server unavailable — local-only path still works in Slice 1 mode
        } else {
          throw remoteError;
        }
      }

      const user = await createLocalUser(trimmed);
      setSession({
        userId: user.id,
        clientId: user.clientId,
        identifier: user.identifier,
        onboardingComplete: false,
        consentGranted: false,
      });
      navigation.navigate("Verify", { identifier: trimmed, purpose: "register" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("registerHint"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("registerTitle")}</Text>
        <Text muted>{t("registerHint")}</Text>
        <TextField
          label={t("identifierLabel")}
          placeholder={t("identifierPlaceholder")}
          testID="register-identifier"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          keyboardType="email-address"
          error={error ?? undefined}
        />
        {devCodeHint ? (
          <Text variant="meta" muted>
            {t("verifyMock")} ({devCodeHint})
          </Text>
        ) : null}
        <Button
          label={t("common:continue")}
          testID="register-continue"
          onPress={() => void handleContinue()}
          loading={loading}
          disabled={!canContinue}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
