// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { CoachChat } from "@/ui/CoachChat";
import { Text } from "@/ui/Text";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

// Utils
import { useLocaleStore } from "@/stores/appStores";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

export const CoachScreen = () => {
  const { t, i18n } = useTranslation("coach");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { isOffline } = useNetworkStatus();
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <Text variant="h2">{t("title")}</Text>
        {!isOffline ? (
          <Text variant="meta" muted>
            {t("placeholder")}
          </Text>
        ) : null}
      </View>
      <CoachChat locale={locale} isOffline={isOffline} />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.colors.background },
    header: {
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
  });
