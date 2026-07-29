// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { NutritionCheckin } from "@/ui/NutritionCheckin";
import { TrendMini } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";
import {
  getNutritionCheckin,
  getNutritionCheckinsRange,
  upsertNutritionCheckin,
} from "@/repositories/checkinRepository";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

export const NutritionScreen = () => {
  const { t, i18n } = useTranslation("nutrition");
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const date = todayIsoDate();
  const [adherence, setAdherence] = useState(2);
  const [hydration, setHydration] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [trendPoints, setTrendPoints] = useState<{ date: string; value: number }[]>([]);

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
      const from = offsetIsoDate(date, -6);
      const logs = await getNutritionCheckinsRange(userId, from, date);
      setTrendPoints(logs.map((log) => ({ date: log.date, value: log.adherence * 33 })));
    })();
  }, [userId, date]);

  const handleSubmit = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    await upsertNutritionCheckin(userId, date, adherence, hydration);
    await computeAndPersistRecoveryIndex(userId, date, locale);
    const from = offsetIsoDate(date, -6);
    const logs = await getNutritionCheckinsRange(userId, from, date);
    setTrendPoints(logs.map((log) => ({ date: log.date, value: log.adherence * 33 })));
    setLoading(false);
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
