import * as Localization from "expo-localization";
import i18n from "@/i18n";
import { resolveRegion } from "@/units/region";

export const deviceRegionCode = (): string | null =>
  Localization.getLocales()[0]?.regionCode ?? null;

export const safetyKeyToI18n = (fullKey: string): string =>
  fullKey.startsWith("safety.") ? fullKey.slice("safety.".length) : fullKey;

export const translateSafetyKey = (fullKey: string, locale?: string): string => {
  const lng = locale ?? i18n.language;
  return i18n.t(safetyKeyToI18n(fullKey), { ns: "safety", lng });
};

export const emergencyLineForDevice = (locale?: string, regionCode?: string | null): string => {
  const region = resolveRegion(regionCode ?? deviceRegionCode());
  return translateSafetyKey(region.emergency_key, locale);
};

export const crisisLineForDevice = (locale?: string, regionCode?: string | null): string => {
  const region = resolveRegion(regionCode ?? deviceRegionCode());
  return translateSafetyKey(region.crisis_key, locale);
};

export const stopSymptomMessage = (locale?: string, regionCode?: string | null): string => {
  const lng = locale ?? i18n.language;
  return i18n.t("session.stopSymptom", {
    ns: "safety",
    lng,
    emergencyLine: emergencyLineForDevice(lng, regionCode),
  });
};

export const limitedSafetyHint = (locale?: string, regionCode?: string | null): string => {
  const lng = locale ?? i18n.language;
  return i18n.t("limited.hint", {
    ns: "safety",
    lng,
    emergencyLine: emergencyLineForDevice(lng, regionCode),
  });
};

export const blockedSafetyHint = (locale?: string, regionCode?: string | null): string => {
  const lng = locale ?? i18n.language;
  return i18n.t("blocked.hint", {
    ns: "safety",
    lng,
    emergencyLine: emergencyLineForDevice(lng, regionCode),
  });
};