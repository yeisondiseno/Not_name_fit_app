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
import { createLocalUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const RegisterScreen = () => {
  const { t } = useTranslation("onboarding");
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Register">>();
  const setSession = useSessionStore((state) => state.setSession);
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canContinue = useMemo(() => identifier.trim().length >= 5, [identifier]);

  const handleContinue = async (): Promise<void> => {
    if (!canContinue) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const user = await createLocalUser(identifier.trim());
      setSession({
        userId: user.id,
        clientId: user.clientId,
        identifier: user.identifier,
        onboardingComplete: false,
        consentGranted: false,
      });
      navigation.navigate("Verify", { identifier: identifier.trim() });
    } catch {
      setError(t("registerHint"));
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
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          keyboardType="email-address"
          error={error ?? undefined}
        />
        <Button
          label={t("continue", { ns: "common" })}
          onPress={() => void handleContinue()}
          loading={loading}
          disabled={!canContinue}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
