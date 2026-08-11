// Libraries
import {
  CalendarDaysDuotone,
  CheckDuotone,
  Dumbbell1Duotone,
  Home2Duotone,
  KnifeFork1Duotone,
  MoonHalfRight5Duotone,
  User4Duotone,
  type IconData,
} from "@lineiconshq/free-icons";

export const AppIcons = {
  today: Home2Duotone,
  calendar: CalendarDaysDuotone,
  sleep: MoonHalfRight5Duotone,
  exercise: Dumbbell1Duotone,
  nutrition: KnifeFork1Duotone,
  profile: User4Duotone,
  check: CheckDuotone,
} as const satisfies Record<string, IconData>;

export type AppIconName = keyof typeof AppIcons;
