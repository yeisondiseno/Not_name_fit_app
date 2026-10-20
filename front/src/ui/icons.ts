// Libraries
import {
  ArrowRightDuotone,
  Bolt2Duotone,
  CalendarDaysDuotone,
  Comment1TextDuotone,
  CheckDuotone,
  Cloud2Duotone,
  CloudRefreshClockwiseDuotone,
  Dumbbell1Duotone,
  Gauge1Duotone,
  Home2Duotone,
  KnifeFork1Duotone,
  Leaf1Duotone,
  MinusDuotone,
  MoonHalfRight5Duotone,
  PlusDuotone,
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
  checkin: CalendarDaysDuotone,
  coach: Comment1TextDuotone,
  chevron: ArrowRightDuotone,
  bandGreen: Bolt2Duotone,
  bandYellow: Gauge1Duotone,
  bandRed: Leaf1Duotone,
  offline: Cloud2Duotone,
  syncRetry: CloudRefreshClockwiseDuotone,
  minus: MinusDuotone,
  plus: PlusDuotone,
} as const satisfies Record<string, IconData>;

export type AppIconName = keyof typeof AppIcons;
