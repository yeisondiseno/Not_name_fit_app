// React
import { useEffect, useState } from "react";
// React Native
import { Alert } from "react-native";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { BetaFeedbackCard } from "@/components/BetaFeedbackCard";
import { NotificationSettingsCard } from "@/components/NotificationSettingsCard";
import { ProgressiveProfilingPrompt } from "@/components/ProgressiveProfilingPrompt";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { setAppLocale, type AppLocale } from "@/i18n";
import { fetchNotificationPrefs, updateNotificationPrefs } from "@/api/profileApi";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { useLocaleStore, useSessionStore, useThemeStore } from "@/stores/appStores";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { wipeLocalData } from "@/session/wipeLocalData";

// Types
import type { TodayStackParamList } from "@/navigation/types";

export const ProfileScreen = () => {
  const { t, i18n } = useTranslation(["profile", "common"]);
  const navigation = useNavigation<NativeStackNavigationProp<TodayStackParamList, "Profile">>();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const userId = useSessionStore((state) => state.userId);
  const identifier = useSessionStore((state) => state.identifier);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const setLocaleOverride = useLocaleStore((state) => state.setLocaleOverride);
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);

  const [locale, setLocale] = useState<AppLocale>(i18n.language.startsWith("en") ? "en" : "es");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("dark");
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("20:00");
  const [bandAlerts, setBandAlerts] = useState(true);
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const user = await getActiveUser();
      if (!user) {
        return;
      }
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
  }, [localeOverride]);

  const persistPrefs = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    await updateUserProfile(userId, { locale, themeOverride: theme });
    setLocaleOverride(locale);
    setAppLocale(locale);
    setThemeOverride(theme);
    try {
      await updateNotificationPrefs({
        checkin_reminder_enabled: reminderEnabled,
        checkin_reminder_time: reminderTime,
        band_alerts_enabled: bandAlerts,
      });
      showSnackbar({ tone: "success", message: t("saved") });
    } catch {
      showSnackbar({ tone: "info", message: t("savedLocalOnly") });
    }
  };

  const handleLogout = (): void => {
    Alert.alert(t("logoutConfirmTitle"), t("logoutConfirmBody"), [
      { text: t("common:cancel"), style: "cancel" },
      { text: t("logoutConfirm"), style: "destructive", onPress: () => void wipeLocalData() },
    ]);
  };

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
          <ListRow
            icon={AppIcons.profile}
            title={t("aboutYou")}
            onPress={() => navigation.navigate("ProfileAboutYou")}
            testID="profile-about-you"
          />
          <ListRow
            icon={AppIcons.check}
            title={t("healthCheck")}
            divider
            onPress={() => navigation.navigate("ProfileHealthCheck")}
            testID="profile-health-check"
          />
          <ListRow
            icon={AppIcons.exercise}
            title={t("goalTraining")}
            divider
            onPress={() => navigation.navigate("ProfileGoalTraining")}
          />
          <ListRow
            icon={AppIcons.calendar}
            title={t("recurringActivities")}
            divider
            onPress={() => navigation.navigate("ProfileRecurringActivities")}
          />
          <ListRow
            icon={AppIcons.sleep}
            title={t("sleep")}
            divider
            onPress={() => navigation.navigate("ProfileSleep")}
          />
          <ListRow
            icon={AppIcons.profile}
            title={t("privacy")}
            divider
            onPress={() => navigation.navigate("ProfilePrivacyData")}
            testID="profile-privacy"
          />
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
        {identifier ? (
          <Text variant="meta" muted>
            {identifier}
          </Text>
        ) : null}
        <Button label={t("save", { ns: "common" })} onPress={() => void persistPrefs()} fullWidth />
        <Button label={t("logout")} variant="secondary" onPress={handleLogout} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
