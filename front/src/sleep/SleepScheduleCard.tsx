// React
import { useEffect, useState } from "react";
// React Native
import { Linking } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Sheet } from "@/ui/Sheet";
import { SwitchRow } from "@/ui/SwitchRow";
import { Text } from "@/ui/Text";
import { Stack } from "@/ui/layout/Stack";

// Utils
import {
  bedtimeFor,
  DEFAULT_WIND_DOWN_LEAD,
  lastCoffeeTime,
  WIND_DOWN_LEADS,
  windDownAt,
} from "@/domain/sleepSchedule";
import {
  cancelWindDown,
  getNotificationAccess,
  openClockAlarm,
  requestNotificationAccess,
  scheduleWindDown,
} from "@/notifications/sleepReminders";
import { saveSleepSchedulePrefs, type SleepSchedulePrefs } from "@/repositories/sleepScheduleRepository";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types (module-local)
type SheetKind = "notifPriming" | "notifBlocked" | "alarm" | "alarmConfirm" | "alarmManual";

type SleepScheduleCardProps = {
  userId: string;
  wakeTime: string;
  target: number;
  prefs: SleepSchedulePrefs;
  onPrefsChange: (prefs: SleepSchedulePrefs) => void;
  onEdit: () => void;
};

export const SleepScheduleCard = ({
  userId,
  wakeTime,
  target,
  prefs,
  onPrefsChange,
  onEdit,
}: SleepScheduleCardProps) => {
  const { t } = useTranslation(["sleep", "common"]);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [pendingLead, setPendingLead] = useState(DEFAULT_WIND_DOWN_LEAD);
  const bedtime = bedtimeFor(wakeTime, target);
  const lead = prefs.windDownLeadMin;

  const save = async (patch: Partial<SleepSchedulePrefs>): Promise<void> => {
    onPrefsChange(await saveSleepSchedulePrefs(userId, patch));
  };

  // External system: keep the OS notification in step with the schedule and lead time.
  useEffect(() => {
    if (lead === null) {
      return;
    }
    void scheduleWindDown({
      time: windDownAt(bedtime, lead),
      title: t("winddown.notifTitle"),
      body: t("winddown.notifBody"),
      channelName: t("winddown.channel"),
    }).catch(() => undefined);
  }, [bedtime, lead, t]);

  const turnOn = async (leadMin: number): Promise<void> => {
    await save({ windDownLeadMin: leadMin });
    showSnackbar({ tone: "success", message: t("winddown.saved", { time: windDownAt(bedtime, leadMin) }) });
  };

  const toggleReminder = async (on: boolean): Promise<void> => {
    if (!on) {
      await cancelWindDown().catch(() => undefined);
      await save({ windDownLeadMin: null });
      return;
    }
    const access = await getNotificationAccess();
    const next: Record<typeof access, () => void | Promise<void>> = {
      granted: () => turnOn(pendingLead),
      can_ask: () => setSheet("notifPriming"),
      blocked: () => setSheet("notifBlocked"),
      unavailable: () => showSnackbar({ tone: "info", message: t("perm.unavailable") }),
    };
    await next[access]();
  };

  const allowNotifications = async (): Promise<void> => {
    const access = await requestNotificationAccess(t("winddown.channel"));
    setSheet(access === "blocked" ? "notifBlocked" : null);
    if (access === "granted") {
      await turnOn(pendingLead);
    }
  };

  const confirmAlarm = async (): Promise<void> => {
    setSheet(null);
    await save({ wakeAlarmSavedAt: new Date().toISOString() });
  };

  const openClock = async (): Promise<void> => {
    const result = await openClockAlarm(wakeTime, t("alarm.label"));
    setSheet(result === "opened" ? "alarmConfirm" : "alarmManual");
  };

  const sheetText: Record<SheetKind, { title: string; body: string }> = {
    notifPriming: { title: t("perm.notif.title"), body: t("perm.notif.body", { lead: pendingLead }) },
    notifBlocked: { title: t("winddown.title"), body: t("perm.notif.blocked") },
    alarm: { title: t("alarm.title"), body: t("alarm.body", { time: wakeTime }) },
    alarmConfirm: { title: t("alarm.row"), body: t("alarm.confirmQ") },
    alarmManual: { title: t("alarm.row"), body: t("alarm.manual", { time: wakeTime }) },
  };
  const current = sheet ? sheetText[sheet] : null;

  return (
    <>
      <Card>
        <Stack>
          <Text variant="h3">{t("schedule.cardTitle")}</Text>
          <Text>{t("schedule.wake", { time: wakeTime })}</Text>
          <Text>{t("schedule.inBedBy", { target, time: bedtime })}</Text>
          <Text muted>{t("schedule.lastCoffee", { time: lastCoffeeTime(bedtime) })}</Text>
          <Button label={t("schedule.edit")} variant="ghost" onPress={onEdit} testID="sleep-schedule-edit" />
          <SwitchRow
            label={t("winddown.title")}
            supporting={
              lead === null
                ? t("winddown.off")
                : t("winddown.on", { time: windDownAt(bedtime, lead), lead })
            }
            value={lead !== null}
            onValueChange={(on) => void toggleReminder(on)}
            testID="sleep-winddown-switch"
          />
          <SegmentedControl
            label={t("winddown.lead")}
            options={WIND_DOWN_LEADS.map((min) => ({
              value: String(min),
              label: t("winddown.leadOption", { min }),
            }))}
            value={String(lead ?? pendingLead)}
            onChange={(value) => {
              setPendingLead(Number(value));
              if (lead !== null) {
                void turnOn(Number(value));
              }
            }}
          />
          <Text variant="labelLg">{t("alarm.row")}</Text>
          <Text muted>{prefs.wakeAlarmSavedAt ? t("alarm.saved") : t("alarm.none")}</Text>
          <Button
            label={t("alarm.set")}
            variant="secondary"
            onPress={() => setSheet("alarm")}
            fullWidth
            testID="sleep-alarm-set"
          />
        </Stack>
      </Card>
      <Sheet title={current?.title} visible={current !== null} onClose={() => setSheet(null)}>
        <Stack>
          <Text>{current?.body}</Text>
          {sheet === "notifPriming" ? (
            <>
              <Button label={t("perm.notif.allow")} onPress={() => void allowNotifications()} fullWidth />
              <Button label={t("perm.notif.notNow")} variant="ghost" onPress={() => setSheet(null)} fullWidth />
            </>
          ) : null}
          {sheet === "notifBlocked" ? (
            <Button label={t("perm.openSettings")} onPress={() => void Linking.openSettings()} fullWidth />
          ) : null}
          {sheet === "alarm" ? (
            <>
              <Button label={t("alarm.open")} onPress={() => void openClock()} fullWidth testID="sleep-alarm-open" />
              <Button label={t("perm.notif.notNow")} variant="ghost" onPress={() => setSheet(null)} fullWidth />
            </>
          ) : null}
          {sheet === "alarmConfirm" ? (
            <>
              <Button label={t("alarm.confirmYes")} onPress={() => void confirmAlarm()} fullWidth />
              <Button label={t("alarm.confirmNo")} variant="ghost" onPress={() => setSheet(null)} fullWidth />
            </>
          ) : null}
          {sheet === "alarmManual" ? (
            <Button label={t("common:close")} onPress={() => setSheet(null)} fullWidth />
          ) : null}
        </Stack>
      </Sheet>
    </>
  );
};
