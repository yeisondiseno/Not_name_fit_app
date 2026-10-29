// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { fetchCurrentScreening, type ScreeningCurrent } from "@/api/screeningApi";
import { getCurrentScreening } from "@/screening/screeningStore";

// Types
import type { TodayStackParamList } from "@/navigation/types";

export const HealthCheckStatusScreen = () => {
  const { t } = useTranslation(["profile", "onboarding"]);
  const navigation = useNavigation<NativeStackNavigationProp<TodayStackParamList>>();
  const [current, setCurrent] = useState<ScreeningCurrent | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const remote = await fetchCurrentScreening();
        setCurrent(remote);
      } catch {
        const local = await getCurrentScreening();
        if (local) {
          setCurrent({
            status: local.status,
            effective_status: local.effective_status,
            questionnaire_version: "parq7.v1",
            flagged_questions: local.flagged_questions,
            requires_obstetric_clearance: local.requires_obstetric_clearance,
            answered_at: "",
            clearance: null,
          });
        }
      }
    })();
  }, []);

  const limited = current?.effective_status === "limited";
  const flagged = current?.flagged_questions ?? [];

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1" accessibilityRole="header">
          {t("healthCheck")}
        </Text>
        <Card>
          <Text>
            {limited ? t("healthStatusLimited") : t("healthStatusCleared")}
          </Text>
          {flagged.map((id) => (
            <Text key={id} muted>
              {t(`onboarding:healthCheck.${id}`)}
            </Text>
          ))}
        </Card>
        {limited ? (
          <Button
            label={t("clearanceCta")}
            testID="profile-clearance"
            onPress={() => navigation.navigate("ProfileClearance")}
            fullWidth
          />
        ) : null}
        <Button
          label={t("redoHealthCheck")}
          variant="secondary"
          testID="profile-redo-health"
          onPress={() => navigation.navigate("ProfileRedoHealthCheck", { mode: "redo" })}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};
