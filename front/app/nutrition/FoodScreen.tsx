// React
import { useCallback, useEffect, useMemo, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { NutritionCheckin } from "@/ui/NutritionCheckin";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { TrendMini, type TrendPoint } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { patchProfile } from "@/api/profileApi";
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { bundledAnchorsRulesetV2 } from "@/nutrition/anchorsRuleset";
import { computeAnchors } from "@/nutrition/computeAnchors";
import { useFlag } from "@/flags/useFlag";
import {
  loadFoodProfileContext,
  mergeProfileWeightTracking,
  type FoodProfileContext,
} from "@/nutrition/foodProfile";
import { summarizeWeightTrend } from "@/nutrition/weightTrend";
import {
  getNutritionCheckin,
  getNutritionCheckinsRange,
  upsertNutritionCheckin,
} from "@/repositories/checkinRepository";
import {
  getBodyWeightLogForDate,
  getBodyWeightLogsRange,
  logTodayBodyWeight,
} from "@/repositories/bodyWeightRepository";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { runFullSync } from "@/sync/engine";

/** Slice D — Food tab with anchors, optional weight tracking, guardrails. */
export const FoodScreen = () => {
  const { t } = useTranslation("nutrition");
  const v3Food = useFlag("v3_food_setup");
  const { run, loading, userId } = useLogAction();
  const date = todayIsoDate();
  const [foodCtx, setFoodCtx] = useState<FoodProfileContext | null>(null);
  const [adherence, setAdherence] = useState<number | null>(null);
  const [hydration, setHydration] = useState<boolean | null>(null);
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);
  const [weightInput, setWeightInput] = useState("");
  const [weightError, setWeightError] = useState<string | undefined>();
  const [optInBusy, setOptInBusy] = useState(false);
  const [weightSummary, setWeightSummary] = useState<ReturnType<typeof summarizeWeightTrend> | null>(
    null,
  );

  const anchors = useMemo(() => {
    if (!foodCtx?.profile) {
      return null;
    }
    const ruleset = v3Food ? bundledAnchorsRulesetV2 : undefined;
    return computeAnchors({
      profile: foodCtx.profile,
      effectiveScreeningStatus: foodCtx.effectiveScreeningStatus,
      obstetricFlag: foodCtx.obstetricFlag,
      ruleset,
      foodSetupCompleted: foodCtx.foodSetupCompleted,
      foodFlags: foodCtx.foodFlags,
    });
  }, [foodCtx, v3Food]);

  const loadTrend = useCallback(
    async (uid: string): Promise<void> => {
      const logs = await getNutritionCheckinsRange(uid, offsetIsoDate(date, -6), date);
      setTrendPoints(
        logs.map((log) => ({
          date: log.date,
          value: log.adherence * 33,
          label: t(`adherence${log.adherence}`),
        })),
      );
    },
    [date, t],
  );

  const reloadContext = useCallback(async (uid: string): Promise<void> => {
    const ctx = await loadFoodProfileContext(uid);
    setFoodCtx(ctx);
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      await reloadContext(userId);
      const existing = await getNutritionCheckin(userId, date);
      if (existing) {
        setAdherence(existing.adherence);
        setHydration(existing.hydration);
      }
      const weightLog = await getBodyWeightLogForDate(userId, date);
      if (weightLog) {
        setWeightInput(String(weightLog.weightKg));
      }
      await loadTrend(userId);
    })().catch(() => undefined);
  }, [userId, date, loadTrend, reloadContext]);

  useEffect(() => {
    if (!userId || !foodCtx?.weightTrackingEnabled || !anchors) {
      setWeightSummary(null);
      return;
    }
    void getBodyWeightLogsRange(userId, offsetIsoDate(date, -21), date)
      .then((logs) =>
        setWeightSummary(
          summarizeWeightTrend(
            logs,
            date,
            anchors.weight_rate.enabled ? anchors.weight_rate.pct_min : null,
            anchors.weight_rate.enabled ? anchors.weight_rate.pct_max : null,
          ),
        ),
      )
      .catch(() => setWeightSummary(null));
  }, [userId, date, foodCtx?.weightTrackingEnabled, anchors]);

  const handleSubmit = async (): Promise<void> => {
    if (!userId || adherence === null) {
      return;
    }
    const saved = await run(async () => {
      await upsertNutritionCheckin(userId, date, adherence, hydration);
    });
    if (saved) {
      await loadTrend(userId).catch(() => undefined);
    }
  };

  const handleWeightSave = async (): Promise<void> => {
    if (!userId || !foodCtx?.weightTrackingEnabled) {
      return;
    }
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
    if (!userId || !foodCtx?.profile || !anchors?.guardrails.weight_tracking_allowed) {
      return;
    }
    if (foodCtx.weightTrackingLocked) {
      return;
    }
    setOptInBusy(true);
    try {
      await patchProfile({ weight_tracking_enabled: checked });
      const user = await getActiveUser();
      if (user) {
        await updateUserProfile(userId, {
          profileJson: mergeProfileWeightTracking(user.profileJson, checked),
        });
      }
      await reloadContext(userId);
    } finally {
      setOptInBusy(false);
    }
  };

  const referralKey =
    foodCtx?.disorderedEatingGuardrail && anchors
      ? "nutrition.referral.disorderedEating"
      : anchors?.guardrails.referral_copy_key;

  const showWeightSection =
    Boolean(anchors?.guardrails.weight_tracking_allowed) &&
    !foodCtx?.weightTrackingLocked &&
    Boolean(foodCtx?.profile);

  return (
    <ScreenScroll>
      <Stack>
        {referralKey ? (
          <Banner message={t(referralKey)} variant="warning" live />
        ) : null}

        <Card>
          <NutritionCheckin
            adherence={adherence}
            hydration={hydration}
            onAdherenceChange={setAdherence}
            onHydrationChange={setHydration}
            onSubmit={() => void handleSubmit()}
            loading={loading}
          />
        </Card>

        {anchors && foodCtx?.profile && !anchors.guardrails.anchors_hidden ? (
          <Card>
            <Text variant="labelLg" accessibilityRole="header">
              {t("nutrition.anchorsTitle", { phase: t(anchors.phase_key) })}
            </Text>
            {!anchors.protein.hidden ? (
              <Text style={styles.block}>
                {t(anchors.protein.context_key, { grams: anchors.protein.display_grams_per_meal })}
              </Text>
            ) : (
              <Text style={styles.block}>{t(anchors.protein.context_key)}</Text>
            )}
            <Text muted style={styles.block}>
              {t(anchors.protein.examples_key)}
            </Text>
            <View style={styles.anchorList}>
              {anchors.anchors.map((item) => (
                <Text key={item.id} variant="meta">
                  · {t(item.copy_key)}
                </Text>
              ))}
            </View>
            {anchors.weight_rate.enabled && !anchors.guardrails.weight_rate_hidden ? (
              <Text variant="meta" style={styles.block}>
                {t("nutrition.weightRateBand", {
                  min: anchors.weight_rate.pct_min,
                  max: anchors.weight_rate.pct_max,
                })}
              </Text>
            ) : null}
          </Card>
        ) : foodCtx?.profile && anchors?.guardrails.referral_copy_key ? (
          <Card>
            <Text muted>{t(anchors.guardrails.referral_copy_key)}</Text>
          </Card>
        ) : (
          <Card>
            <Text muted>{t("anchorsProfileMissing")}</Text>
          </Card>
        )}

        {showWeightSection ? (
          <Card>
            <Checkbox
              label={t("weightTrackingOptIn")}
              checked={foodCtx?.weightTrackingEnabled === true}
              disabled={optInBusy}
              onChange={(value) => void handleOptInChange(value)}
              testID="food-weight-opt-in"
            />
            {foodCtx?.weightTrackingEnabled ? (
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
                {weightSummary?.ready && weightSummary.changePct !== null ? (
                  <Text variant="meta">
                    {t("weightTrendReady", {
                      change: weightSummary.changePct.toFixed(2),
                      min: weightSummary.targetPctMin ?? 0,
                      max: weightSummary.targetPctMax ?? 0,
                    })}
                  </Text>
                ) : (
                  <Text muted>{t("weightTrendPending")}</Text>
                )}
              </Stack>
            ) : null}
          </Card>
        ) : null}

        <Card>
          <TrendMini
            title={t("trendTitle")}
            points={trendPoints}
            emptyMessage={t("emptyTrend")}
          />
        </Card>
      </Stack>
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  block: { marginTop: 8 },
  anchorList: { marginTop: 8, gap: 4 },
});
