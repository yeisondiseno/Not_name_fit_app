// React
import { useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";
import { YesNoRow } from "@/ui/YesNoRow";

// Utils
import { loadQuestionnaire, questionIds } from "@/screening/questionnaire";
import { deriveStatus } from "@/screening/deriveStatus";

export type HealthCheckAnswers = Record<string, boolean>;

export type HealthCheckProps = {
  progressLabel?: string;
  continueLabel: string;
  continueHint?: string;
  loading?: boolean;
  onContinue: (answers: HealthCheckAnswers, derived: ReturnType<typeof deriveStatus>) => void;
  continueTestID?: string;
};

export const HealthCheck = ({
  progressLabel,
  continueLabel,
  continueHint,
  loading = false,
  onContinue,
  continueTestID = "healthcheck-continue",
}: HealthCheckProps) => {
  const { t } = useTranslation(["onboarding", "common"]);
  const ids = useMemo(() => questionIds(), []);
  const [answers, setAnswers] = useState<Record<string, boolean | null>>(
    Object.fromEntries(ids.map((id) => [id, null])),
  );

  const allAnswered = ids.every((id) => typeof answers[id] === "boolean");
  const derived = allAnswered
    ? deriveStatus(
        loadQuestionnaire(),
        Object.fromEntries(ids.map((id) => [id, Boolean(answers[id])])),
      )
    : null;
  const limited = derived?.status === "limited";
  const obstetric = derived?.requires_obstetric_clearance === true;

  const setAllNo = (): void => {
    setAnswers(Object.fromEntries(ids.map((id) => [id, false])));
  };

  return (
    <>
      {progressLabel ? <Text variant="labelLg">{progressLabel}</Text> : null}
      <Banner message={t("healthCheckHint")} variant="info" />
      {limited ? (
        <Banner
          live
          message={t(obstetric ? "healthCheckReferralQ6" : "healthCheckReferral")}
          variant="warning"
        />
      ) : null}
      <Button
        label={t("healthCheckNone")}
        variant="secondary"
        testID="healthcheck-none"
        onPress={setAllNo}
        fullWidth
      />
      {ids.map((id, index) => (
        <YesNoRow
          key={id}
          label={t(`healthCheck.${id}`)}
          value={answers[id] ?? null}
          onChange={(value) => setAnswers((current) => ({ ...current, [id]: value }))}
          yesLabel={t("common:yes")}
          noLabel={t("common:no")}
          unansweredLabel={t("unanswered")}
          hint={t("healthCheckQuestionHint", { n: index + 1 })}
          testID={`healthcheck-${id}`}
        />
      ))}
      {ids.every((id) => answers[id] === false) ? (
        <Text accessibilityLiveRegion="polite">{t("healthCheckAllNo")}</Text>
      ) : null}
      <Button
        label={continueLabel}
        onPress={() => {
          if (!allAnswered || !derived) {
            return;
          }
          const payload = Object.fromEntries(ids.map((id) => [id, Boolean(answers[id])]));
          onContinue(payload, derived);
        }}
        disabled={!allAnswered}
        keepAccessible
        accessibilityHint={!allAnswered ? continueHint : undefined}
        loading={loading}
        testID={continueTestID}
        fullWidth
      />
    </>
  );
};