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
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { PillarShortcut } from "@/ui/PillarShortcut";
import { RecoveryIndexCard } from "@/ui/RecoveryIndexCard";
import { TrendMini } from "@/ui/TrendMini";
import { Row } from "@/ui/layout/Row";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

// Utils
import { trackEvent } from "@/analytics/index";
import { fetchCoachMessages } from "@/api/coachApi";
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { getDailyCheckin } from "@/repositories/checkinRepository";
import { getRecoveryScoresRange } from "@/repositories/recoveryScoreRepository";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";

type TodayNav = CompositeNavigationProp<
  NativeStackNavigationProp<TodayStackParamList, "TodayHome">,
  BottomTabNavigationProp<MainTabParamList>
>;

export const TodayScreen = () => {
  const { t, i18n } = useTranslation(["today", "coach", "common"]);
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
  const [historyPoints, setHistoryPoints] = useState<{ date: string; value: number }[]>([]);
  const [coachRemaining, setCoachRemaining] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      trackEvent("index_viewed", { screen: "today" });
      setRefreshKey((value) => value + 1);
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    if (!userId) {
      return;
    }
    void getDailyCheckin(userId, date).then((row) => setHasCheckin(Boolean(row)));
    const from = offsetIsoDate(date, -13);
    void getRecoveryScoresRange(userId, from, date).then((rows) =>
      setHistoryPoints(rows.map((row) => ({ date: row.date, value: row.value }))),
    );
    if (!isOffline) {
      void fetchCoachMessages(locale)
        .then((data) => setCoachRemaining(data.messages_remaining))
        .catch(() => setCoachRemaining(null));
    }
  }, [userId, date, refreshKey, isOffline, locale]);

  return (
    <ScreenScroll>
      <RecoveryIndexCard score={score} loading={loading} />

      <Card>
        <Stack gap="md">
          <Text variant="h3">{hasCheckin ? t("checkinDone") : t("checkinCta")}</Text>
          {!hasCheckin ? <Text muted>{t("checkinPrompt")}</Text> : null}
          <Button
            label={hasCheckin ? t("checkinDone") : t("checkinCta")}
            testID="today-checkin-cta"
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
            icon={AppIcons.sleep}
            label={t("sleepShortcut")}
            onPress={() => navigation.navigate("Sleep")}
          />
          <PillarShortcut
            icon={AppIcons.exercise}
            label={t("exerciseShortcut")}
            onPress={() => navigation.navigate("Exercise")}
          />
          <PillarShortcut
            icon={AppIcons.nutrition}
            label={t("nutritionShortcut")}
            onPress={() => navigation.navigate("Nutrition")}
          />
        </Row>
      </View>

      <Button
        label={t("coachCta")}
        variant="secondary"
        onPress={() => navigation.navigate("Coach")}
        disabled={isOffline}
        fullWidth
      />
      <Text
        variant="meta"
        muted={isOffline || coachRemaining === null}
        style={
          !isOffline && coachRemaining !== null ? styles.coachMetaHighlight : undefined
        }
      >
        {isOffline
          ? t("coachOffline")
          : coachRemaining !== null
            ? t("coach:messagesLeft", { count: coachRemaining })
            : t("coachHint")}
      </Text>

      <Card>
        <TrendMini
          title={t("historyTitle", { defaultValue: "14-day recovery" })}
          points={historyPoints}
          emptyMessage={t("historyEmpty", { defaultValue: "Log data to build history" })}
        />
      </Card>
    </ScreenScroll>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    sectionTitle: { marginBottom: theme.spacing.md },
    coachMetaHighlight: { color: theme.colors.tertiaryOnSurface },
  });
