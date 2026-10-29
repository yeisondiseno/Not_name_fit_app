// Types
import type { AppLocale } from "@/i18n";

const POLICY_URL: Record<AppLocale, string> = {
  es: "https://notnamefit.app/es/privacidad",
  en: "https://notnamefit.app/en/privacy",
};

export const policyUrlFor = (locale: AppLocale): string => POLICY_URL[locale] ?? POLICY_URL.es;
