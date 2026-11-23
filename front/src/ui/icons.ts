// Libraries
import {
  ArrowDownwardDuotone,
  ArrowRightDuotone,
  Bolt2Duotone,
  CalendarDaysDuotone,
  Comment1TextDuotone,
  CheckDuotone,
  Cloud2Duotone,
  CloudRefreshClockwiseDuotone,
  Dumbbell1Duotone,
  Gauge1Duotone,
  HeartDuotone,
  Home2Duotone,
  KnifeFork1Duotone,
  Leaf1Duotone,
  MinusDuotone,
  MoonHalfRight5Duotone,
  PlusDuotone,
  RefreshCircle1ClockwiseDuotone,
  Trophy1Duotone,
  User4Duotone,
  type IconData,
} from "@lineiconshq/free-icons";

// Types
import type { UserGoal } from "@/domain/types";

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

/** One icon per onboarding / training goal option. */
export const GoalIcons = {
  build_muscle: Dumbbell1Duotone,
  recomposition: RefreshCircle1ClockwiseDuotone,
  fat_loss: ArrowDownwardDuotone,
  health: HeartDuotone,
  performance: Trophy1Duotone,
} as const satisfies Record<UserGoal, IconData>;
