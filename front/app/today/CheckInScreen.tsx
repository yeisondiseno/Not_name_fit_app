// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { CheckinScales, type CheckinValues } from "@/ui/CheckinScales";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { trackEvent } from "@/analytics/index";
import { todayIsoDate } from "@/db/database";
import { getDailyCheckin, upsertDailyCheckin } from "@/repositories/checkinRepository";

// Types
import type { TodayStackParamList } from "@/navigation/types";

// Constants
const EMPTY_VALUES: CheckinValues = { energy: null, mood: null, soreness: null };

export const CheckInScreen = () => {
  const { t } = useTranslation("checkin");
  const navigation =
    useNavigation<NativeStackNavigationProp<TodayStackParamList, "CheckIn">>();
  const { run, loading, userId } = useLogAction();
  const [values, setValues] = useState<CheckinValues>(EMPTY_VALUES);

  // External system: prefill today's answers from SQLite so the check-in is editable.
  useEffect(() => {
    if (!userId) {
      return;
    }
    void getDailyCheckin(userId, todayIsoDate())
      .then((row) => {
        if (row) {
          setValues({ energy: row.energy, mood: row.mood, soreness: row.soreness });
        }
      })
      .catch(() => undefined);
  }, [userId]);

  const handleSubmit = async (): Promise<void> => {
    const { energy, mood, soreness } = values;
    if (!userId || energy === null || mood === null || soreness === null) {
      return;
    }
    const saved = await run(() =>
      upsertDailyCheckin(userId, todayIsoDate(), energy, mood, soreness).then(() => undefined),
    );
    if (saved) {
      trackEvent("checkin_completed");
      navigation.goBack();
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Stack gap="md">
          <Text variant="h1" accessibilityRole="header">
            {t("title")}
          </Text>
          <Text muted>{t("hint")}</Text>
        </Stack>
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
