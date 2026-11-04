// React
import { useCallback, useState } from "react";
// Libraries
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useTrainingHome } from "@/hooks/useTrainingHome";
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { nextFreeDay } from "@/plan/persist";
import { logPlanSession } from "@/plan/sessionLog";
import { movePlanSession } from "@/repositories/planSessionRepository";
import { todayIsoDate } from "@/db/database";

// Types
import type { TrainingStackParamList } from "@/navigation/types";
import type { LocalPlanSession } from "@/domain/types";

export const TrainingWeekScreen = () => {
  const { t, i18n } = useTranslation(["training", "plan", "onboarding"]);
  const navigation = useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const [tick, setTick] = useState(0);
  const home = useTrainingHome(locale, tick);
  const { run } = useLogAction();
  const today = todayIsoDate();

  useFocusEffect(
    useCallback(() => {
      setTick((value) => value + 1);
    }, []),
  );

  const occupied = home.weekSessions.map((session) => session.scheduledOn);
  const statusOf = (session: LocalPlanSession): string => {
    if (home.logsBySession[session.clientId]) {
      return t("weekStatusLogged");
    }
    if (session.scheduledOn < today) {
      return t("weekStatusMissed");
    }
    return t("weekStatusPending");
  };

  const handleSkip = async (session: LocalPlanSession): Promise<void> => {
    if (!home.userId) {
      return;
    }
    await run(
      async () => {
        await logPlanSession({
          userId: home.userId!,
          date: session.scheduledOn,
          kind: session.kind,
          durationMin: session.plannedMinutes,
          rpe: 1,
          planSessionClientId: session.clientId,
          outcome: "skipped",
          bandApplied: home.recovery?.band ?? "green",
        });
      },
      { successMessage: t("skippedSaved") },
    );
    await home.reload();
  };

  const handleMove = async (session: LocalPlanSession): Promise<void> => {
    const free = nextFreeDay(occupied, session.scheduledOn);
    if (!home.userId || !free) {
      return;
    }
    const [y, m, d] = free.split("-").map(Number);
    const js = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).getDay();
    await movePlanSession(home.userId, session.clientId, free, js === 0 ? 7 : js);
    await home.reload();
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2" accessibilityRole="header">
          {t("weekTitle")}
        </Text>
        {home.weekSessions.length === 0 ? (
          <Text muted>{t("noPlan")}</Text>
        ) : (
          home.weekSessions.map((session) => {
            const missed = session.scheduledOn < today && !home.logsBySession[session.clientId];
            const free = nextFreeDay(occupied, session.scheduledOn);
            const sessionName = t(session.nameKey, { ns: "plan" });
            return (
              <Card key={session.clientId}>
                <Stack gap="md">
                  <Text variant="h3" accessibilityRole="header">
                    {sessionName}
                  </Text>
                  <Text muted>
                    {`${t(`onboarding:weekdayName.${session.weekday}`)} · ${session.plannedMinutes} min · ${statusOf(session)}`}
                  </Text>
                  <Button
                    label={t("openSession")}
                    accessibilityLabel={`${t("openSession")}, ${sessionName}`}
                    variant="secondary"
                    onPress={() =>
                      navigation.navigate("TrainingSession", { sessionClientId: session.clientId })
                    }
                    fullWidth
                  />
                  {missed ? (
                    <>
                      {free ? (
                        <Button
                          label={t("moveTo", { date: free })}
                          accessibilityLabel={`${t("moveTo", { date: free })}, ${sessionName}`}
                          onPress={() => void handleMove(session)}
                          fullWidth
                        />
                      ) : null}
                      <Button
                        label={t("skipNeutral")}
                        accessibilityLabel={`${t("skipNeutral")}, ${sessionName}`}
                        accessibilityHint={t("skipHint")}
                        variant="ghost"
                        onPress={() => void handleSkip(session)}
                        fullWidth
                      />
                    </>
                  ) : null}
                </Stack>
              </Card>
            );
          })
        )}
      </Stack>
    </ScreenScroll>
  );
};
