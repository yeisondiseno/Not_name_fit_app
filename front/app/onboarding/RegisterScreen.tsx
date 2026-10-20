// React
import { useMemo, useState } from "react";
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
import { login as loginRemote, register as registerRemote } from "@/api/authApi";
import { authErrorKey, isUnreachable } from "@/api/authErrors";
import { createLocalUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

// Constants
const copyKeys = {
  register: { title: "registerTitle", hint: "registerHint" },
  login: { title: "loginTitle", hint: "loginHint" },
} as const;

export const RegisterScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Register">>();
  const route = useRoute<RouteProp<OnboardingStackParamList, "Register">>();
  const purpose = route.params?.purpose ?? "register";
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
    const trimmed = identifier.trim();
    try {
      try {
        const remote = await (purpose === "login" ? loginRemote : registerRemote)(trimmed);
        setDevCodeHint(__DEV__ ? (remote.dev_code ?? null) : null);
      } catch (remoteError) {
        // Offline sign-up still works locally (offline-first); login needs the server.
        if (!isUnreachable(remoteError) || purpose === "login") {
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
      navigation.navigate("Verify", { identifier: trimmed, purpose });
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t(copyKeys[purpose].title)}
        </Text>
        <Text muted>{t(copyKeys[purpose].hint)}</Text>
        <TextField
          label={t("identifierLabel")}
          placeholder={t("identifierPlaceholder")}
          testID="register-identifier"
          value={identifier}
          onChangeText={(value) => {
            setIdentifier(value);
            setError(null);
          }}
          autoCapitalize="none"
          autoComplete="email"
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
        {purpose === "login" ? (
          <Button
            label={t("register")}
            variant="ghost"
            onPress={() => navigation.setParams({ purpose: "register" })}
            fullWidth
          />
        ) : (
          <Button
            label={t("login")}
            variant="ghost"
            onPress={() => navigation.setParams({ purpose: "login" })}
            fullWidth
          />
        )}
      </Stack>
    </ScreenScroll>
  );
};
