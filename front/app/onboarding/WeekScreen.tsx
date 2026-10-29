// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import * as Crypto from "expo-crypto";

// Components
import { ChipMultiSelect } from "@/ui/ChipMultiSelect";
import { NumberStepper } from "@/ui/NumberStepper";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { Text } from "@/ui/Text";
import { WeekdayChips } from "@/ui/WeekdayChips";

// Utils
import { isoNow } from "@/db/database";
import {
  ACTIVITY_EFFORT_OPTIONS,
  ACTIVITY_KIND_OPTIONS,
  ACTIVITY_MINUTES_MAX,
  ACTIVITY_MINUTES_MIN,
  DAYS_PER_WEEK_MAX,
  DAYS_PER_WEEK_MIN,
  EQUIPMENT_OPTIONS,
  SESSION_MINUTES_OPTIONS,
} from "@/onboarding/limits";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_WEEK } from "@/onboarding/screens";
import { trackEvent } from "@/analytics/events";
import { patchProfile, putRecurringActivities } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { DEFAULT_TRAINING_DAYS } from "@/domain/types";

// Types
import type { ActivityEffort, ActivityKind, EquipmentAccess } from "@/domain/types";
import type { RecurringActivityInput } from "@/onboarding/validation";

type WeekScreenProps = { mode?: "onboarding" | "edit" };

type DraftActivity = RecurringActivityInput;

const makeActivity = (kind: ActivityKind): DraftActivity => ({
  client_id: Crypto.randomUUID(),
  kind,
  weekdays: [],
  minutes: 45,
  effort: "moderate",
});

export const WeekScreen = ({ mode = "onboarding" }: WeekScreenProps) => {
  const { t } = useTranslation(["onboarding", "common", "profile"]);
  const navigation = useNavigation();
  const { variant, screens, goNext } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [days, setDays] = useState(DEFAULT_TRAINING_DAYS);
  const [minutes, setMinutes] = useState<(typeof SESSION_MINUTES_OPTIONS)[number]>(60);
  const [equipment, setEquipment] = useState<EquipmentAccess | null>(null);
  const [activities, setActivities] = useState<DraftActivity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_WEEK, variant });
    }
    void readCachedProfile().then((profile) => {
      if (profile.days_per_week) {
        setDays(profile.days_per_week);
      }
      if (profile.session_minutes) {
        setMinutes(profile.session_minutes);
      }
      if (profile.equipment) {
        setEquipment(profile.equipment);
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_WEEK, screens);
  const weekdayLabels = useMemo(
    () => [1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekday.${day}`)),
    [t],
  );
  const weekdayA11yLabels = useMemo(
    () => [1, 2, 3, 4, 5, 6, 7].map((day) => t(`weekdayName.${day}`)),
    [t],
  );

  const selectedKinds = activities.map((item) => item.kind);
  const activitiesComplete = activities.every(
    (item) => item.weekdays.length > 0 && item.minutes >= ACTIVITY_MINUTES_MIN,
  );

  const setKinds = (kinds: ActivityKind[]): void => {
    setActivities((current) => {
      const kept = current.filter((item) => kinds.includes(item.kind));
      const added = kinds
        .filter((kind) => !kept.some((item) => item.kind === kind))
        .map(makeActivity);
      return [...kept, ...added];
    });
  };

  const handleContinue = async (): Promise<void> => {
    if (!equipment || !activitiesComplete) {
      return;
    }
    setLoading(true);
    const values = {
      days_per_week: days,
      session_minutes: minutes,
      equipment,
      recurring_activities: activities,
    };
    if (mode === "edit") {
      try {
        await patchProfile({
          days_per_week: days,
          session_minutes: minutes,
          equipment,
        });
        await putRecurringActivities(activities);
      } catch {
        showSnackbar({ tone: "info", message: t("profile:savedLocalOnly") });
      }
      setLoading(false);
      navigation.goBack();
      return;
    }
    await persistOnboardingWrite({
      op: "patch_screen",
      payload: { screen: SCREEN_WEEK, values, client_updated_at: isoNow() },
      profilePatch: {
        days_per_week: days,
        session_minutes: minutes,
        equipment,
        other_activities: selectedKinds,
        recurring_activities: activities,
      },
      fromScreen: SCREEN_WEEK,
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_WEEK, variant });
    setLoading(false);
    goNext(SCREEN_WEEK);
  };

  return (
    <OnboardingScaffold
      title={t("weekTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      continueDisabled={!equipment || !activitiesComplete}
      loading={loading}
      continueTestID="week-continue"
    >
      <Slider
        label={t("daysLabel")}
        min={DAYS_PER_WEEK_MIN}
        max={DAYS_PER_WEEK_MAX}
        value={days}
        onChange={setDays}
        testID="week-days"
      />
      <Text variant="labelLg">{t("minutesLabel")}</Text>
      <SegmentedControl
        options={SESSION_MINUTES_OPTIONS.map((value) => ({
          value: String(value),
          label: value === 75 ? t("minutes.75") : String(value),
        }))}
        value={String(minutes)}
        onChange={(value) => setMinutes(Number(value) as (typeof SESSION_MINUTES_OPTIONS)[number])}
      />
      <Text variant="labelLg">{t("equipmentLabel")}</Text>
      <SegmentedControl
        options={EQUIPMENT_OPTIONS.map((value) => ({ value, label: t(`equipment.${value}`) }))}
        value={equipment}
        onChange={setEquipment}
        vertical
      />
      <Text variant="labelLg">{t("activitiesLabel")}</Text>
      <ChipMultiSelect
        options={ACTIVITY_KIND_OPTIONS.map((value) => ({ value, label: t(`activity.${value}`) }))}
        selected={selectedKinds}
        onChange={setKinds}
        testID="week-activities"
      />
      {activities.map((item) => (
        <StackBlock
          key={item.kind}
          title={t("activityWeekdays", { activity: t(`activity.${item.kind}`) })}
        >
          <WeekdayChips
            labels={weekdayLabels}
            a11yLabels={weekdayA11yLabels}
            selected={item.weekdays}
            onChange={(weekdays) =>
              setActivities((current) =>
                current.map((row) => (row.kind === item.kind ? { ...row, weekdays } : row)),
              )
            }
            testID={`week-activity-${item.kind}`}
          />
          <NumberStepper
            label={t("activityMinutes", { activity: t(`activity.${item.kind}`) })}
            value={item.minutes}
            onChange={(minutesValue) =>
              setActivities((current) =>
                current.map((row) =>
                  row.kind === item.kind ? { ...row, minutes: minutesValue } : row,
                ),
              )
            }
            min={ACTIVITY_MINUTES_MIN}
            max={ACTIVITY_MINUTES_MAX}
            step={5}
            decrementLabel={t("decrement")}
            incrementLabel={t("increment")}
          />
          <SegmentedControl
            options={ACTIVITY_EFFORT_OPTIONS.map((value) => ({
              value,
              label: t(`effort.${value}`),
            }))}
            value={item.effort}
            onChange={(effort: ActivityEffort) =>
              setActivities((current) =>
                current.map((row) => (row.kind === item.kind ? { ...row, effort } : row)),
              )
            }
          />
        </StackBlock>
      ))}
    </OnboardingScaffold>
  );
};

const StackBlock = ({ title, children }: { title: string; children: import("react").ReactNode }) => (
  <>
    <Text variant="labelLg">{title}</Text>
    {children}
  </>
);

export const RecurringActivitiesEditScreen = () => <WeekScreen mode="edit" />;
