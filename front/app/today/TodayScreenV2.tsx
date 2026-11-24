// React
import { useCallback, useEffect, useState } from "react";
// React Native
import { StyleSheet } from "react-native";
// Libraries
import { useFocusEffect, useIsFocused, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { CompositeNavigationProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { RecoveryIndexCard } from "@/ui/RecoveryIndexCard";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { AppIcons } from "@/ui/icons";
import { NextActionCard } from "@/today/NextActionCard";
import { RoutineList } from "@/today/RoutineList";
import { TodayAccumulatedSection } from "@/today/TodayAccumulatedSection";
import { TodaySessionCard } from "@/today/TodaySessionCard";
import { TodaySetupSection } from "@/today/TodaySetupSection";

// Hooks
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { usePendingProposal } from "@/hooks/usePendingProposal";
import { useTodayNextAction } from "@/hooks/useTodayNextAction";
import { useTodayRoutine } from "@/hooks/useTodayRoutine";

// Components
import { ProposalCard } from "@/training/ProposalCard";

// Utils
import { trackEvent } from "@/analytics/index";
import { fetchCoachMessages } from "@/api/coachApi";
import { useFlag } from "@/flags/useFlag";
import { submitProposalDecision } from "@/plan/proposalService";
import { todayIsoDate } from "@/db/database";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

// Types
import type { MainTabParamList, TodayStackParamList } from "@/navigation/types";
import type { NextActionId } from "@/today/nextAction.types";

type TodayNav = CompositeNavigationProp<
  NativeStackNavigationProp<TodayStackParamList, "TodayHome">,
  BottomTabNavigationProp<MainTabParamList>
>;

export const TodayScreenV2 = () => {
  const focused = useIsFocused();
  if (!focused) {
    return null;
  }
  return <TodayScreenFocused />;
};

const TodayScreenFocused = () => {
  const { t, i18n } = useTranslation(["today", "coach"]);
  const navigation = useNavigation<TodayNav>();
  const userId = useSessionStore((state) => state.userId);
  const accountState = useSessionStore((state) => state.accountState);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const { isOffline } = useNetworkStatus();
  const [refreshKey, setRefreshKey] = useState(0);
  const [coachRemaining, setCoachRemaining] = useState<number | null>(null);
  const date = todayIsoDate();
  const { data: score, loading, refresh } = useRecoveryIndex(userId, date, locale, refreshKey);
  const { nextAction, home, todaySession, adjusted, weekProgress, logicalDate, reload } =
    useTodayNextAction(locale, refreshKey);
  const coachProposals = useFlag("v3_mesocycle_closing");
  const v3Routine = useFlag("v3_today_routine");
  const { routine, plan, reload: reloadRoutine } = useTodayRoutine(locale, refreshKey);
  const { proposal, reload: reloadProposal } = usePendingProposal(userId, refreshKey);
  const [decisionBusy, setDecisionBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      trackEvent("index_viewed");
      trackEvent("next_action_shown", { actionId: nextAction.actionId });
      setRefreshKey((value) => value + 1);
      refresh();
      void reload();
      void reloadRoutine();
    }, [refresh, reload, reloadRoutine]),
  );

  useEffect(() => {
    if (isOffline) {
      return;
    }
    void fetchCoachMessages(locale)
      .then((data) => setCoachRemaining(data.messages_remaining))
      .catch(() => setCoachRemaining(null));
  }, [isOffline, locale, refreshKey]);

  const coachSupporting = isOffline
    ? t("coachOffline")
    : coachRemaining !== null
      ? t("coach:messagesLeft", { count: coachRemaining })
      : t("coachHint");

  const handleProposalDecision = async (decision: "accept" | "dismiss"): Promise<void> => {
    if (!userId || !proposal) {
      return;
    }
    setDecisionBusy(true);
    try {
      await submitProposalDecision(userId, proposal.id, decision);
      await reloadProposal();
      setRefreshKey((value) => value + 1);
    } finally {
      setDecisionBusy(false);
    }
  };

  const limited = accountState === "active_limited";
  const band = home.recovery?.band ?? "green";
  const lowConfidence = home.recovery?.confidence === "low";

  const navigateForAction = useCallback(
    (actionId: NextActionId): void => {
      const handlers: Partial<Record<NextActionId, () => void>> = {
        log_sleep: () =>
          navigation.navigate("Sleep", { openLog: true, openCheckInAfterSleep: true }),
        check_in: () => navigation.navigate("CheckIn"),
        start_session: () => {
          if (!todaySession) {
            navigation.navigate("Exercise");
            return;
          }
          navigation.navigate("Exercise", {
            screen: "TrainingSession",
            params: { sessionClientId: todaySession.clientId },
          });
        },
        recovery_or_rest: () => {
          if (todaySession) {
            navigation.navigate("Exercise", {
              screen: "TrainingSession",
              params: { sessionClientId: todaySession.clientId },
            });
            return;
          }
          navigation.navigate("Exercise");
        },
        light_activity: () => navigation.navigate("Exercise"),
        log_food: () => navigation.navigate("Nutrition"),
      };
      handlers[actionId]?.();
    },
    [navigation, todaySession],
  );

  return (
    <ScreenScroll showSyncBanner={false}>
      {v3Routine && routine.items.length > 0 ? (
        <RoutineList
          routine={routine}
          logicalDate={logicalDate}
          plan={plan}
          onRefresh={() => {
            setRefreshKey((value) => value + 1);
          }}
        />
      ) : (
        <NextActionCard
          actionId={nextAction.actionId}
          params={nextAction.params}
          showPrimary
          onPrimary={() => navigateForAction(nextAction.actionId)}
        />
      )}

      <RecoveryIndexCard score={score} loading={loading} />

      <TodaySetupSection />

      <TodaySessionCard
        session={todaySession}
        adjusted={adjusted}
        band={band}
        lowConfidence={lowConfidence}
        limited={limited}
      />

      <TodayAccumulatedSection
        logicalDate={logicalDate}
        weekProgress={weekProgress}
        logsBySession={home.logsBySession}
      />

      {coachProposals && proposal ? (
        <ProposalCard
          proposal={proposal}
          busy={decisionBusy}
          onAccept={() => void handleProposalDecision("accept")}
          onDismiss={() => void handleProposalDecision("dismiss")}
        />
      ) : null}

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
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  list: { padding: 0, overflow: "hidden" },
});
