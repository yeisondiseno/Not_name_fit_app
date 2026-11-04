// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { NumberStepper } from "@/ui/NumberStepper";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";

// Utils
import { isoNow } from "@/db/database";
import {
  HEIGHT_CM_DEFAULT,
  HEIGHT_CM_MAX,
  HEIGHT_CM_MIN,
  HEIGHT_CM_STEP,
  WEIGHT_KG_DEFAULT,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
  WEIGHT_KG_STEP,
} from "@/onboarding/limits";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_BODY } from "@/onboarding/screens";
import { trackEvent } from "@/analytics/events";
import { patchProfile } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";

type BodyScreenProps = { mode?: "onboarding" | "edit" };

export const BodyScreen = ({ mode = "onboarding" }: BodyScreenProps) => {
  const { t } = useTranslation(["onboarding", "common", "profile"]);
  const navigation = useNavigation();
  const { variant, screens, goNext } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [weight, setWeight] = useState(WEIGHT_KG_DEFAULT);
  const [height, setHeight] = useState(HEIGHT_CM_DEFAULT);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_BODY, variant });
    }
    void readCachedProfile().then((profile) => {
      if (profile.weight_kg) {
        setWeight(profile.weight_kg);
      }
      if (profile.height_cm) {
        setHeight(profile.height_cm);
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_BODY, screens);

  const handleContinue = async (): Promise<void> => {
    setLoading(true);
    if (mode === "edit") {
      try {
        await patchProfile({ weight_kg: weight, height_cm: height });
      } catch {
        showSnackbar({ tone: "info", message: t("profile:savedLocalOnly") });
      }
      setLoading(false);
      navigation.goBack();
      return;
    }
    await persistOnboardingWrite({
      op: "patch_screen",
      payload: {
        screen: SCREEN_BODY,
        values: { weight_kg: weight, height_cm: height },
        client_updated_at: isoNow(),
      },
      profilePatch: { weight_kg: weight, height_cm: height },
      fromScreen: SCREEN_BODY,
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_BODY, variant });
    setLoading(false);
    goNext(SCREEN_BODY);
  };

  return (
    <OnboardingScaffold
      title={t("bodyTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      loading={loading}
      continueTestID="body-continue"
    >
      <NumberStepper
        label={t("weightLabel")}
        value={weight}
        onChange={setWeight}
        min={WEIGHT_KG_MIN}
        max={WEIGHT_KG_MAX}
        step={WEIGHT_KG_STEP}
        decimals={1}
        unit={t("weightUnit")}
        decrementLabel={t("decrement")}
        incrementLabel={t("increment")}
        testID="body-weight"
      />
      <NumberStepper
        label={t("heightLabel")}
        value={height}
        onChange={setHeight}
        min={HEIGHT_CM_MIN}
        max={HEIGHT_CM_MAX}
        step={HEIGHT_CM_STEP}
        decimals={0}
        unit={t("heightUnit")}
        decrementLabel={t("decrement")}
        incrementLabel={t("increment")}
        testID="body-height"
      />
    </OnboardingScaffold>
  );
};

export const BodyEditScreen = () => <BodyScreen mode="edit" />;
