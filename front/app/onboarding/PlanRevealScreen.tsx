// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";
import { WeekdayChips } from "@/ui/WeekdayChips";

// Utils
import { isoNow, todayIsoDate } from "@/db/database";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_REVEAL } from "@/onboarding/screens";
import { generatePlan } from "@/plan/generatePlan";
import { persistGeneratedPlan } from "@/plan/persist";
import { buildPlanSummary, defaultWeekdaysFor, summaryFromGeneratedPlan } from "@/plan/summary";
import { getCurrentScreening } from "@/screening/screeningStore";
import { getActiveUser } from "@/repositories/userRepository";
import { getFlag } from "@/flags/flags";
import { trackEvent } from "@/analytics/events";
import { DEFAULT_TRAINING_DAYS } from "@/domain/types";
import type { RecurringPlanInput } from "@/plan/types";

export const PlanRevealScreen = () => {
  const { t } = useTranslation(["onboarding", "common", "plan"]);
  const { variant, screens } = useOnboardingState();
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [limited, setLimited] = useState(false);
  const [daysPerWeek, setDaysPerWeek] = useState(DEFAULT_TRAINING_DAYS);
  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [summaryReady, setSummaryReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof readCachedProfile>>>({});

  useEffect(() => {
    trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_REVEAL, variant });
    void (async () => {
      const cached = await readCachedProfile();
      const screening = await getCurrentScreening();
      const days = cached.days_per_week ?? DEFAULT_TRAINING_DAYS;
      setProfile(cached);
      setDaysPerWeek(days);
      setSessionMinutes(cached.session_minutes ?? 60);
      setLimited(screening?.effective_status === "limited");
      setWeekdays(cached.training_weekdays ?? defaultWeekdaysFor(days));
      setSummaryReady(true);
    })();
  }, [variant]);

  const recurringActivities = (
    profile as { recurring_activities?: RecurringPlanInput[] }
  ).recurring_activities ?? [];

  const summary = useMemo(() => {
    if (!summaryReady) {
      return null;
    }
    if (
      getFlag("slice_b_guided_plan") &&
      profile.goal &&
      profile.training_experience &&
      profile.equipment
    ) {
      const generated = generatePlan({
        goal: profile.goal,
        training_status: profile.training_experience,
        days_per_week: daysPerWeek,
        session_minutes: sessionMinutes,
        equipment: profile.equipment,
        training_weekdays: weekdays,
        recurring_activities: recurringActivities,
        effective_screening_status: limited ? "limited" : "cleared",
      });
      return summaryFromGeneratedPlan(generated, profile.equipment, limited);
    }
    return buildPlanSummary({
      goal: profile.goal ?? null,
      experience: profile.training_experience ?? null,
      daysPerWeek,
      sessionMinutes,
      equipment: profile.equipment ?? null,
      weekdays,
      limited,
    });
  }, [daysPerWeek, limited, profile, recurringActivities, sessionMinutes, summaryReady, weekdays]);

  const progress = progressForScreen(SCREEN_REVEAL, screens);
  const weekdayLabels = [1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekday.${day}`));
  const weekdayA11yLabels = [1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekdayName.${day}`));
  const weekdaysOk = limited || weekdays.length === daysPerWeek;

  const handleStart = async (): Promise<void> => {
    if (!weekdaysOk) {
      return;
    }
    setLoading(true);
    const completedAt = isoNow();
    const accountState = limited ? "active_limited" : "active";
    if (getFlag("slice_b_guided_plan") && profile.goal && profile.training_experience && profile.equipment) {
      const user = await getActiveUser();
      if (user) {
        const inputs = {
          goal: profile.goal,
          training_status: profile.training_experience,
          days_per_week: daysPerWeek,
          session_minutes: sessionMinutes,
          equipment: profile.equipment,
          training_weekdays: limited ? [] : weekdays,
          recurring_activities: recurringActivities,
          effective_screening_status: (limited ? "limited" : "cleared") as "limited" | "cleared",
          starts_on: todayIsoDate(),
        };
        await persistGeneratedPlan(user.id, inputs, generatePlan(inputs));
      }
    }
    await persistOnboardingWrite({
      op: "complete",
      payload: {
        training_weekdays: limited ? undefined : weekdays,
        client_completed_at: completedAt,
      },
      profilePatch: limited ? {} : { training_weekdays: weekdays },
      accountState,
      onboardingCompletedAt: completedAt,
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_REVEAL, variant });
    trackEvent("onboarding_completed", { variant });
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={limited ? t("revealLimitedTitle") : t("revealTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("revealStart")}
      onContinue={() => void handleStart()}
      continueDisabled={!weekdaysOk}
      continueHint={t("continueHintWeekdays")}
      loading={loading}
      continueTestID="reveal-start"
    >
      {!limited ? (
        <>
          <Text variant="labelLg">{t("revealWeekdays")}</Text>
          <WeekdayChips
            labels={weekdayLabels}
            a11yLabels={weekdayA11yLabels}
            selected={weekdays}
            onChange={setWeekdays}
            testID="reveal-weekday"
          />
        </>
      ) : null}
      {summary ? (
        <Card>
          <Text variant="h2">{t(summary.planNameKey, { ns: "plan" })}</Text>
          <Text muted>{t("revealDays", { count: summary.daysPerWeek })}</Text>
          <Text muted>{t("revealMesocycle", { count: summary.mesocycleWeeks })}</Text>
          <Text>{t(summary.phaseKey, { ns: "plan" })}</Text>
          {summary.week.map((row) => (
            <Text key={`${row.weekday}-${row.sessionNameKey}`}>
              {row.weekday === 0
                ? t(row.sessionNameKey, { ns: "plan" })
                : `${t(`weekdayName.${row.weekday}`)} · ${t(row.sessionNameKey, { ns: "plan" })} · ${row.minutes} min`}
            </Text>
          ))}
          <Text muted>{t(summary.whyKey, { ns: "plan" })}</Text>
          {summary.assumptionKeys.map((key) => (
            <Text key={key} variant="meta" muted>
              {t(key, { ns: "plan" })}
            </Text>
          ))}
        </Card>
      ) : null}
    </OnboardingScaffold>
  );
};
