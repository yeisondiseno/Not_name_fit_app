// React
import { useCallback, useMemo, useState, useEffect } from "react";
// Libraries
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { BandPill } from "@/ui/BandPill";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { ProposalCard } from "@/training/ProposalCard";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { AppIcons } from "@/ui/icons";

// Hooks
import { usePendingProposal } from "@/hooks/usePendingProposal";
import { exercisesOf, useTrainingHome } from "@/hooks/useTrainingHome";
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { useFlag } from "@/flags/useFlag";
import { strengthLocked, resolvedTrainingSetupRoute } from "@/setup/gates";
import { getCurrentScreening } from "@/screening/screeningStore";
import { useSessionStore } from "@/stores/appStores";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { adjustSession } from "@/plan/adjustSession";
import { submitProposalDecision } from "@/plan/proposalService";
import { getActivePainAreaIds } from "@/pain/painStore";
import { nextFreeDay } from "@/plan/persist";
import { EFFORT_RPE, logPlanSession } from "@/plan/sessionLog";
import { movePlanSession } from "@/repositories/planSessionRepository";
import { getActiveUser } from "@/repositories/userRepository";
import { isOnTrainingSetupScreen } from "@/navigation/trainingSetupNav";

// Types
import type { TrainingStackParamList } from "@/navigation/types";
import type { LocalPlanSession } from "@/domain/types";

