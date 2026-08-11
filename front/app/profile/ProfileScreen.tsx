// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { BetaFeedbackCard } from "@/components/BetaFeedbackCard";
import { ProgressiveProfilingPrompt } from "@/components/ProgressiveProfilingPrompt";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { TextField } from "@/ui/TextField";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { setAppLocale, type AppLocale } from "@/i18n";
import {
  fetchNotificationPrefs,
  updateNotificationPrefs,
  updateRemoteProfile,
} from "@/api/profileApi";
import { queryClient } from "@/queryClient";
import { clearTokens } from "@/api/tokenStore";
import { deleteAllUsers, getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { runFullSync } from "@/sync/engine";
import { useLocaleStore, useSessionStore, useThemeStore } from "@/stores/appStores";
import { useTheme } from "@/ui/theme/ThemeProvider";

import type { UserGoal } from "@/domain/types";

const GOAL_TO_REMOTE: Record<UserGoal, string> = {
  performance: "performance",
  health: "health",
  fat_loss: "fat_loss",
};

export const ProfileScreen = () => {
  const { t } = useTranslation("profile");
  const uiTheme = useTheme();
  const userId = useSessionStore((state) => state.userId);
  const clearSession = useSessionStore((state) => state.clearSession);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const setLocaleOverride = useLocaleStore((state) => state.setLocaleOverride);
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);

  const [goal, setGoal] = useState<UserGoal>("performance");
  const [trainingDays, setTrainingDays] = useState(4);
  const [sleepHours, setSleepHours] = useState(8);
  const [wakeTime, setWakeTime] = useState("07:00");
  const [locale, setLocale] = useState<AppLocale>("es");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("dark");
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("20:00");
  const [bandAlerts, setBandAlerts] = useState(true);
  const [nightModeAuto, setNightModeAuto] = useState(true);
  const [loading, setLoading] = useState(false);
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const user = await getActiveUser();
      if (!user) {
        return;
      }
      setGoal(user.goal);
      setTrainingDays(user.trainingDaysPerWeek);
      setSleepHours(user.targetSleepHours);
      setWakeTime(user.desiredWakeTime ?? "07:00");
      setLocale(user.locale);
      setTheme(user.themeOverride);
      setNightModeAuto(user.nightModeAutoEnabled);
      setCreatedAt(user.createdAt);
      try {
        const prefs = await fetchNotificationPrefs();
        setReminderEnabled(prefs.checkin_reminder_enabled);
        setReminderTime(prefs.checkin_reminder_time);
        setBandAlerts(prefs.band_alerts_enabled);
        setNightModeAuto(prefs.night_mode_auto_enabled);
      } catch {
        // Offline — keep defaults
      }
    })();
  }, []);

  const saveProfile = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    await updateUserProfile(userId, {
      goal,
      trainingDaysPerWeek: trainingDays,
      targetSleepHours: sleepHours,
      desiredWakeTime: wakeTime,
      nightModeAutoEnabled: nightModeAuto,
      locale,
      themeOverride: theme,
    });
    setLocaleOverride(locale);
    setAppLocale(locale);
    setThemeOverride(theme);
    try {
      await updateRemoteProfile({
        goal: GOAL_TO_REMOTE[goal],
        training_days_per_week: trainingDays,
        target_sleep_hours: sleepHours,
        desired_wake_time: wakeTime,
        locale,
      });
      await updateNotificationPrefs({
        checkin_reminder_enabled: reminderEnabled,
        checkin_reminder_time: reminderTime,
        band_alerts_enabled: bandAlerts,
        night_mode_auto_enabled: nightModeAuto,
      });
      await runFullSync();
    } catch {
      // Saved locally; sync later
    }
    setLoading(false);
  };

  const handleLogout = async (): Promise<void> => {
    await deleteAllUsers();
    await clearTokens();
    queryClient.clear();
    clearSession();
  };

  const goalOptions = [
    { value: "performance" as const, label: t("goalPerformance", { ns: "onboarding" }) },
    { value: "health" as const, label: t("goalHealth", { ns: "onboarding" }) },
    { value: "fat_loss" as const, label: t("goalFatLoss", { ns: "onboarding" }) },
  ];

  const localeOptions = [
    { value: "es" as const, label: t("languageEs") },
    { value: "en" as const, label: t("languageEn") },
  ];

  const themeOptions = [
    { value: "system" as const, label: t("themeSystem") },
    { value: "light" as const, label: t("themeLight") },
    { value: "dark" as const, label: t("themeDark") },
  ];

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("title")}</Text>
        <Card>
          <Stack gap="md">
            <Text variant="label">{t("goalSection")}</Text>
            <SegmentedControl options={goalOptions} value={goal} onChange={setGoal} />
            <Slider
              label={t("trainingDaysSection")}
              min={1}
              max={7}
              value={trainingDays}
              onChange={setTrainingDays}
            />
            <Slider
              label={t("sleepSection")}
              min={5}
              max={10}
              value={sleepHours}
              onChange={setSleepHours}
            />
            <TextField
              label={t("wakeTimeSection")}
              value={wakeTime}
              onChangeText={setWakeTime}
            />
          </Stack>
        </Card>
        <Card>
          <Stack gap="md">
            <Text variant="label">{t("languageSection")}</Text>
            <SegmentedControl
              options={localeOptions}
              value={localeOverride ?? locale}
              onChange={(value) => {
                setLocale(value);
                setLocaleOverride(value);
                setAppLocale(value);
              }}
            />
            <Text variant="label">{t("themeSection")}</Text>
            <SegmentedControl
              options={themeOptions}
              value={themeOverride === "system" ? theme : themeOverride}
              onChange={(value) => {
                setTheme(value);
                setThemeOverride(value);
              }}
            />
          </Stack>
        </Card>
        <Card>
          <Stack gap="md">
            <Text variant="h3">{t("notificationsSection")}</Text>
            <Button
              label={t("reminderEnabled")}
              variant={reminderEnabled ? "primary" : "secondary"}
              accessibilityRole="switch"
              accessibilityState={{ checked: reminderEnabled }}
              icon={
                reminderEnabled ? (
                  <Icon
                    icon={AppIcons.check}
                    size={16}
                    color={uiTheme.colors.onPrimary}
                  />
                ) : undefined
              }
              onPress={() => setReminderEnabled((value) => !value)}
              fullWidth
            />
            <TextField
              label={t("reminderTime")}
              value={reminderTime}
              onChangeText={setReminderTime}
            />
            <Button
              label={t("bandAlerts")}
              variant={bandAlerts ? "primary" : "secondary"}
              accessibilityRole="switch"
              accessibilityState={{ checked: bandAlerts }}
              icon={
                bandAlerts ? (
                  <Icon
                    icon={AppIcons.check}
                    size={16}
                    color={uiTheme.colors.onPrimary}
                  />
                ) : undefined
              }
              onPress={() => setBandAlerts((value) => !value)}
              fullWidth
            />
            <Button
              label={t("nightModeAuto")}
              variant={nightModeAuto ? "primary" : "secondary"}
              accessibilityRole="switch"
              accessibilityState={{ checked: nightModeAuto }}
              icon={
                nightModeAuto ? (
                  <Icon
                    icon={AppIcons.check}
                    size={16}
                    color={uiTheme.colors.onPrimary}
                  />
                ) : undefined
              }
              onPress={() => setNightModeAuto((value) => !value)}
              fullWidth
            />
          </Stack>
        </Card>
        {createdAt ? <ProgressiveProfilingPrompt accountCreatedAt={createdAt} /> : null}
        <BetaFeedbackCard />
        <Button label={t("save", { ns: "common" })} onPress={() => void saveProfile()} loading={loading} fullWidth />
        <Button label={t("logout")} variant="secondary" onPress={() => void handleLogout()} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
