// Constants
const DEFAULT_BOUNDARY_HOUR = 4;

/** Calendar date for the app "day" (starts at boundary hour local). */
export const logicalIsoDate = (now: Date, boundaryHour = DEFAULT_BOUNDARY_HOUR): string => {
  const shifted = new Date(now);
  if (shifted.getHours() < boundaryHour) {
    shifted.setDate(shifted.getDate() - 1);
  }
  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, "0");
  const day = String(shifted.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const localHour = (now: Date): number => now.getHours();

export const isAtOrAfterHour = (now: Date, hour: number): boolean => localHour(now) >= hour;
