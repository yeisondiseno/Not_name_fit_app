import { logicalIsoDate } from "@/today/dayBoundary";

/** Draft from a prior app day (04:00 boundary) must be finished as partial or discarded (TRD §9.10). */
export const isStaleSessionDraft = (draftLogicalDate: string, now: Date = new Date()): boolean =>
  draftLogicalDate !== logicalIsoDate(now);

export const currentLogicalDate = (): string => logicalIsoDate(new Date());