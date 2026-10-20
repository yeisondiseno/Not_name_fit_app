// React
import { useCallback, useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { NutritionCheckin } from "@/ui/NutritionCheckin";
import { TrendMini, type TrendPoint } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import {
  getNutritionCheckin,
  getNutritionCheckinsRange,
  upsertNutritionCheckin,
} from "@/repositories/checkinRepository";

export const NutritionScreen = () => {
  const { t } = useTranslation("nutrition");
  const { run, loading, userId } = useLogAction();
  const date = todayIsoDate();
  const [adherence, setAdherence] = useState<number | null>(null);
  const [hydration, setHydration] = useState<boolean | null>(null);
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);

  const loadTrend = useCallback(
    async (uid: string): Promise<void> => {
      const logs = await getNutritionCheckinsRange(uid, offsetIsoDate(date, -6), date);
      setTrendPoints(
        logs.map((log) => ({
          date: log.date,
          value: log.adherence * 33,
          label: t(`adherence${log.adherence}`),
        })),
      );
    },
    [date, t],
  );

  // External system: local SQLite reads for today's answers and the 7-day trend.
  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const existing = await getNutritionCheckin(userId, date);
      if (existing) {
        setAdherence(existing.adherence);
        setHydration(existing.hydration);
      }
      await loadTrend(userId);
    })().catch(() => undefined);
  }, [userId, date, loadTrend]);

  const handleSubmit = async (): Promise<void> => {
    if (!userId || adherence === null) {
      return;
    }
    const saved = await run(async () => {
      await upsertNutritionCheckin(userId, date, adherence, hydration);
    });
    if (saved) {
      await loadTrend(userId).catch(() => undefined);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Card>
          <NutritionCheckin
            adherence={adherence}
            hydration={hydration}
            onAdherenceChange={setAdherence}
            onHydrationChange={setHydration}
            onSubmit={() => void handleSubmit()}
            loading={loading}
          />
        </Card>
        <Card>
          <TrendMini
            title={t("trendTitle")}
            points={trendPoints}
            emptyMessage={t("emptyTrend")}
          />
        </Card>
      </Stack>
    </ScreenScroll>
  );
};
