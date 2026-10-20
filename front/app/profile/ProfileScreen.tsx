// React
import { useEffect, useState } from "react";
// React Native
import { Alert } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { BetaFeedbackCard } from "@/components/BetaFeedbackCard";
import { NotificationSettingsCard } from "@/components/NotificationSettingsCard";
import { ProgressiveProfilingPrompt } from "@/components/ProgressiveProfilingPrompt";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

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
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { UserGoal } from "@/domain/types";

export const ProfileScreen = () => {
  const { t, i18n } = useTranslation(["profile", "common"]);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const userId = useSessionStore((state) => state.userId);
  const clearSession = useSessionStore((state) => state.clearSession);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const setLocaleOverride = useLocaleStore((state) => state.setLocaleOverride);
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);

  const [goal, setGoal] = useState<UserGoal>("performance");
  const [trainingDays, setTrainingDays] = useState(4);
  const [sleepHours, setSleepHours] = useState(8);
  // The language actually on screen, which may be the device's rather than a saved choice.
  const [locale, setLocale] = useState<AppLocale>(i18n.language.startsWith("en") ? "en" : "es");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("dark");
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("20:00");
  const [bandAlerts, setBandAlerts] = useState(true);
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
      if (localeOverride) {
        setLocale(localeOverride);
      }
      setTheme(user.themeOverride);
      setCreatedAt(user.createdAt);
      try {
        const prefs = await fetchNotificationPrefs();
        setReminderEnabled(prefs.checkin_reminder_enabled);
        setReminderTime(prefs.checkin_reminder_time);
        setBandAlerts(prefs.band_alerts_enabled);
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
    try {
      await updateUserProfile(userId, {
        goal,
        trainingDaysPerWeek: trainingDays,
        targetSleepHours: sleepHours,
        locale,
        themeOverride: theme,
      });
    } catch {
      showSnackbar({ tone: "error", message: t("common:saveFailed") });
      setLoading(false);
      return;
    }
    setLocaleOverride(locale);
    setAppLocale(locale);
    setThemeOverride(theme);
    try {
      await updateRemoteProfile({
        goal,
        training_days_per_week: trainingDays,
        target_sleep_hours: sleepHours,
        locale,
      });
      await updateNotificationPrefs({
        checkin_reminder_enabled: reminderEnabled,
        checkin_reminder_time: reminderTime,
        band_alerts_enabled: bandAlerts,
      });
      await runFullSync();
      showSnackbar({ tone: "success", message: t("saved") });
    } catch {
      showSnackbar({ tone: "info", message: t("savedLocalOnly") });
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    await deleteAllUsers();
    await clearTokens();
    queryClient.clear();
    clearSession();
  };

  // Logging out wipes local data, so it asks first (native dialog, Cancel as the default).
  const handleLogout = (): void => {
    Alert.alert(t("logoutConfirmTitle"), t("logoutConfirmBody"), [
      { text: t("common:cancel"), style: "cancel" },
      { text: t("logoutConfirm"), style: "destructive", onPress: () => void logout() },
    ]);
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
        <Text variant="h1" accessibilityRole="header">
          {t("title")}
        </Text>
        <Card>
          <Stack gap="md">
            <Text variant="labelLg">{t("goalSection")}</Text>
            <SegmentedControl options={goalOptions} value={goal} onChange={setGoal} vertical />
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
          </Stack>
        </Card>
        <Card>
          <Stack gap="md">
            <Text variant="labelLg">{t("languageSection")}</Text>
            <SegmentedControl
              options={localeOptions}
              value={localeOverride ?? locale}
              onChange={(value) => {
                setLocale(value);
                setLocaleOverride(value);
                setAppLocale(value);
              }}
            />
            <Text variant="labelLg">{t("themeSection")}</Text>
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
        <NotificationSettingsCard
          reminderEnabled={reminderEnabled}
          reminderTime={reminderTime}
          bandAlerts={bandAlerts}
          onReminderEnabledChange={setReminderEnabled}
          onReminderTimeChange={setReminderTime}
          onBandAlertsChange={setBandAlerts}
        />
        {createdAt ? <ProgressiveProfilingPrompt accountCreatedAt={createdAt} /> : null}
        <BetaFeedbackCard />
        <Button label={t("save", { ns: "common" })} onPress={() => void saveProfile()} loading={loading} fullWidth />
        <Button label={t("logout")} variant="secondary" onPress={handleLogout} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
