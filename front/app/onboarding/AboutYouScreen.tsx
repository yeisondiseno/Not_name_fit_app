// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";
import { YearPicker } from "@/ui/YearPicker";

// Utils
import { isoNow } from "@/db/database";
import { BIRTH_YEAR_DEFAULT_OFFSET, BIRTH_YEAR_MIN, SEX_OPTIONS } from "@/onboarding/limits";
import { currentUtcYear, isUnderAge, isValidBirthYear } from "@/onboarding/ageGate";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_ABOUT_YOU } from "@/onboarding/screens";
import { trackEvent, flushAgeGateBuffer, markBlocked } from "@/analytics/events";
import { patchProfile } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { Sex } from "@/domain/types";

type AboutYouScreenProps = {
  mode?: "onboarding" | "edit";
};

export const AboutYouScreen = ({ mode = "onboarding" }: AboutYouScreenProps) => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation();
  const { variant, screens, goNext } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const yearNow = currentUtcYear();
  const [birthYear, setBirthYear] = useState(yearNow - BIRTH_YEAR_DEFAULT_OFFSET);
  const [sex, setSex] = useState<Sex | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_ABOUT_YOU, variant });
    }
    void readCachedProfile().then((profile) => {
      if (profile.birth_year) {
        setBirthYear(profile.birth_year);
      }
      if (profile.sex) {
        setSex(profile.sex);
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_ABOUT_YOU, screens);

  const handleContinue = async (): Promise<void> => {
    if (!sex || !isValidBirthYear(birthYear, yearNow)) {
      return;
    }
    setLoading(true);
    if (isUnderAge(birthYear, yearNow)) {
      markBlocked();
      await persistOnboardingWrite({
        op: "patch_screen",
        payload: {
          screen: SCREEN_ABOUT_YOU,
          values: { birth_year: birthYear, sex },
          client_updated_at: isoNow(),
        },
        profilePatch: { birth_year: birthYear, sex },
        accountState: "blocked",
      });
      setLoading(false);
      return;
    }
    if (mode === "edit") {
      try {
        await patchProfile({ birth_year: birthYear, sex });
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
        screen: SCREEN_ABOUT_YOU,
        values: { birth_year: birthYear, sex },
        client_updated_at: isoNow(),
      },
      profilePatch: { birth_year: birthYear, sex },
      fromScreen: SCREEN_ABOUT_YOU,
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_ABOUT_YOU, variant });
    flushAgeGateBuffer();
    setLoading(false);
    goNext(SCREEN_ABOUT_YOU);
  };

  const sexOptions = SEX_OPTIONS.map((value) => ({ value, label: t(`sex.${value}`) }));

  return (
    <OnboardingScaffold
      title={t("aboutYouTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      continueDisabled={!sex}
      loading={loading}
      continueTestID="aboutyou-continue"
    >
      <YearPicker
        label={t("birthYearLabel")}
        value={birthYear}
        onChange={setBirthYear}
        min={BIRTH_YEAR_MIN}
        max={yearNow}
        decrementLabel={t("decrement")}
        incrementLabel={t("increment")}
        testID="aboutyou-year"
      />
      <Text variant="labelLg">{t("sexLabel")}</Text>
      <SegmentedControl options={sexOptions} value={sex} onChange={setSex} vertical />
    </OnboardingScaffold>
  );
};

export const AboutYouEditScreen = () => <AboutYouScreen mode="edit" />;
