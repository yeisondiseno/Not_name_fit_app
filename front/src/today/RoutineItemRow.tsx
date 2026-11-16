// React
import { useMemo } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { ListRow } from "@/ui/ListRow";
import { AppIcons } from "@/ui/icons";

// Types
import type { RoutineItem } from "@/plan/routineForDay";

const iconForKind = (kind: RoutineItem["kind"]) => {
  if (kind === "strength") {
    return AppIcons.exercise;
  }
  if (kind === "walk" || kind === "light_activity") {
    return AppIcons.bandGreen;
  }
  if (kind === "complementary") {
    return AppIcons.checkin;
  }
  return AppIcons.bandRed;
};

const statusLabelKey = (status: RoutineItem["status"]): string => {
  switch (status) {
    case "done":
      return "routine.statusDone";
    case "adjusted":
      return "routine.statusAdjusted";
    case "partial":
      return "routine.statusPartial";
    case "skipped":
      return "routine.statusSkipped";
    case "rested":
      return "routine.statusRested";
    default:
      return "routine.statusPending";
  }
};

type RoutineItemRowProps = {
  item: RoutineItem;
  divider?: boolean;
  onPress: () => void;
};

export const RoutineItemRow = ({ item, divider, onPress }: RoutineItemRowProps) => {
  const { t } = useTranslation(["today", "plan"]);
  const title = useMemo(() => {
    if (item.kind === "strength" && item.titleKey.startsWith("plan.")) {
      return t(item.titleKey, { ns: "plan", defaultValue: item.titleKey });
    }
    return t(item.titleKey);
  }, [item, t]);
  const supporting = item.supportingKey ? t(item.supportingKey) : t(statusLabelKey(item.status));
  const done = item.status !== "pending";

  return (
    <ListRow
      icon={iconForKind(item.kind)}
      title={title}
      supporting={supporting}
      done={done}
      emphasized={item.isPrimary}
      disabled={done}
      divider={divider}
      onPress={onPress}
      testID={`routine-item-${item.key}`}
    />
  );
};