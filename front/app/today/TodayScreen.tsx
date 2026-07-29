// React
import { useCallback, useEffect, useMemo, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { CompositeNavigationProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { PillarShortcut } from "@/ui/PillarShortcut";
import { RecoveryIndexCard } from "@/ui/RecoveryIndexCard";
import { Row } from "@/ui/layout/Row";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

// Utils
import { todayIsoDate } from "@/db/database";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { getDailyCheckin } from "@/repositories/checkinRepository";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";

type TodayNav = CompositeNavigationProp<
  NativeStackNavigationProp<TodayStackParamList, "TodayHome">,
  BottomTabNavigationProp<MainTabParamList>
>;

export const TodayScreen = () => {
  const { t, i18n } = useTranslation(["today", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const navigation = useNavigation<TodayNav>();
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const { isOffline } = useNetworkStatus();
  const [refreshKey, setRefreshKey] = useState(0);
  const date = todayIsoDate();
  const { data: score, loading, refresh } = useRecoveryIndex(userId, date, locale, refreshKey);
  const [hasCheckin, setHasCheckin] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setRefreshKey((value) => value + 1);
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    if (!userId) {
      return;
    }
    void getDailyCheckin(userId, date).then((row) => setHasCheckin(Boolean(row)));
  }, [userId, date, refreshKey]);

  return (
    <ScreenScroll header={isOffline ? <Banner message={t("common:offline")} /> : null}>
      <RecoveryIndexCard score={score} loading={loading} />

      <Card>
        <Stack gap="md">
          <Text variant="h3">{hasCheckin ? t("checkinDone") : t("checkinCta")}</Text>
          {!hasCheckin ? <Text muted>{t("checkinPrompt")}</Text> : null}
          <Button
            label={hasCheckin ? t("checkinDone") : t("checkinCta")}
            variant={hasCheckin ? "secondary" : "primary"}
            onPress={() => navigation.navigate("CheckIn")}
            fullWidth
          />
        </Stack>
      </Card>

      <View>
        <Text variant="h3" style={styles.sectionTitle}>
          {t("pillarsTitle")}
        </Text>
        <Row gap="sm">
          <PillarShortcut
            emoji="😴"
            label={t("sleepShortcut")}
            onPress={() => navigation.navigate("Sleep")}
          />
          <PillarShortcut
            emoji="🏋️"
            label={t("exerciseShortcut")}
            onPress={() => navigation.navigate("Exercise")}
          />
          <PillarShortcut
            emoji="🍎"
            label={t("nutritionShortcut")}
            onPress={() => navigation.navigate("Nutrition")}
          />
        </Row>
      </View>

      <Button
        label={t("coachCta")}
        variant="secondary"
        onPress={() => navigation.navigate("Coach")}
        fullWidth
      />
      <Text variant="meta" muted>
        {isOffline ? t("coachOffline") : t("coachComingSoon")}
      </Text>
    </ScreenScroll>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    sectionTitle: { marginBottom: theme.spacing.md },
  });
