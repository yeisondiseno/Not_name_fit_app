// React
import { useCallback, useState } from "react";
// Libraries
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useTrainingHome } from "@/hooks/useTrainingHome";

// Types
import type { SessionOutcome } from "@/domain/types";

const OUTCOME_I18N: Record<SessionOutcome, string> = {
  done: "outcomeDone",
  adjusted: "outcomeAdjusted",
  skipped: "outcomeSkipped",
  replaced: "outcomeReplaced",
  partial: "outcomePartial",
};

export const TrainingHistoryScreen = () => {
  const { t, i18n } = useTranslation(["training", "exercise"]);
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const [tick, setTick] = useState(0);
  const home = useTrainingHome(locale, tick);
  const dateFormat = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  useFocusEffect(
    useCallback(() => {
      setTick((value) => value + 1);
    }, []),
  );

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2" accessibilityRole="header">
          {t("historyTitle")}
        </Text>
        {!home.hasExerciseDetail ? <Text muted>{t("progressHint")}</Text> : null}
        <Card>
          <Stack gap="md">
            {home.history.length === 0 ? (
              <Text muted>{t("emptyHistory")}</Text>
            ) : (
              home.history.map((log) => (
                <Text key={log.id} variant="meta">
                  {t("exercise:historyItem", {
                    date: dateFormat.format(new Date(`${log.date}T12:00:00`)),
                    type: t(`exercise:type_${log.type}`),
                    minutes: log.durationMin,
                    rpe: log.rpe,
                  })}
                  {log.outcome ? ` · ${t(OUTCOME_I18N[log.outcome])}` : ""}
                </Text>
              ))
            )}
          </Stack>
        </Card>
      </Stack>
    </ScreenScroll>
  );
};
