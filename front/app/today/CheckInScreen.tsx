// React
import { useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { CheckinScales } from "@/ui/CheckinScales";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { trackEvent } from "@/analytics/index";
import { todayIsoDate } from "@/db/database";
import { upsertDailyCheckin } from "@/repositories/checkinRepository";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

// Types
import type { TodayStackParamList } from "@/navigation/types";

export const CheckInScreen = () => {
  const { t, i18n } = useTranslation("checkin");
  const navigation =
    useNavigation<NativeStackNavigationProp<TodayStackParamList, "CheckIn">>();
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const [values, setValues] = useState({ energy: 3, mood: 3, soreness: 3 });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    const date = todayIsoDate();
    await upsertDailyCheckin(userId, date, values.energy, values.mood, values.soreness);
    await computeAndPersistRecoveryIndex(userId, date, locale);
    trackEvent("checkin_completed");
    setLoading(false);
    navigation.goBack();
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("title")}</Text>
        <CheckinScales
          values={values}
          onChange={setValues}
          onSubmit={() => void handleSubmit()}
          loading={loading}
        />
      </Stack>
    </ScreenScroll>
  );
};
