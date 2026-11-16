// Libraries
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import checkinEn from "./locales/en/checkin.json";
import coachEn from "./locales/en/coach.json";
import commonEn from "./locales/en/common.json";
import exerciseEn from "./locales/en/exercise.json";
import nutritionEn from "./locales/en/nutrition.json";
import onboardingEn from "./locales/en/onboarding.json";
import painEn from "./locales/en/pain.json";
import planEn from "./locales/en/plan.json";
import profileEn from "./locales/en/profile.json";
import sleepEn from "./locales/en/sleep.json";
import todayEn from "./locales/en/today.json";
import safetyEn from "./locales/en/safety.json";
import trainingEn from "./locales/en/training.json";
import checkinEs from "./locales/es/checkin.json";
import coachEs from "./locales/es/coach.json";
import commonEs from "./locales/es/common.json";
import exerciseEs from "./locales/es/exercise.json";
import nutritionEs from "./locales/es/nutrition.json";
import onboardingEs from "./locales/es/onboarding.json";
import painEs from "./locales/es/pain.json";
import planEs from "./locales/es/plan.json";
import profileEs from "./locales/es/profile.json";
import sleepEs from "./locales/es/sleep.json";
import todayEs from "./locales/es/today.json";
import safetyEs from "./locales/es/safety.json";
import trainingEs from "./locales/es/training.json";

export type AppLocale = "es" | "en";

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? "es";
const fallbackLocale: AppLocale = deviceLocale.startsWith("en") ? "en" : "es";

void i18n.use(initReactI18next).init({
  resources: {
    es: {
      common: commonEs,
      onboarding: onboardingEs,
      today: todayEs,
      sleep: sleepEs,
      exercise: exerciseEs,
      nutrition: nutritionEs,
      coach: coachEs,
      profile: profileEs,
      checkin: checkinEs,
      plan: planEs,
      training: trainingEs,
      safety: safetyEs,
      pain: painEs,
    },
    en: {
      common: commonEn,
      onboarding: onboardingEn,
      today: todayEn,
      sleep: sleepEn,
      exercise: exerciseEn,
      nutrition: nutritionEn,
      coach: coachEn,
      profile: profileEn,
      checkin: checkinEn,
      plan: planEn,
      training: trainingEn,
      safety: safetyEn,
      pain: painEn,
    },
  },
  lng: fallbackLocale,
  fallbackLng: "es",
  defaultNS: "common",
  interpolation: { escapeValue: false },
});

export const setAppLocale = (locale: AppLocale): void => {
  void i18n.changeLanguage(locale);
};

export default i18n;
