// React
import { useEffect, useState } from "react";
// React Native
import { Linking, Pressable } from "react-native";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import * as Crypto from "expo-crypto";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { postConsent } from "@/api/onboardingApi";
import { applyOnboardingState } from "@/onboarding/reconcile";
import { persistOnboardingWrite } from "@/onboarding/useOnboardingState";
import { policyUrlFor } from "@/onboarding/policy";
import { POLICY_VERSION } from "@/onboarding/limits";
import { variantForFlag } from "@/onboarding/screens";
import { getFlag } from "@/flags/flags";
import { trackEvent } from "@/analytics/events";
import { wipeOnboardingBlock } from "@/onboarding/wipeOnBlock";
import { useSessionStore } from "@/stores/appStores";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

export const ConsentScreen = () => {
  const { t, i18n } = useTranslation(["onboarding", "common"]);
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList, "Consent">>();
  const variant = useSessionStore((state) => state.onboardingVariant);
  const setSession = useSessionStore((state) => state.setSession);
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const [health, setHealth] = useState(false);
  const [age, setAge] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    trackEvent("onboarding_screen_viewed", { screen_index: 0, variant });
  }, [variant]);

  const handleAccept = async (): Promise<void> => {
    if (!health || !age) {
      return;
    }
    setLoading(true);
    const pinVariant = variantForFlag(
      getFlag("onboarding_body_sleep"),
      getFlag("v3_onboarding_minimal"),
    );
    const user = await getActiveUser();
    if (user) {
      await updateUserProfile(user.id, {
        onboardingVariant: pinVariant,
        consentGrantedAt: isoNow(),
      });
    }
    setSession({ onboardingVariant: pinVariant, consentGranted: true, onboardingStep: 1 });
    await persistOnboardingWrite({
      op: "consent",
      payload: {
        client_id: Crypto.randomUUID(),
        policy_version: POLICY_VERSION,
        policy_locale: locale,
        age_confirmed: true,
      },
      accountState: "onboarding",
      onboardingStep: 1,
      consentGrantedAt: isoNow(),
    });
    trackEvent("consent_accepted");
    trackEvent("onboarding_screen_completed", { screen_index: 0, variant: pinVariant });
    setLoading(false);
    navigation.navigate("AboutYou");
  };

  const handleUnder18 = async (): Promise<void> => {
    setLoading(true);
    await wipeOnboardingBlock();
    await persistOnboardingWrite({
      op: "consent",
      payload: {},
      accountState: "blocked",
      onboardingStep: 0,
      skipOutbox: true,
    });
    try {
      const state = await postConsent({
        client_id: Crypto.randomUUID(),
        policy_version: POLICY_VERSION,
        policy_locale: locale,
        age_confirmed: false,
      });
      await applyOnboardingState(state);
    } catch {
      /* Offline: local blocked state stands; server block syncs on next online session. */
    }
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("consentTitle")}
      continueLabel={t("consentAccept")}
      onContinue={() => void handleAccept()}
      continueDisabled={!health || !age}
      continueHint={t("continueHintConsent")}
      loading={loading}
      continueTestID="consent-accept"
      footer={
        <Button
          label={t("consentUnder18")}
          variant="ghost"
          testID="consent-under18"
          onPress={() => void handleUnder18()}
          fullWidth
        />
      }
    >
      <Card>
        <Text>{t("consentBody")}</Text>
      </Card>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t("consentPolicy")}
        accessibilityHint={t("policyLinkHint")}
        onPress={() => void Linking.openURL(policyUrlFor(locale))}
      >
        <Text variant="labelLg" accessible={false} style={{ textDecorationLine: "underline" }}>
          {t("consentPolicy")}
        </Text>
      </Pressable>
      <Stack gap="md">
        <Checkbox
          label={t("consentHealth")}
          checked={health}
          onChange={setHealth}
          testID="consent-health"
        />
        <Checkbox label={t("consentAge")} checked={age} onChange={setAge} testID="consent-age" />
      </Stack>
    </OnboardingScaffold>
  );
};
