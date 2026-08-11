// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { CoachChat } from "@/ui/CoachChat";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

// Utils
import { useLocaleStore } from "@/stores/appStores";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

export const CoachScreen = () => {
  const { i18n } = useTranslation("coach");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { isOffline } = useNetworkStatus();
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");

  return (
    <View style={styles.flex}>
      <CoachChat locale={locale} isOffline={isOffline} />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.colors.background },
  });
