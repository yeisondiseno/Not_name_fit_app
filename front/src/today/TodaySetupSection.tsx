// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { AppIcons } from "@/ui/icons";

// Utils
import { useFlag } from "@/flags/useFlag";
import { FOOD_STEP_DONE } from "@/setup/foodSteps";
import { useBlockGate } from "@/setup/useBlockGate";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { useSessionStore } from "@/stores/appStores";

/** Block setup entry points (TRD §9.7). */
export const TodaySetupSection = () => {
  const { t } = useTranslation(["today", "nutrition"]);
  const v3 = useFlag("v3_onboarding_minimal");
  const v3Food = useFlag("v3_food_setup");
  const v3Sleep = useFlag("v3_sleep_setup");
  const onboardingComplete = useSessionStore((s) => s.onboardingComplete);
  const onboardingVariant = useSessionStore((s) => s.onboardingVariant);
  const foodSetupStep = useSessionStore((s) => s.foodSetupStep);
  const sleepSetupStep = useSessionStore((s) => s.sleepSetupStep);
  const { redirectIfNeeded, trainingBlocked } = useBlockGate();

  if (!v3 || !onboardingComplete) {
    return null;
  }

  const foodPending = v3Food && (foodSetupStep ?? 0) < FOOD_STEP_DONE;
  const sleepPending = v3Sleep && (sleepSetupStep ?? 0) < SLEEP_STEP_DONE;
  const v2FinishFood = foodPending && onboardingVariant !== "v3";

  const rows: { block: "training" | "food" | "sleep"; icon: typeof AppIcons.exercise; pending: boolean }[] = [
    { block: "training", icon: AppIcons.exercise, pending: trainingBlocked },
    { block: "food", icon: AppIcons.nutrition, pending: foodPending || v2FinishFood },
    { block: "sleep", icon: AppIcons.sleep, pending: sleepPending },
  ];

  if (!rows.some((row) => row.pending)) {
    return null;
  }

  return (
    <Card>
      {v2FinishFood ? (
        <Banner
          message={t("nutrition:nutrition.referral.finishFoodSetup")}
          variant="info"
          live
        />
      ) : null}
      {rows.map(({ block, icon, pending }, index) => (
        <ListRow
          key={block}
          icon={icon}
          title={t(`setup.${block}.title`)}
          supporting={pending ? t("setup.setUp") : t("setup.complete", { defaultValue: "" })}
          divider={index > 0}
          disabled={!pending}
          testID={`today-setup-${block}`}
          onPress={() => {
            if (pending) {
              void redirectIfNeeded(block);
            }
          }}
        />
      ))}
    </Card>
  );
};