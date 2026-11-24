// React
import { useCallback, useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { AnchorsCard } from "@/food/AnchorsCard";
import { MealsCard } from "@/food/MealsCard";
import { WeightCard } from "@/food/WeightCard";
import { Banner } from "@/ui/Banner";
import { Card } from "@/ui/Card";
import { NutritionCheckin } from "@/ui/NutritionCheckin";
import { Text } from "@/ui/Text";
import { TrendMini, type TrendPoint } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { useFlag } from "@/flags/useFlag";
import { bundledAnchorsRulesetV2 } from "@/nutrition/anchorsRuleset";
import { computeAnchors } from "@/nutrition/computeAnchors";
import { loadFoodProfileContext, type FoodProfileContext } from "@/nutrition/foodProfile";
import { mealsModeFor } from "@/nutrition/meals/mealsMode";
import {
  getNutritionCheckin,
  getNutritionCheckinsRange,
  upsertNutritionCheckin,
} from "@/repositories/checkinRepository";

/** Food tab: today's meals, daily check-in, anchors, optional weight, 7-day trend. */
export const FoodScreen = () => {
  // Hooks
  const { t } = useTranslation("nutrition");
  const v3Food = useFlag("v3_food_setup");
  const { run, loading, userId } = useLogAction();
  const date = todayIsoDate();

  // State
  const [foodCtx, setFoodCtx] = useState<FoodProfileContext | null>(null);
  const [adherence, setAdherence] = useState<number | null>(null);
  const [hydration, setHydration] = useState<boolean | null>(null);
  const [source, setSource] = useState<"meals" | "manual" | null>(null);
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);

  const anchors = useMemo(() => {
    if (!foodCtx?.profile) {
      return null;
    }
    return computeAnchors({
      profile: foodCtx.profile,
      effectiveScreeningStatus: foodCtx.effectiveScreeningStatus,
      obstetricFlag: foodCtx.obstetricFlag,
      ruleset: v3Food ? bundledAnchorsRulesetV2 : undefined,
      foodSetupCompleted: foodCtx.foodSetupCompleted,
      foodFlags: foodCtx.foodFlags,
    });
  }, [foodCtx, v3Food]);

  const mealsMode = useMemo(() => {
    if (!foodCtx) {
      return null;
    }
    const flags = foodCtx.foodFlags;
    return mealsModeFor(
      {
        ed: flags.edSignals || foodCtx.disorderedEatingGuardrail,
        lowEa: flags.lowEaSignals,
        clinical: flags.clinicalExclusion,
        obstetric: flags.obstetricOrLactation || foodCtx.obstetricFlag,
      },
      anchors?.effective_goal ?? "health",
    );
  }, [foodCtx, anchors?.effective_goal]);

  // Actions
  const reloadContext = useCallback(async (uid: string): Promise<void> => {
    setFoodCtx(await loadFoodProfileContext(uid));
  }, []);

  const reloadDay = useCallback(async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const existing = await getNutritionCheckin(userId, date);
    setAdherence(existing?.adherence ?? null);
    setHydration(existing?.hydration ?? null);
    setSource(existing?.adherenceSource ?? null);
    const logs = await getNutritionCheckinsRange(userId, offsetIsoDate(date, -6), date);
    setTrendPoints(logs.map((log) => ({ date: log.date, value: log.adherence * 33, label: t(`adherence${log.adherence}`) })));
  }, [userId, date, t]);

  const onDayChanged = useCallback(() => void reloadDay().catch(() => undefined), [reloadDay]);

  const handleSubmit = async (): Promise<void> => {
    if (!userId || adherence === null) {
      return;
    }
    const saved = await run(async () => {
      await upsertNutritionCheckin(userId, date, adherence, hydration, "manual");
    });
    if (saved) {
      onDayChanged();
    }
  };

  useEffect(() => {
    if (!userId) {
      return;
    }
    void Promise.all([reloadContext(userId), reloadDay()]).catch(() => undefined);
  }, [userId, reloadContext, reloadDay]);

  const referralKey =
    foodCtx?.disorderedEatingGuardrail && anchors
      ? "nutrition.referral.disorderedEating"
      : anchors?.guardrails.referral_copy_key;
  const showWeightSection =
    Boolean(anchors?.guardrails.weight_tracking_allowed) && !foodCtx?.weightTrackingLocked && Boolean(foodCtx?.profile);
  const displayGrams = anchors && !anchors.protein.hidden ? anchors.protein.display_grams_per_meal : null;
  const sourceNote = source === "meals" ? t("meals.dayDerived") : undefined;

  return (
    <ScreenScroll>
      <Stack>
        {referralKey ? <Banner message={t(referralKey)} variant="warning" live /> : null}

        {mealsMode && mealsMode.options !== "off" ? (
          <MealsCard userId={userId} mode={mealsMode} displayGrams={displayGrams} onDayChanged={onDayChanged} />
        ) : mealsMode ? (
          <Card>
            <Text muted>{t("meals.unavailable")}</Text>
            <Text>{t("meals.plateGuide")}</Text>
          </Card>
        ) : null}

        <Card>
          <NutritionCheckin
            adherence={adherence}
            hydration={hydration}
            onAdherenceChange={setAdherence}
            onHydrationChange={setHydration}
            onSubmit={() => void handleSubmit()}
            loading={loading}
            note={sourceNote}
          />
        </Card>

        <AnchorsCard anchors={anchors} hasProfile={Boolean(foodCtx?.profile)} />

        {showWeightSection && userId && anchors ? (
          <WeightCard
            userId={userId}
            anchors={anchors}
            enabled={foodCtx?.weightTrackingEnabled === true}
            onOptInChanged={() => reloadContext(userId)}
          />
        ) : null}

        <Card>
          <TrendMini title={t("trendTitle")} points={trendPoints} emptyMessage={t("emptyTrend")} />
        </Card>
      </Stack>
    </ScreenScroll>
  );
};
