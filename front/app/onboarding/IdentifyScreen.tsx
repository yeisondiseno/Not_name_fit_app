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
import { start as startAuth } from "@/api/authApi";
import { authErrorKey, isUnreachable } from "@/api/authErrors";

// Types
import type { AuthStackParamList } from "@/navigation/types";

export const IdentifyScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Identify">>();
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
      const remote = await startAuth(trimmed);
      setDevCodeHint(__DEV__ ? (remote.dev_code ?? null) : null);
      navigation.navigate("Verify", {
        identifier: trimmed,
        devCode: __DEV__ ? remote.dev_code : undefined,
      });
    } catch (err) {
      if (__DEV__ && isUnreachable(err)) {
        navigation.navigate("Verify", { identifier: trimmed });
        setLoading(false);
        return;
      }
      setError(isUnreachable(err) ? t("needsConnection") : t(authErrorKey(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t("identifyTitle")}
        </Text>
        <Text muted>{t("identifyHint")}</Text>
        <TextField
          label={t("identifierLabel")}
          placeholder={t("identifierPlaceholder")}
          testID="identify-identifier"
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
          testID="identify-continue"
          onPress={() => void handleContinue()}
          loading={loading}
          disabled={!canContinue}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
