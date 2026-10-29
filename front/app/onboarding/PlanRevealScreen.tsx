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
import { isoNow } from "@/db/database";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_REVEAL } from "@/onboarding/screens";
import { buildPlanSummary, defaultWeekdaysFor } from "@/plan/summary";
import { getCurrentScreening } from "@/screening/screeningStore";
import { trackEvent } from "@/analytics/events";
import { DEFAULT_TRAINING_DAYS } from "@/domain/types";

export const PlanRevealScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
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

  const summary = useMemo(() => {
    if (!summaryReady) {
      return null;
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
  }, [daysPerWeek, limited, profile, sessionMinutes, summaryReady, weekdays]);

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
          <Text variant="h2">{t(summary.planNameKey)}</Text>
          <Text muted>{t("revealDays", { count: summary.daysPerWeek })}</Text>
          <Text muted>{t("revealMesocycle", { count: summary.mesocycleWeeks })}</Text>
          <Text>{t(summary.phaseKey)}</Text>
          {summary.week.map((row) => (
            <Text key={`${row.weekday}-${row.sessionNameKey}`}>
              {row.weekday === 0 ? t(row.sessionNameKey) : `${t(`weekdayName.${row.weekday}`)} · ${t(row.sessionNameKey)} · ${row.minutes} min`}
            </Text>
          ))}
          <Text muted>{t(summary.whyKey)}</Text>
          {summary.assumptionKeys.map((key) => (
            <Text key={key} variant="meta" muted>
              {t(key)}
            </Text>
          ))}
        </Card>
      ) : null}
    </OnboardingScaffold>
  );
};
