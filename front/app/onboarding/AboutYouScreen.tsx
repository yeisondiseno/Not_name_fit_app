// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import * as Localization from "expo-localization";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { NumberStepper } from "@/ui/NumberStepper";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";
import { YearPicker } from "@/ui/YearPicker";

// Utils
import { isoNow } from "@/db/database";
import {
  BIRTH_YEAR_DEFAULT_OFFSET,
  BIRTH_YEAR_MIN,
  HEIGHT_CM_DEFAULT,
  HEIGHT_CM_MAX,
  HEIGHT_CM_MIN,
  SEX_OPTIONS,
  WEIGHT_KG_DEFAULT,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
} from "@/onboarding/limits";
import {
  birthDateFromParts,
  currentUtcYear,
  isMinorOnBirthDate,
  isUnderAge,
  isValidBirthYear,
} from "@/onboarding/ageGate";
import { patchOnboarding } from "@/api/onboardingApi";
import { applyOnboardingState } from "@/onboarding/reconcile";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { wipeOnboardingBlock } from "@/onboarding/wipeOnBlock";
import { progressForScreen, SCREEN_ABOUT_YOU } from "@/onboarding/screens";
import { trackEvent, flushAgeGateBuffer } from "@/analytics/events";
import { patchProfile } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { useFlag } from "@/flags/useFlag";
import { resolveRegion } from "@/units/region";
import { quantityInRange, type Quantity } from "@/units/convert";

// Types
import type { Sex, UnitSystem } from "@/domain/types";

type AboutYouScreenProps = {
  mode?: "onboarding" | "edit";
};

const regionCode = (): string | null =>
  Localization.getLocales()[0]?.regionCode?.toUpperCase() ?? null;

