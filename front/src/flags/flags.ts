// Utils
import { fetchFlags } from "@/api/flagsApi";
import { getMeta, setMeta } from "@/db/database";
import { DEFAULT_FLAGS, FLAGS_VERSION, type FlagMap, type FlagName } from "@/flags/defaults";
import { setAnalyticsFlags } from "@/analytics/events";

const FLAGS_KEY = "flags";

/** Dev client only — does not change `defaults.ts` (server defaults stay false). */
const devV3Overrides = (): Partial<FlagMap> => {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    return {
      v3_onboarding_minimal: true,
      v3_training_setup: true,
      v3_today_routine: true,
      v3_guided_session: true,
      v3_mesocycle_closing: true,
      v3_food_setup: true,
      v3_sleep_setup: true,
    };
  }
  return {};
};

const withDevOverrides = (flags: FlagMap): FlagMap => ({
  ...flags,
  ...devV3Overrides(),
});

let cached: FlagMap = withDevOverrides({ ...DEFAULT_FLAGS });

const parseFlags = (raw: string | null): FlagMap | null => {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as { flags?: Record<string, unknown> };
    const flags = parsed.flags ?? parsed;
    return withDevOverrides({
      ...DEFAULT_FLAGS,
      ...Object.fromEntries(
        (Object.keys(DEFAULT_FLAGS) as FlagName[]).map((name) => [
          name,
          Boolean((flags as Record<string, unknown>)[name] ?? DEFAULT_FLAGS[name]),
        ]),
      ),
    });
  } catch {
    return null;
  }
};

export const getFlags = (): FlagMap => cached;

export const getFlag = (name: FlagName): boolean => cached[name];

export const hydrateFlagsFromCache = async (): Promise<FlagMap> => {
  const stored = parseFlags(await getMeta(FLAGS_KEY));
  if (stored) {
    cached = withDevOverrides(stored);
    setAnalyticsFlags(cached);
  }
  return cached;
};

export const refreshFlags = async (): Promise<FlagMap> => {
  try {
    const payload = await fetchFlags();
    cached = withDevOverrides({ ...DEFAULT_FLAGS, ...payload.flags });
    setAnalyticsFlags(cached);
    await setMeta(
      FLAGS_KEY,
      JSON.stringify({ version: payload.version ?? FLAGS_VERSION, flags: cached }),
    );
  } catch {
    const stored = parseFlags(await getMeta(FLAGS_KEY));
    if (stored) {
      cached = withDevOverrides(stored);
      setAnalyticsFlags(cached);
    }
  }
  return cached;
};
