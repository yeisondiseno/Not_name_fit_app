// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { CheckinScales, type CheckinValues } from "@/ui/CheckinScales";
import { CheckinPainFields } from "@/today/CheckinPainFields";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { trackEvent } from "@/analytics/index";
import { logicalIsoDate } from "@/today/dayBoundary";
import {
  clearPainArea,
  getActivePainAreas,
  markPainEvaluationPrompted,
  needsEvaluationPrompt,
  reportPainArea,
} from "@/pain/painStore";
import { getDailyCheckin, upsertDailyCheckin } from "@/repositories/checkinRepository";

// Types
import type { TodayStackParamList } from "@/navigation/types";
import type { PainAreaId } from "@/pain/types";

// Constants
const EMPTY_VALUES: CheckinValues = { energy: null, mood: null, soreness: null };

export const CheckInScreen = () => {
  const { t } = useTranslation("checkin");
  const navigation =
    useNavigation<NativeStackNavigationProp<TodayStackParamList, "CheckIn">>();
  const { run, loading, userId } = useLogAction();
  const [values, setValues] = useState<CheckinValues>(EMPTY_VALUES);
  const [painToday, setPainToday] = useState<boolean | null>(null);
  const [selectedArea, setSelectedArea] = useState<PainAreaId | null>(null);
  const [persistentArea, setPersistentArea] = useState<PainAreaId | null>(null);
  const [evaluationClientId, setEvaluationClientId] = useState<string | null>(null);
  const logicalDate = logicalIsoDate(new Date());

  useEffect(() => {
    if (!userId) {
      return;
    }
    void getDailyCheckin(userId, logicalDate)
      .then((row) => {
        if (row) {
          setValues({ energy: row.energy, mood: row.mood, soreness: row.soreness });
          if (row.painReported) {
            setPainToday(true);
          }
        }
      })
      .catch(() => undefined);
    void getActivePainAreas(userId)
      .then((areas) => {
        const first = areas[0];
        if (!first) {
          return;
        }
        setPersistentArea(first.areaId);
        if (needsEvaluationPrompt(first.reportedOn, first.evaluationPromptedAt, logicalDate)) {
          setEvaluationClientId(first.clientId);
        }
      })
      .catch(() => undefined);
  }, [userId, logicalDate]);

  const handleSubmit = async (): Promise<void> => {
    const { energy, mood, soreness } = values;
    if (!userId || energy === null || mood === null || soreness === null) {
      return;
    }
    if (painToday === null) {
      return;
    }
    if (painToday && !selectedArea) {
      return;
    }
    const painReported = painToday;
    const saved = await run(async () => {
      await upsertDailyCheckin(userId, logicalDate, energy, mood, soreness, painReported);
      if (painToday && selectedArea) {
        await reportPainArea(userId, selectedArea);
      }
    });
    if (saved) {
      trackEvent("checkin_completed");
      navigation.goBack();
    }
  };

  const scalesComplete =
    values.energy !== null && values.mood !== null && values.soreness !== null;
  const painComplete =
    painToday !== null && (painToday === false || selectedArea !== null);
  const canSubmit = scalesComplete && painComplete;
  const submitHint = !scalesComplete
    ? t("submitHintScales")
    : painToday === null
      ? t("submitHintPain")
      : painToday && !selectedArea
        ? t("submitHintArea")
        : undefined;

  const handleDismissEvaluation = async (): Promise<void> => {
    if (!userId || !evaluationClientId) {
      return;
    }
    await markPainEvaluationPrompted(userId, evaluationClientId);
    setEvaluationClientId(null);
  };

  const handlePersistentClear = async (): Promise<void> => {
    if (!userId || !persistentArea) {
      return;
    }
    await clearPainArea(userId, persistentArea);
    setPersistentArea(null);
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
        <CheckinPainFields
          persistentArea={persistentArea}
          onPersistentStill={() => undefined}
          onPersistentClear={() => void handlePersistentClear()}
          painToday={painToday}
          onPainTodayChange={setPainToday}
          selectedArea={selectedArea}
          onAreaChange={setSelectedArea}
          showEvaluation={evaluationClientId !== null}
          onDismissEvaluation={() => void handleDismissEvaluation()}
        />
        <CheckinScales
          values={values}
          onChange={setValues}
          onSubmit={() => void handleSubmit()}
          loading={loading}
          canSubmit={canSubmit}
          submitHint={submitHint}
        />
      </Stack>
    </ScreenScroll>
  );
};
