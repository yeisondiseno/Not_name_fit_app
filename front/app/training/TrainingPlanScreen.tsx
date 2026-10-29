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

// Utils
import { getPlanSessionsForPlan } from "@/repositories/planSessionRepository";

// Types
import type { LocalPlanSession } from "@/domain/types";

export const TrainingPlanScreen = () => {
  const { t, i18n } = useTranslation(["training", "plan", "onboarding"]);
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const [tick, setTick] = useState(0);
  const home = useTrainingHome(locale, tick);
  const [sessions, setSessions] = useState<LocalPlanSession[]>([]);

  useFocusEffect(
    useCallback(() => {
      setTick((value) => value + 1);
      if (!home.userId || !home.plan) {
        setSessions([]);
        return;
      }
      void getPlanSessionsForPlan(home.userId, home.plan.id).then(setSessions);
    }, [home.userId, home.plan]),
  );

  const byWeek = sessions.reduce<Record<number, LocalPlanSession[]>>((acc, session) => {
    const list = acc[session.weekIndex] ?? [];
    list.push(session);
    acc[session.weekIndex] = list;
    return acc;
  }, {});

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2" accessibilityRole="header">
          {t("planTitle")}
        </Text>
        {!home.plan ? (
          <Text muted>{t("noPlan")}</Text>
        ) : (
          <>
            <Text muted>
              {t("mesocycle", { week: home.weekSessions[0]?.weekIndex ?? 1, total: home.plan.mesocycleWeeks })}
            </Text>
            <Text muted>{t("progressHint")}</Text>
            {Object.keys(byWeek)
              .map(Number)
              .sort((left, right) => left - right)
              .map((week) => (
                <Card key={week}>
                  <Stack gap="md">
                    <Text variant="h3" accessibilityRole="header">
                      {week === home.plan?.mesocycleWeeks
                        ? t("deloadWeek")
                        : t("mesocycle", { week, total: home.plan?.mesocycleWeeks ?? week })}
                    </Text>
                    {(byWeek[week] ?? []).map((session) => (
                      <Text key={session.clientId} muted>
                        {`${t(`onboarding:weekdayName.${session.weekday}`)} · ${t(session.nameKey, { ns: "plan" })} · ${session.plannedMinutes} min`}
                      </Text>
                    ))}
                  </Stack>
                </Card>
              ))}
          </>
        )}
      </Stack>
    </ScreenScroll>
  );
};
