// React
import { useCallback, useMemo, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { CompositeNavigationProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";
import { ComplementaryChecklist } from "@/today/ComplementaryChecklist";
import { RestConfirm } from "@/today/RestConfirm";
import { RoutineItemRow } from "@/today/RoutineItemRow";
import { WalkForm } from "@/today/WalkForm";

// Utils
import { trackEvent } from "@/analytics/index";
import { runFullSync } from "@/sync/engine";
import {
  upsertComplementaryLog,
  upsertRestLog,
  upsertWalkLog,
} from "@/repositories/routineLogRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";
import type { RoutineForDayResult, RoutineItem } from "@/plan/routineForDay";
import type { LocalTrainingPlan } from "@/domain/types";

type TodayNav = CompositeNavigationProp<
  NativeStackNavigationProp<TodayStackParamList, "TodayHome">,
  BottomTabNavigationProp<MainTabParamList>
>;

type RoutineListProps = {
  routine: RoutineForDayResult;
  logicalDate: string;
  plan: LocalTrainingPlan | null;
  onRefresh: () => void;
};

type ActiveSheet = RoutineItem["kind"] | null;

export const RoutineList = ({ routine, logicalDate, plan, onRefresh }: RoutineListProps) => {
  const { t } = useTranslation("today");
  const navigation = useNavigation<TodayNav>();
  const userId = useSessionStore((state) => state.userId);
  const [sheet, setSheet] = useState<ActiveSheet>(null);
  const [busy, setBusy] = useState(false);
  const walkLevel = plan?.walkLevel ?? 2;

  const openItem = useCallback(
    (item: RoutineItem): void => {
      if (item.status !== "pending") {
        return;
      }
      trackEvent("routine_item_opened", { kind: item.kind });
      if (item.kind === "strength" && item.sessionClientId) {
        navigation.navigate("Exercise", {
          screen: "TrainingSession",
          params: { sessionClientId: item.sessionClientId },
        });
        return;
      }
      if (item.kind === "light_activity") {
        navigation.navigate("Exercise");
        return;
      }
      if (item.kind === "walk") {
        setSheet("walk");
        return;
      }
      if (item.kind === "complementary" || item.kind === "rest") {
        setSheet(item.kind);
      }
    },
    [navigation],
  );

  const closeSheet = (): void => {
    setSheet(null);
  };

  const afterSave = async (): Promise<void> => {
    closeSheet();
    onRefresh();
    try {
      await runFullSync();
    } catch {
      // offline-first: local row is source until sync
    }
  };

  const saveWalk = async (payload: {
    inputMode: "minutes" | "steps";
    minutes?: number;
    steps?: number;
  }): Promise<void> => {
    if (!userId) {
      return;
    }
    setBusy(true);
    try {
      await upsertWalkLog(userId, logicalDate, {
        state: "done",
        inputMode: payload.inputMode,
        minutes: payload.minutes,
        steps: payload.steps,
        levelApplied: walkLevel,
      });
      trackEvent("walk_logged", { input_mode: payload.inputMode });
      trackEvent("routine_item_completed", { kind: "walk", status: "done" });
      await afterSave();
    } finally {
      setBusy(false);
    }
  };

  const skipWalk = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setBusy(true);
    try {
      await upsertWalkLog(userId, logicalDate, { state: "skipped" });
      trackEvent("routine_item_completed", { kind: "walk", status: "skipped" });
      await afterSave();
    } finally {
      setBusy(false);
    }
  };

  const saveComplementary = async (
    state: "done" | "partial" | "skipped",
    items: { exercise_id: string; state: "done" | "skipped" }[],
  ): Promise<void> => {
    if (!userId) {
      return;
    }
    setBusy(true);
    try {
      await upsertComplementaryLog(userId, logicalDate, state, JSON.stringify(items));
      trackEvent("complementary_completed", { state });
      trackEvent("routine_item_completed", {
        kind: "complementary",
        status: state === "done" ? "done" : state === "partial" ? "partial" : "skipped",
      });
      await afterSave();
    } finally {
      setBusy(false);
    }
  };

  const confirmRest = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setBusy(true);
    try {
      await upsertRestLog(userId, logicalDate);
      trackEvent("routine_item_completed", { kind: "rest", status: "rested" });
      await afterSave();
    } finally {
      setBusy(false);
    }
  };

  const sheetTitle = useMemo(() => {
    if (sheet === "walk") {
      return t("routine.walkSheetTitle");
    }
    if (sheet === "complementary") {
      return t("routine.complementarySheetTitle");
    }
    if (sheet === "rest") {
      return t("routine.restSheetTitle");
    }
    return undefined;
  }, [sheet, t]);

  return (
    <Card style={styles.card} testID="today-routine-list">
      <Text variant="h2" accessibilityRole="header">
        {routine.dayClosed ? t("routine.dayClosed") : t("routine.title")}
      </Text>
      {routine.showWeeklyWalkRow ? (
        <Text variant="body" style={styles.weekly}>
          {t("routine.weeklyWalkCount", {
            count: routine.weeklyWalkDays,
            goal: routine.weeklyWalkGoal,
          })}
        </Text>
      ) : null}
      {routine.items.map((item, index) => (
        <RoutineItemRow
          key={item.key}
          item={item}
          divider={index > 0}
          onPress={() => openItem(item)}
        />
      ))}
      <Sheet visible={sheet !== null} onClose={closeSheet} title={sheetTitle}>
        {sheet === "walk" ? (
          <WalkForm levelApplied={walkLevel} busy={busy} onSave={(p) => void saveWalk(p)} onSkip={() => void skipWalk()} />
        ) : null}
        {sheet === "complementary" ? (
          <ComplementaryChecklist busy={busy} onComplete={(s, items) => void saveComplementary(s, items)} />
        ) : null}
        {sheet === "rest" ? <RestConfirm busy={busy} onConfirm={() => void confirmRest()} /> : null}
      </Sheet>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { padding: 0, overflow: "hidden", marginBottom: 16 },
  weekly: { paddingHorizontal: 16, paddingBottom: 8 },
});