// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { setAppLocale, type AppLocale } from "@/i18n";
import { deleteAllUsers, getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { useLocaleStore, useSessionStore, useThemeStore } from "@/stores/appStores";

// Types
import type { UserGoal } from "@/domain/types";

export const ProfileScreen = () => {
  const { t } = useTranslation("profile");
  const userId = useSessionStore((state) => state.userId);
  const clearSession = useSessionStore((state) => state.clearSession);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const setLocaleOverride = useLocaleStore((state) => state.setLocaleOverride);
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);

  const [goal, setGoal] = useState<UserGoal>("performance");
  const [trainingDays, setTrainingDays] = useState(4);
  const [sleepHours, setSleepHours] = useState(8);
  const [locale, setLocale] = useState<AppLocale>("es");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const user = await getActiveUser();
      if (!user) {
        return;
      }
      setGoal(user.goal);
      setTrainingDays(user.trainingDaysPerWeek);
      setSleepHours(user.targetSleepHours);
      setLocale(user.locale);
      setTheme(user.themeOverride);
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
      locale,
      themeOverride: theme,
    });
    setLocaleOverride(locale);
    setAppLocale(locale);
    setThemeOverride(theme);
    setLoading(false);
  };

  const handleLogout = async (): Promise<void> => {
    await deleteAllUsers();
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
        <Button label={t("save", { ns: "common" })} onPress={() => void saveProfile()} loading={loading} fullWidth />
        <Button label={t("logout")} variant="secondary" onPress={() => void handleLogout()} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
