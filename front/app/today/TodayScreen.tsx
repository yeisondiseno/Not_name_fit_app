// Utils
import { useFlag } from "@/flags/useFlag";

// Screens
import { TodayScreenV1 } from "@/app/today/TodayScreenV1";
import { TodayScreenV2 } from "@/app/today/TodayScreenV2";

export const TodayScreen = () => {
  const todayV2 = useFlag("slice_c_today_v2");
  if (todayV2) {
    return <TodayScreenV2 />;
  }
  return <TodayScreenV1 />;
};
