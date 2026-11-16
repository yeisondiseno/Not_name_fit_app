// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { AppIcons } from "@/ui/icons";

// Utils
import { useFlag } from "@/flags/useFlag";

/** Slice 1 placeholder — routes to block setup stacks in later slices (TRD §7.14). */
export const TodaySetupSection = () => {
  const { t } = useTranslation("today");
  const v3 = useFlag("v3_onboarding_minimal");
  if (!v3) {
    return null;
  }
  const rows: { block: "training" | "food" | "sleep"; icon: typeof AppIcons.exercise }[] = [
    { block: "training", icon: AppIcons.exercise },
    { block: "food", icon: AppIcons.nutrition },
    { block: "sleep", icon: AppIcons.sleep },
  ];
  return (
    <Card>
      {rows.map(({ block, icon }, index) => (
        <ListRow
          key={block}
          icon={icon}
          title={t(`setup.${block}.title`)}
          supporting={t("setup.setUp")}
          divider={index > 0}
          disabled
          onPress={() => undefined}
        />
      ))}
    </Card>
  );
};