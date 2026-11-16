// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { AppIcons } from "@/ui/icons";

// Utils
import { useFlag } from "@/flags/useFlag";
import { useBlockGate } from "@/setup/gates";

/** Block setup entry points (TRD §9.7). Training routes when `v3_training_setup` is on. */
export const TodaySetupSection = () => {
  const { t } = useTranslation("today");
  const v3 = useFlag("v3_onboarding_minimal");
  const { redirectIfNeeded, trainingBlocked } = useBlockGate();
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
      {rows.map(({ block, icon }, index) => {
        const pendingTraining = block === "training" && trainingBlocked;
        const rowDisabled = block !== "training" || !trainingBlocked;
        return (
          <ListRow
            key={block}
            icon={icon}
            title={t(`setup.${block}.title`)}
            supporting={
              block === "training" && !trainingBlocked
                ? t("setup.complete", { defaultValue: "" })
                : t("setup.setUp")
            }
            divider={index > 0}
            disabled={rowDisabled}
            testID={`today-setup-${block}`}
            onPress={() => {
              if (pendingTraining) {
                void redirectIfNeeded("training");
              }
            }}
          />
        );
      })}
    </Card>
  );
};