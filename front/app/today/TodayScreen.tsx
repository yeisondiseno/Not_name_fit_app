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
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { RecoveryIndexCard } from "@/ui/RecoveryIndexCard";
import { TrendMini } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useTodaySummary } from "@/hooks/useTodaySummary";

// Utils
import { trackEvent } from "@/analytics/index";
import { fetchCoachMessages } from "@/api/coachApi";
import { todayIsoDate } from "@/db/database";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { useFlag } from "@/flags/useFlag";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";

type TodayNav = CompositeNavigationProp<
  NativeStackNavigationProp<TodayStackParamList, "TodayHome">,
  BottomTabNavigationProp<MainTabParamList>
>;

export const TodayScreen = () => {
  const { t, i18n } = useTranslation(["today", "coach", "common", "exercise", "nutrition", "onboarding"]);
  const guided = useFlag("slice_b_guided_plan");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const navigation = useNavigation<TodayNav>();
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const { isOffline } = useNetworkStatus();
  const [refreshKey, setRefreshKey] = useState(0);
  const [coachRemaining, setCoachRemaining] = useState<number | null>(null);
  const date = todayIsoDate();
  const { data: score, loading, refresh } = useRecoveryIndex(userId, date, locale, refreshKey);
  const { goal, checkin, sleep, workout, nutrition, history } = useTodaySummary(userId, date, refreshKey);

  useFocusEffect(
    useCallback(() => {
      trackEvent("index_viewed");
      setRefreshKey((value) => value + 1);
      refresh();
    }, [refresh]),
  );

  // External system: coach quota lives on the server.
  useEffect(() => {
    if (isOffline) {
      return;
    }
    void fetchCoachMessages(locale)
      .then((data) => setCoachRemaining(data.messages_remaining))
      .catch(() => setCoachRemaining(null));
  }, [isOffline, locale, refreshKey]);

  const doneCount = [checkin, sleep, workout, nutrition].filter(Boolean).length;
  const goalLabel = goal ? t(`onboarding:goal_${goal}`) : null;
  const coachSupporting = isOffline
    ? t("coachOffline")
    : coachRemaining !== null
      ? t("coach:messagesLeft", { count: coachRemaining })
      : t("coachHint");

  return (
    <ScreenScroll>
      <RecoveryIndexCard score={score} loading={loading} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text variant="h3" accessibilityRole="header">
            {t("dayTitle")}
          </Text>
          <Text variant="meta" muted>
            {t("dayProgress", { done: doneCount, total: 4 })}
          </Text>
        </View>
        {goalLabel ? (
          <Text variant="meta" muted>
            {t("goalLine", { goal: goalLabel })}
          </Text>
        ) : null}
        <Card style={styles.list}>
          <ListRow
            icon={AppIcons.checkin}
            title={t("checkinCta")}
            supporting={checkin ? t("checkinDone") : t("checkinPrompt")}
            done={Boolean(checkin)}
            emphasized={!checkin}
            onPress={() => navigation.navigate("CheckIn")}
            testID="today-checkin-cta"
          />
          <ListRow
            icon={AppIcons.sleep}
            title={t("sleepShortcut")}
            supporting={
              sleep ? t("sleepDone", { hours: sleep.hours, quality: sleep.quality }) : t("pending")
            }
            done={Boolean(sleep)}
            onPress={() => navigation.navigate("Sleep")}
            divider
            testID="today-row-sleep"
          />
          <ListRow
            icon={AppIcons.exercise}
            title={guided ? t("trainingShortcut") : t("exerciseShortcut")}
            supporting={
              workout
                ? t("exerciseDone", {
                    type: t(`exercise:type_${workout.type}`),
                    minutes: workout.durationMin,
                    rpe: workout.rpe,
                  })
                : t("exercisePending")
            }
            done={Boolean(workout)}
            onPress={() => navigation.navigate("Exercise")}
            divider
            testID="today-row-exercise"
          />
          <ListRow
            icon={AppIcons.nutrition}
            title={t("nutritionShortcut")}
            supporting={
              nutrition ? t(`nutrition:adherence${nutrition.adherence}`) : t("pending")
            }
            done={Boolean(nutrition)}
            onPress={() => navigation.navigate("Nutrition")}
            divider
            testID="today-row-nutrition"
          />
        </Card>
      </View>

      <Card style={styles.list}>
        <ListRow
          icon={AppIcons.coach}
          title={t("coachCta")}
          supporting={coachSupporting}
          disabled={isOffline}
          onPress={() => navigation.navigate("Coach")}
          testID="today-coach"
        />
      </Card>

      <Card>
        <TrendMini
          title={t("historyTitle")}
          points={history}
          emptyMessage={t("historyEmpty")}
        />
      </Card>
    </ScreenScroll>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    section: { gap: theme.spacing.sm },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: theme.spacing.md,
      marginTop: theme.spacing.sm,
    },
    list: { padding: 0, overflow: "hidden" },
  });
