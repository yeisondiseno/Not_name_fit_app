// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import * as Crypto from "expo-crypto";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";
import { WeekdayChips } from "@/ui/WeekdayChips";

// Utils
import { isoNow, todayIsoDate } from "@/db/database";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { generatePlan } from "@/plan/generatePlan";
import { persistGeneratedPlan } from "@/plan/persist";
import { summaryFromGeneratedPlan, defaultWeekdaysFor } from "@/plan/summary";
import { inventoryFeasibility } from "@/inventory/feasibility";
import { bundledPlanTemplatesV2 } from "@/plan/templates";
import { getCurrentScreening } from "@/screening/screeningStore";
import { getLocalInventory } from "@/repositories/inventoryRepository";
import { persistTrainingSetupWrite } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_REVEAL } from "@/setup/trainingSteps";
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { TrainingStackParamList } from "@/navigation/types";

export const TrainingSetupRevealScreen = () => {
  const { t } = useTranslation(["onboarding", "common", "plan"]);
  const navigation = useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [limited, setLimited] = useState(false);
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof readCachedProfile>>>({});

  useEffect(() => {
    trackEvent("plan_revealed");
    void (async () => {
      const cached = await readCachedProfile();
      const screening = await getCurrentScreening();
      const user = await getActiveUser();
      const accountLimited = useSessionStore.getState().accountState === "active_limited";
      const days = cached.days_per_week ?? 3;
      setProfile(cached);
      setDaysPerWeek(days);
      setLimited(
        screening?.effective_status === "limited" ||
          user?.accountState === "active_limited" ||
          accountLimited,
      );
      setWeekdays(cached.training_weekdays ?? defaultWeekdaysFor(days));
    })();
  }, []);

  const equipment = profile.equipment ?? "full_gym";
  const trainingPlace = profile.training_place ?? (equipment === "full_gym" ? "gym" : "home");

  useEffect(() => {
    if (limited || daysPerWeek < 2) {
      return;
    }
    void (async () => {
      const asked = Math.min(4, Math.max(2, daysPerWeek)) as 2 | 3 | 4;
      let offered = asked;
      let lowStimulus = false;
      if (trainingPlace === "gym" || equipment === "full_gym") {
        offered = asked;
      } else {
        const user = await getActiveUser();
        const inv = user ? await getLocalInventory(user.id) : null;
        const items = (inv?.items ?? {}) as Record<string, unknown>;
        const feas = inventoryFeasibility("home", null, items, asked);
        const maxOffered = feas.offered_days.length > 0 ? Math.max(...feas.offered_days) : 2;
        offered = Math.min(asked, Math.max(2, maxOffered)) as 2 | 3 | 4;
        lowStimulus = feas.low_stimulus;
      }
      trackEvent("plan_days_offered", {
        days_asked: asked,
        days_offered: offered,
        low_stimulus: lowStimulus,
      });
    })();
  }, [daysPerWeek, equipment, limited, trainingPlace]);

  const summary = useMemo(() => {
    if (!profile.goal || !profile.training_experience) {
      return null;
    }
    const generated = generatePlan(
      {
        goal: profile.goal,
        training_status: profile.training_experience,
        days_per_week: daysPerWeek,
        session_minutes: profile.session_minutes ?? 60,
        equipment,
        training_weekdays: weekdays,
        recurring_activities: [],
        effective_screening_status: limited ? "limited" : "cleared",
      },
      bundledPlanTemplatesV2,
    );
    return summaryFromGeneratedPlan(generated, equipment, limited);
  }, [daysPerWeek, equipment, limited, profile, weekdays]);

  const weekdaysOk = limited || weekdays.length === daysPerWeek;

  const onContinue = async (): Promise<void> => {
    if (!weekdaysOk) {
      return;
    }
    setLoading(true);
    const completedAt = isoNow();
    const planClientId = Crypto.randomUUID();
    const user = await getActiveUser();
    if (!limited && user && profile.goal && profile.training_experience) {
      const inputs = {
        goal: profile.goal,
        training_status: profile.training_experience,
        days_per_week: daysPerWeek,
        session_minutes: profile.session_minutes ?? 60,
        equipment,
        training_weekdays: weekdays,
        recurring_activities: [],
        effective_screening_status: "cleared" as const,
        starts_on: todayIsoDate(),
      };
      const generated = generatePlan(inputs, bundledPlanTemplatesV2);
      await persistGeneratedPlan(user.id, inputs, generated);
    }
    await persistTrainingSetupWrite({
      op: "setup_complete_training",
      payload: {
        training_weekdays: limited ? undefined : weekdays,
        client_completed_at: completedAt,
        plan_client_id: planClientId,
      },
      step: TRAINING_STEP_REVEAL,
      trainingSetupCompletedAt: completedAt,
      accountState: limited ? "active_limited" : "active",
      profilePatch: { training_weekdays: weekdays },
    });
    trackEvent("setup_completed", { block: "training" });
    navigation.navigate("TrainingHome");
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("revealTitle")}
      continueLabel={t("revealStart")}
      continueTestID="training-reveal-start"
      onContinue={() => void onContinue()}
      continueDisabled={!weekdaysOk || !summary}
      continueHint={!limited && !weekdaysOk ? t("continueHintWeekdays") : undefined}
      loading={loading}
    >
      {summary ? (
        <Card>
          <Text variant="h2">{t(summary.planNameKey, { ns: "plan" })}</Text>
          <Text>{t(summary.whyKey, { ns: "plan" })}</Text>
        </Card>
      ) : null}
      {!limited ? (
        <WeekdayChips
          selected={weekdays}
          onChange={setWeekdays}
          maxSelected={daysPerWeek}
          labels={[1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekday.${day}`))}
          a11yLabels={[1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekdayName.${day}`))}
          testID="training-reveal-weekday"
        />
      ) : (
        <Text>{t("healthCheckReferral")}</Text>
      )}
    </OnboardingScaffold>
  );
};