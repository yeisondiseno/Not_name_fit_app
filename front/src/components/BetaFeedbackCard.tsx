// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { trackEvent } from "@/analytics/index";
import { getDatabase } from "@/db/database";

const SUBMIT_KEY = "beta_feedback.submitted";

export const BetaFeedbackCard = () => {
  const { t } = useTranslation("profile");
  const [rating, setRating] = useState<"low" | "mid" | "high">("mid");
  const [submitted, setSubmitted] = useState(false);

  const submit = async (): Promise<void> => {
    trackEvent("beta_feedback_submitted", { rating });
    const db = await getDatabase();
    await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
      SUBMIT_KEY,
      rating,
    ]);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Card>
        <Text muted>{t("feedbackThanks")}</Text>
      </Card>
    );
  }

  return (
    <Card>
      <Stack gap="md">
        <Text variant="h3">{t("feedbackTitle")}</Text>
        <Text muted>{t("feedbackBody")}</Text>
        <SegmentedControl
          options={[
            { value: "low" as const, label: t("feedbackLow") },
            { value: "mid" as const, label: t("feedbackMid") },
            { value: "high" as const, label: t("feedbackHigh") },
          ]}
          value={rating}
          onChange={setRating}
        />
        <Button label={t("feedbackSubmit")} onPress={() => void submit()} fullWidth />
      </Stack>
    </Card>
  );
};