export const TrainingHomeScreen = () => {
  const { t, i18n } = useTranslation(["training", "plan", "today", "common"]);
  const navigation = useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const [tick, setTick] = useState(0);
  const [painAreas, setPainAreas] = useState<string[]>([]);
  const home = useTrainingHome(locale, tick);
  const { run, loading } = useLogAction();
  const coachProposals = useFlag("v3_mesocycle_closing");
  const v3TrainingSetup = useFlag("v3_training_setup");
  const { proposal, reload: reloadProposal } = usePendingProposal(home.userId, tick);
  const [decisionBusy, setDecisionBusy] = useState(false);

  const handleProposalDecision = async (decision: "accept" | "dismiss"): Promise<void> => {
    if (!home.userId || !proposal) {
      return;
    }
    setDecisionBusy(true);
    try {
      await submitProposalDecision(home.userId, proposal.id, decision);
      await reloadProposal();
      setTick((value) => value + 1);
    } finally {
      setDecisionBusy(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setTick((value) => value + 1);
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      if (!v3TrainingSetup) {
        return;
      }
      let cancelled = false;
      void (async () => {
        const session = useSessionStore.getState();
        const screening = await getCurrentScreening();
        const profile = await readCachedProfile();
        if (cancelled) {
          return;
        }
        const user = await getActiveUser();
        if (cancelled) {
          return;
        }
        const trainingSetupStep = user?.trainingSetupStep ?? session.trainingSetupStep ?? 0;
        const input = {
          v3TrainingSetup: true,
          onboardingVariant: session.onboardingVariant,
          onboardingComplete: session.onboardingComplete,
          trainingSetupCompletedAt: session.trainingSetupCompletedAt,
          trainingSetupStep,
          healthCheckAnswered: screening !== null,
          goalSet: trainingSetupStep >= 2 || Boolean(profile.goal),
          accountState: session.accountState,
        };
        if (!strengthLocked(input)) {
          return;
        }
        if (isOnTrainingSetupScreen(navigation.getState())) {
          return;
        }
        const route = resolvedTrainingSetupRoute(input, profile.training_place ?? null);
        navigation.navigate("TrainingSetup", { screen: route });
      })();
      return () => {
        cancelled = true;
      };
    }, [navigation, v3TrainingSetup]),
  );

  useEffect(() => {
    if (!home.userId) {
      setPainAreas([]);
      return;
    }
    void getActivePainAreaIds(home.userId).then(setPainAreas).catch(() => setPainAreas([]));
  }, [home.userId, tick]);

  const limited = home.accountState === "active_limited";
  const strengthToday = home.todaySessions.find((session) => session.kind !== "recurring_block");
  const recurringToday = home.todaySessions.filter((session) => session.kind === "recurring_block");
  const band = home.recovery?.band ?? "green";
  const confidence = home.recovery?.confidence ?? "low";
  const adjusted = useMemo(() => {
    if (!strengthToday) {
      return null;
    }
    const session = {
      day_index: strengthToday.dayIndex,
      weekday: strengthToday.weekday,
      kind: strengthToday.kind,
      name_key: strengthToday.nameKey,
      planned_minutes: strengthToday.plannedMinutes,
      recurring_activity_kind: null,
      exercises: exercisesOf(strengthToday),
    };
    return adjustSession(session, band, confidence, painAreas);
  }, [strengthToday, band, confidence, painAreas]);

  const occupied = home.weekSessions.map((session) => session.scheduledOn);
  const freeDay = nextFreeDay(occupied, home.date);
  const loggedToday = strengthToday ? Boolean(home.logsBySession[strengthToday.clientId]) : false;

  const handleRecurring = async (session: LocalPlanSession): Promise<void> => {
    if (!home.userId || home.logsBySession[session.clientId]) {
      return;
    }
    await run(async () => {
      await logPlanSession({
        userId: home.userId!,
        date: home.date,
        kind: "recurring_block",
        durationMin: session.plannedMinutes,
        rpe: EFFORT_RPE.moderate ?? 5,
        planSessionClientId: session.clientId,
        outcome: "done",
        bandApplied: band,
      });
    });
    await home.reload();
  };

  const handleSkipMissed = async (session: LocalPlanSession): Promise<void> => {
    if (!home.userId) {
      return;
    }
    await run(
      async () => {
        await logPlanSession({
          userId: home.userId!,
          date: session.scheduledOn,
          kind: session.kind,
          durationMin: session.plannedMinutes,
          rpe: 1,
          planSessionClientId: session.clientId,
          outcome: "skipped",
          bandApplied: band,
        });
      },
      { successMessage: t("skippedSaved") },
    );
    await home.reload();
  };

  const handleMoveMissed = async (session: LocalPlanSession): Promise<void> => {
    if (!home.userId || !freeDay) {
      return;
    }
    const [y, m, d] = freeDay.split("-").map(Number);
    const weekday = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).getDay();
    const iso = weekday === 0 ? 7 : weekday;
    await movePlanSession(home.userId, session.clientId, freeDay, iso);
    await home.reload();
  };

  const copyKey = adjusted?.copy_key;
  const weekIndex = strengthToday?.weekIndex ?? home.weekSessions[0]?.weekIndex ?? 1;

  return (
    <ScreenScroll>
      <Stack>
        {limited ? (
          <Card>
            <Stack gap="md">
              <Text variant="h2" accessibilityRole="header">
                {t("lightTitle")}
              </Text>
              <Text muted>{t("lightBody")}</Text>
            </Stack>
          </Card>
        ) : strengthToday && adjusted ? (
          <Card>
            <Stack gap="md">
              <BandPill band={band} label={t(`today:band_${band}`)} />
              <Text variant="h2" accessibilityRole="header">
                {t(strengthToday.nameKey, { ns: "plan" })}
              </Text>
              <Text muted>{`${adjusted.session.planned_minutes} min`}</Text>
              {copyKey ? (
                <>
                  <Text>{t(copyKey.replace("training.", ""), adjusted.copy_params)}</Text>
                  <Button
                    label={t("why")}
                    accessibilityLabel={t("whyTitle")}
                    accessibilityHint={t("openSession")}
                    variant="ghost"
                    onPress={() => navigation.navigate("TrainingSession", { sessionClientId: strengthToday.clientId })}
                  />
                </>
              ) : null}
              <Button
                label={loggedToday ? t("weekStatusLogged") : t("openSession")}
                accessibilityLabel={`${loggedToday ? t("weekStatusLogged") : t("openSession")}, ${t(strengthToday.nameKey, { ns: "plan" })}`}
                onPress={() =>
                  navigation.navigate("TrainingSession", { sessionClientId: strengthToday.clientId })
                }
                fullWidth
                disabled={loggedToday}
                keepAccessible
              />
            </Stack>
          </Card>
        ) : (
          <Card>
            <Stack gap="md">
              <Text variant="h2" accessibilityRole="header">
                {t("restDay")}
              </Text>
              <Text muted>{t("restBody")}</Text>
            </Stack>
          </Card>
        )}

        {recurringToday.map((session) => (
          <Button
            key={session.clientId}
            label={t("logRecurring", { name: t(session.nameKey, { ns: "plan" }) })}
            variant="secondary"
            onPress={() => void handleRecurring(session)}
            loading={loading}
            disabled={Boolean(home.logsBySession[session.clientId])}
            keepAccessible
            fullWidth
          />
        ))}

        {home.missed.map((session) => (
          <Card key={session.clientId}>
            <Stack gap="md">
              <Text variant="h3" accessibilityRole="header">
                {t(session.nameKey, { ns: "plan" })}
              </Text>
              <Text muted>
                {t("missedBody", { name: t("missedTitle"), date: session.scheduledOn })}
              </Text>
              {freeDay ? (
                <Button
                  label={t("moveTo", { date: freeDay })}
                  accessibilityLabel={`${t("moveTo", { date: freeDay })}, ${t(session.nameKey, { ns: "plan" })}`}
                  onPress={() => void handleMoveMissed(session)}
                  fullWidth
                />
              ) : null}
              <Button
                label={t("skipNeutral")}
                accessibilityLabel={`${t("skipNeutral")}, ${t(session.nameKey, { ns: "plan" })}`}
                accessibilityHint={t("skipHint")}
                variant="secondary"
                onPress={() => void handleSkipMissed(session)}
                fullWidth
              />
            </Stack>
          </Card>
        ))}

        {coachProposals && proposal ? (
          <ProposalCard
            proposal={proposal}
            busy={decisionBusy}
            onAccept={() => void handleProposalDecision("accept")}
            onDismiss={() => void handleProposalDecision("dismiss")}
          />
        ) : null}

        <Card>
          <ListRow
            icon={AppIcons.calendar}
            title={t("weekTitle")}
            supporting={t("mesocycle", { week: weekIndex, total: home.plan?.mesocycleWeeks ?? 0 })}
            onPress={() => navigation.navigate("TrainingWeek")}
            testID="training-week"
          />
          <ListRow
            icon={AppIcons.exercise}
            title={t("planTitle")}
            supporting={home.plan ? t("mesocycle", { week: weekIndex, total: home.plan.mesocycleWeeks }) : t("noPlan")}
            onPress={() => navigation.navigate("TrainingPlan")}
            divider
            testID="training-plan"
          />
          <ListRow
            icon={AppIcons.check}
            title={t("historyTitle")}
            supporting={home.hasExerciseDetail ? undefined : t("progressHint")}
            onPress={() => navigation.navigate("TrainingHistory")}
            divider
            testID="training-history"
          />
          <ListRow
            icon={AppIcons.coach}
            title={t("proposalsTitle")}
            supporting={
              coachProposals && proposal ? t("proposalPendingHint") : t("proposalsEmpty")
            }
            disabled={!coachProposals || !proposal}
            onPress={() => undefined}
            divider
            testID="training-proposals"
          />
          <ListRow
            icon={AppIcons.plus}
            title={t("logAnother")}
            divider
            testID="training-log-another"
            onPress={() => navigation.navigate("TrainingLogAnother")}
          />
        </Card>
      </Stack>
    </ScreenScroll>
  );
};
