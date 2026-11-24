// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { patchProfile } from "@/api/profileApi";
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { mergeProfileWeightTracking } from "@/nutrition/foodProfile";
import { summarizeWeightTrend } from "@/nutrition/weightTrend";
import {
  getBodyWeightLogForDate,
  getBodyWeightLogsRange,
  logTodayBodyWeight,
} from "@/repositories/bodyWeightRepository";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { runFullSync } from "@/sync/engine";

// Types
import type { AnchorResult } from "@/nutrition/types";

type WeightCardProps = {
  userId: string;
  anchors: AnchorResult;
  enabled: boolean;
  onOptInChanged: () => Promise<void>;
};

/** Optional weight tracking (FR-D06), moved out of FoodScreen unchanged. */
export const WeightCard = ({ userId, anchors, enabled, onOptInChanged }: WeightCardProps) => {
  // Hooks
  const { t } = useTranslation("nutrition");
  const { run, loading } = useLogAction();
  const date = todayIsoDate();

  // State
  const [weightInput, setWeightInput] = useState("");
  const [weightError, setWeightError] = useState<string | undefined>();
  const [optInBusy, setOptInBusy] = useState(false);
  const [summary, setSummary] = useState<ReturnType<typeof summarizeWeightTrend> | null>(null);

  // Actions
  const handleWeightSave = async (): Promise<void> => {
    const parsed = Number(weightInput.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 30 || parsed > 250) {
      setWeightError(t("weightLogError"));
      return;
    }
    setWeightError(undefined);
    await run(async () => {
      await logTodayBodyWeight(userId, Math.round(parsed * 10) / 10);
      await runFullSync().catch(() => undefined);
    });
  };

  const handleOptInChange = async (checked: boolean): Promise<void> => {
    setOptInBusy(true);
    try {
      await patchProfile({ weight_tracking_enabled: checked });
      const user = await getActiveUser();
      if (user) {
        await updateUserProfile(userId, {
          profileJson: mergeProfileWeightTracking(user.profileJson, checked),
        });
      }
      await onOptInChanged();
    } finally {
      setOptInBusy(false);
    }
  };

  useEffect(() => {
    void getBodyWeightLogForDate(userId, date)
      .then((log) => (log ? setWeightInput(String(log.weightKg)) : undefined))
      .catch(() => undefined);
  }, [userId, date]);

  useEffect(() => {
    if (!enabled) {
      setSummary(null);
      return;
    }
    const rate = anchors.weight_rate;
    void getBodyWeightLogsRange(userId, offsetIsoDate(date, -21), date)
      .then((logs) =>
        setSummary(summarizeWeightTrend(logs, date, rate.enabled ? rate.pct_min : null, rate.enabled ? rate.pct_max : null)),
      )
      .catch(() => setSummary(null));
  }, [userId, date, enabled, anchors]);

  return (
    <Card>
      <Checkbox
        label={t("weightTrackingOptIn")}
        checked={enabled}
        disabled={optInBusy}
        onChange={(value) => void handleOptInChange(value)}
        testID="food-weight-opt-in"
      />
      {enabled ? (
        <Stack>
          <TextField
            label={t("weightLogLabel")}
            value={weightInput}
            onChangeText={(text) => {
              setWeightInput(text);
              setWeightError(undefined);
            }}
            error={weightError}
            keyboardType="decimal-pad"
            testID="food-weight-input"
          />
          <Button
            label={t("weightLogSave")}
            onPress={() => void handleWeightSave()}
            loading={loading}
            disabled={optInBusy}
            fullWidth
            testID="food-weight-save"
          />
          <Text variant="meta">{t("weightLogHint")}</Text>
          {summary?.ready && summary.changePct !== null ? (
            <Text variant="meta">
              {t("weightTrendReady", {
                change: summary.changePct.toFixed(2),
                min: summary.targetPctMin ?? 0,
                max: summary.targetPctMax ?? 0,
              })}
            </Text>
          ) : (
            <Text muted>{t("weightTrendPending")}</Text>
          )}
        </Stack>
      ) : null}
    </Card>
  );
};
