// React
import { useEffect, useMemo, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { offsetIsoDate } from "@/db/database";
import { DEFAULT_SLEEP_HOURS } from "@/domain/types";
import { getActiveUser } from "@/repositories/userRepository";
import { getSleepLogsRange } from "@/repositories/sleepRepository";
import { getNutritionCheckinsRange } from "@/repositories/checkinRepository";
import { getWorkoutLogsRange } from "@/repositories/workoutRepository";
import { getBodyWeightLogsRange } from "@/repositories/bodyWeightRepository";
import { useFlag } from "@/flags/useFlag";
import { computeAnchors } from "@/nutrition/computeAnchors";
import { loadFoodProfileContext } from "@/nutrition/foodProfile";
import { summarizeWeightTrend } from "@/nutrition/weightTrend";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { LocalPlanSession, WorkoutLog } from "@/domain/types";

type WeekProgress = {
  weekIndex: number;
  mesocycleWeeks: number;
  done: number;
  total: number;
  sessions: LocalPlanSession[];
};

type TodayAccumulatedProps = {
  logicalDate: string;
  weekProgress: WeekProgress | null;
  logsBySession: Record<string, WorkoutLog>;
};

const MIN_DAYS_FOR_SUMMARY = 3;

const computeLoadTrend = (logs: WorkoutLog[]): "up" | "down" | "flat" => {
  const recent = logs.slice(-3);
  const prior = logs.slice(-6, -3);
  const sum = (items: WorkoutLog[]): number =>
    items.reduce((acc, item) => acc + item.durationMin * item.rpe, 0);
  const recentLoad = sum(recent);
  const priorLoad = sum(prior);
  if (recentLoad > priorLoad * 1.1) {
    return "up";
  }
  if (recentLoad < priorLoad * 0.9) {
    return "down";
  }
  return "flat";
};

export const TodayAccumulatedSection = ({
  logicalDate,
  weekProgress,
  logsBySession,
}: TodayAccumulatedProps) => {
  const { t } = useTranslation(["today", "plan"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const userId = useSessionStore((state) => state.userId);
  const foodAnchors = useFlag("v3_food_setup");
  const [sleepAvg, setSleepAvg] = useState<number | null>(null);
  const [baseline, setBaseline] = useState(8);
  const [foodDays, setFoodDays] = useState(0);
  const [loadTrend, setLoadTrend] = useState<"up" | "down" | "flat" | null>(null);
  const [logDays, setLogDays] = useState(0);
  const [weightTrendCopy, setWeightTrendCopy] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const from = offsetIsoDate(logicalDate, -6);
      const user = await getActiveUser();
      setBaseline(user?.targetSleepHours ?? DEFAULT_SLEEP_HOURS);
      const [sleepLogs, nutrition, workouts] = await Promise.all([
        getSleepLogsRange(userId, from, logicalDate),
        getNutritionCheckinsRange(userId, from, logicalDate),
        getWorkoutLogsRange(userId, from, logicalDate),
      ]);
      const days = new Set([
        ...sleepLogs.map((row) => row.date),
        ...nutrition.map((row) => row.date),
        ...workouts.map((row) => row.date),
      ]);
      setLogDays(days.size);
      if (sleepLogs.length > 0) {
        const avg = sleepLogs.reduce((acc, row) => acc + row.hours, 0) / sleepLogs.length;
        setSleepAvg(Math.round(avg * 10) / 10);
      } else {
        setSleepAvg(null);
      }
      setFoodDays(nutrition.filter((row) => row.adherence >= 3).length);
      setLoadTrend(workouts.length >= MIN_DAYS_FOR_SUMMARY ? computeLoadTrend(workouts) : null);

      if (!foodAnchors) {
        setWeightTrendCopy(null);
        return;
      }
      const foodCtx = await loadFoodProfileContext(userId);
      if (!foodCtx.weightTrackingEnabled || !foodCtx.profile) {
        setWeightTrendCopy(null);
        return;
      }
      const anchors = computeAnchors({
        profile: foodCtx.profile,
        effectiveScreeningStatus: foodCtx.effectiveScreeningStatus,
        obstetricFlag: foodCtx.obstetricFlag,
      });
      const weights = await getBodyWeightLogsRange(userId, offsetIsoDate(logicalDate, -21), logicalDate);
      const summary = summarizeWeightTrend(
        weights,
        logicalDate,
        anchors.weight_rate.enabled ? anchors.weight_rate.pct_min : null,
        anchors.weight_rate.enabled ? anchors.weight_rate.pct_max : null,
      );
      if (summary.ready && summary.changePct !== null) {
        setWeightTrendCopy(
          t("today:weightTrendReady", {
            change: summary.changePct.toFixed(2),
            min: summary.targetPctMin ?? 0,
            max: summary.targetPctMax ?? 0,
          }),
        );
      } else {
        setWeightTrendCopy(null);
      }
    })().catch(() => undefined);
  }, [userId, logicalDate, foodAnchors, t]);

  const summaryReady = logDays >= MIN_DAYS_FOR_SUMMARY;

  return (
    <View style={styles.wrap}>
      {weekProgress ? (
        <Card>
          <Text variant="labelLg" accessibilityRole="header">
            {t("planProgressTitle")}
          </Text>
          <Text muted>
            {weekProgress.total > 0
              ? t("planProgressLine", {
                  week: weekProgress.weekIndex,
                  totalWeeks: weekProgress.mesocycleWeeks,
                  done: weekProgress.done,
                  total: weekProgress.total,
                })
              : t("planProgressEmpty")}
          </Text>
          <View style={styles.dots} accessibilityRole="list">
            {weekProgress.sessions.map((session) => {
              const log = logsBySession[session.clientId];
              const sessionName = t(session.nameKey, { ns: "plan" });
              const icon = log
                ? log.outcome === "skipped"
                  ? AppIcons.minus
                  : log.outcome === "adjusted"
                    ? AppIcons.syncRetry
                    : AppIcons.check
                : AppIcons.plus;
              const statusKey = !log
                ? "sessionDotUpcoming"
                : log.outcome === "skipped"
                  ? "sessionDotSkipped"
                  : log.outcome === "adjusted"
                    ? "sessionDotAdjusted"
                    : "sessionDotDone";
              return (
                <Icon
                  key={session.clientId}
                  icon={icon}
                  size={18}
                  color={theme.colors.foregroundMuted}
                  accessibilityLabel={`${sessionName}. ${t(statusKey)}`}
                />
              );
            })}
          </View>
        </Card>
      ) : null}

      <Card>
        <Text variant="labelLg" accessibilityRole="header">
          {t("pillarSummaryTitle")}
        </Text>
        {summaryReady ? (
          <View style={styles.pillars}>
            <Text variant="meta">
              {sleepAvg !== null
                ? t("pillarSleep", { avg: sleepAvg, baseline })
                : t("pillarSleepEmpty")}
            </Text>
            <Text variant="meta">
              {loadTrend
                ? t(`pillarTraining_${loadTrend}`)
                : t("pillarTrainingEmpty")}
            </Text>
            <Text variant="meta">{t("pillarFood", { days: foodDays })}</Text>
          </View>
        ) : (
          <Text muted>{t("pillarSummaryEmpty")}</Text>
        )}
      </Card>

      <Card>
        <Text variant="labelLg" accessibilityRole="header">
          {t("weightTrendTitle")}
        </Text>
        <Text muted>
          {foodAnchors && weightTrendCopy ? weightTrendCopy : t("weightTrendEmpty")}
        </Text>
      </Card>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    dots: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, marginTop: theme.spacing.sm },
    pillars: { gap: theme.spacing.xs, marginTop: theme.spacing.xs },
  });
