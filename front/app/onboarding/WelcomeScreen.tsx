// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const WelcomeScreen = () => {
  const { t } = useTranslation("onboarding");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Welcome">>();

  return (
    <ScreenScroll safeAreaEdges={["top", "left", "right"]}>
      <View style={styles.hero}>
        <Text variant="display">{t("welcomeTitle")}</Text>
        <Text muted style={styles.subtitle}>
          {t("welcomeSubtitle")}
        </Text>
      </View>
      <Stack>
        <Button
          label={t("register")}
          testID="welcome-register"
          onPress={() => navigation.navigate("Register", { purpose: "register" })}
          fullWidth
        />
        <Button
          label={t("login")}
          variant="secondary"
          testID="welcome-login"
          onPress={() => navigation.navigate("Register", { purpose: "login" })}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    hero: { gap: theme.spacing.md, paddingTop: theme.spacing["3xl"] },
    subtitle: { lineHeight: 24 },
  });