export const AboutYouScreen = ({ mode = "onboarding" }: AboutYouScreenProps) => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation();
  const v3Minimal = useFlag("v3_onboarding_minimal");
  const { variant, screens, goNext, completeScreen } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const yearNow = currentUtcYear();
  const defaultUnitSystem = useMemo(
    () => resolveRegion(regionCode()).unit_system_default,
    [],
  );
  const [birthYear, setBirthYear] = useState(yearNow - BIRTH_YEAR_DEFAULT_OFFSET);
  const [birthMonth, setBirthMonth] = useState(1);
  const [birthDay, setBirthDay] = useState(1);
  const [sex, setSex] = useState<Sex | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(defaultUnitSystem);
  const [weightValue, setWeightValue] = useState(
    defaultUnitSystem === "imperial" ? 155 : WEIGHT_KG_DEFAULT,
  );
  const [heightValue, setHeightValue] = useState(
    defaultUnitSystem === "imperial" ? 66 : HEIGHT_CM_DEFAULT,
  );
  const [loading, setLoading] = useState(false);

  const weightUnit = unitSystem === "imperial" ? "lb" : "kg";
  const heightUnit = unitSystem === "imperial" ? "in" : "cm";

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
      if (profile.unit_system) {
        setUnitSystem(profile.unit_system as UnitSystem);
      }
      if (profile.weight?.value) {
        setWeightValue(profile.weight.value);
      } else if (profile.weight_kg) {
        setWeightValue(profile.weight_kg);
      }
      if (profile.height?.value) {
        setHeightValue(profile.height.value);
      } else if (profile.height_cm) {
        setHeightValue(profile.height_cm);
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_ABOUT_YOU, screens);

  const bodyQuantityValid = (): boolean => {
    const weight: Quantity = { value: weightValue, unit: weightUnit };
    const height: Quantity = { value: heightValue, unit: heightUnit };
    return quantityInRange(weight, "body_weight") && quantityInRange(height, "body_height");
  };

  const handleContinueV2 = async (): Promise<void> => {
    if (!sex || !isValidBirthYear(birthYear, yearNow)) {
      return;
    }
    setLoading(true);
    if (isUnderAge(birthYear, yearNow)) {
      await wipeOnboardingBlock();
      await persistOnboardingWrite({
        op: "patch_screen",
        payload: {},
        profilePatch: { birth_year: birthYear, sex },
        accountState: "blocked",
        skipOutbox: true,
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

  const handleContinueV3 = async (): Promise<void> => {
    const isoDate = birthDateFromParts(birthYear, birthMonth, birthDay);
    if (!sex || !isoDate || !bodyQuantityValid()) {
      return;
    }
    setLoading(true);
    const deviceRegion = regionCode();
    const values = {
      sex: sex === "prefer_not_to_say" ? sex : sex,
      birth_date: isoDate,
      weight: { value: weightValue, unit: weightUnit },
      height: { value: heightValue, unit: heightUnit },
      unit_system: unitSystem,
      device_region: deviceRegion,
    };
    if (sex === "prefer_not_to_say") {
      setLoading(false);
      return;
    }
    if (isMinorOnBirthDate(isoDate)) {
      await wipeOnboardingBlock();
      await persistOnboardingWrite({
        op: "patch_screen",
        payload: {},
        accountState: "blocked",
        skipOutbox: true,
      });
      try {
        const state = await patchOnboarding({
          screen: SCREEN_ABOUT_YOU,
          values,
          client_updated_at: isoNow(),
        });
        await applyOnboardingState(state);
      } catch {
        /* Offline: local blocked state stands; no durable DOB copy. */
      }
      setLoading(false);
      return;
    }
    await completeScreen(SCREEN_ABOUT_YOU, "patch_screen", {
      screen: SCREEN_ABOUT_YOU,
      values,
      client_updated_at: isoNow(),
    }, {
      sex,
      birth_year: birthYear,
      unit_system: unitSystem,
      weight: values.weight,
      height: values.height,
    }, {
      completedAt: isoNow(),
      accountState: "active",
    });
    trackEvent("about_you_saved");
    trackEvent("unit_system_chosen", { changed_from_default: unitSystem !== defaultUnitSystem });
    flushAgeGateBuffer();
    setLoading(false);
  };

  const handleContinue = () => {
    if (v3Minimal && mode === "onboarding") {
      void handleContinueV3();
      return;
    }
    void handleContinueV2();
  };

  const sexOptions = (v3Minimal ? (["female", "male"] as const) : SEX_OPTIONS).map((value) => ({
    value,
    label: t(`sex.${value}`),
  }));

  const unitOptions = [
    { value: "metric" as const, label: t("units.metric") },
    { value: "imperial" as const, label: t("units.imperial") },
  ];

  const weightBounds =
    unitSystem === "imperial"
      ? { min: 66.2, max: 551.1, step: 0.1 }
      : { min: WEIGHT_KG_MIN, max: WEIGHT_KG_MAX, step: 0.1 };
  const heightBounds =
    unitSystem === "imperial"
      ? { min: 48, max: 90, step: 1 }
      : { min: HEIGHT_CM_MIN, max: HEIGHT_CM_MAX, step: 1 };

  return (
    <OnboardingScaffold
      title={t("aboutYouTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={handleContinue}
      continueDisabled={
        !sex || (v3Minimal && mode === "onboarding" ? !bodyQuantityValid() : false)
      }
      loading={loading}
      continueTestID="aboutyou-continue"
    >
      {v3Minimal && mode === "onboarding" ? (
        <>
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
          <NumberStepper
            label={t("birthMonthLabel")}
            value={birthMonth}
            onChange={setBirthMonth}
            min={1}
            max={12}
            step={1}
            decrementLabel={t("decrement")}
            incrementLabel={t("increment")}
          />
          <NumberStepper
            label={t("birthDayLabel")}
            value={birthDay}
            onChange={setBirthDay}
            min={1}
            max={31}
            step={1}
            decrementLabel={t("decrement")}
            incrementLabel={t("increment")}
          />
        </>
      ) : (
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
      )}
      <Text variant="labelLg">{t("sexLabel")}</Text>
      <SegmentedControl options={sexOptions} value={sex} onChange={setSex} vertical />
      {v3Minimal && mode === "onboarding" ? (
        <>
          <Text variant="labelLg">{t("unitSystemLabel")}</Text>
          <SegmentedControl
            options={unitOptions}
            value={unitSystem}
            onChange={setUnitSystem}
          />
          <NumberStepper
            label={t("weightLabel", { unit: weightUnit })}
            value={weightValue}
            onChange={setWeightValue}
            min={weightBounds.min}
            max={weightBounds.max}
            step={weightBounds.step}
            decrementLabel={t("decrement")}
            incrementLabel={t("increment")}
          />
          <NumberStepper
            label={t("heightLabel", { unit: heightUnit })}
            value={heightValue}
            onChange={setHeightValue}
            min={heightBounds.min}
            max={heightBounds.max}
            step={heightBounds.step}
            decrementLabel={t("decrement")}
            incrementLabel={t("increment")}
          />
        </>
      ) : null}
    </OnboardingScaffold>
  );
};

export const AboutYouEditScreen = () => <AboutYouScreen mode="edit" />;