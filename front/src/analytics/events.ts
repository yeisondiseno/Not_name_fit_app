type Primitive = string | number | boolean;

export const EVENT_SCHEMA = {
  onboarding_screen_viewed: {
    screen_index: [0, 1, 2, 3, 4, 5, 6, 7],
    variant: ["full", "short", "v3"],
  },
  onboarding_screen_completed: {
    screen_index: [0, 1, 2, 3, 4, 5, 6, 7],
    variant: ["full", "short", "v3"],
  },
  onboarding_resumed: {
    screen_index: [0, 1, 2, 3, 4, 5, 6, 7],
    variant: ["full", "short", "v3"],
  },
  onboarding_completed: {
    variant: ["full", "short", "v3"],
  },
  consent_accepted: {},
  about_you_saved: {},
  unit_system_chosen: { changed_from_default: [true, false] },
  account_export_requested: {},
  checkin_completed: {},
  index_viewed: {},
  coach_message_sent: {},
  beta_feedback_submitted: {},
  profile_prompt_shown: {},
  plan_generated: {},
  session_logged: {
    outcome: ["done", "adjusted", "skipped", "replaced"],
    band: ["green", "yellow", "red"],
  },
  next_action_shown: {
    actionId: [
      "log_sleep",
      "check_in",
      "start_session",
      "recovery_or_rest",
      "light_activity",
      "log_food",
      "rest_day",
      "day_closed",
    ],
  },
} as const;

export type AnalyticsEvent = keyof typeof EVENT_SCHEMA;

type EventProps = Record<string, Primitive>;

type Sink = (event: string, props: EventProps) => void;

type PosthogBridge = {
  identified: () => boolean;
  capture: (event: string, props: EventProps) => void;
  identify: (analyticsId: string, locale: "es" | "en", flowVersion?: string) => void;
  optOutAndReset: () => void;
};

let blocked = false;
let analyticsEnabled = true;
let sink: Sink | null = null;
let ageBuffer: { event: AnalyticsEvent; props: EventProps }[] = [];
let bridge: PosthogBridge | null = null;

const getBridge = (): PosthogBridge | null => {
  if (bridge) {
    return bridge;
  }
  try {
    // Lazy load so unit tests never import the native SDK.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const loaded = require("@/analytics/posthog") as typeof import("@/analytics/posthog");
    bridge = {
      identified: loaded.isAnalyticsIdentified,
      capture: loaded.captureRaw,
      identify: loaded.identifyWithAnalyticsId,
      optOutAndReset: loaded.optOutAndReset,
    };
    return bridge;
  } catch {
    return null;
  }
};

const allowedValues = (
  event: AnalyticsEvent,
  key: string,
): readonly Primitive[] | undefined => {
  const schema = EVENT_SCHEMA[event] as Record<string, readonly Primitive[]>;
  return schema[key];
};

const sanitize = (event: AnalyticsEvent, props: EventProps): EventProps | null => {
  const schema = EVENT_SCHEMA[event];
  const allowedKeys = Object.keys(schema);
  const extras = Object.keys(props).filter((key) => !allowedKeys.includes(key));
  if (extras.length > 0) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      throw new Error(`Analytics dropped unknown properties for ${event}: ${extras.join(",")}`);
    }
    return null;
  }
  for (const [key, value] of Object.entries(props)) {
    const allowed = allowedValues(event, key);
    if (allowed && !allowed.includes(value)) {
      if (typeof __DEV__ !== "undefined" && __DEV__) {
        throw new Error(`Analytics dropped invalid ${event}.${key}=${String(value)}`);
      }
      return null;
    }
  }
  return props;
};

const emit = (event: AnalyticsEvent, props: EventProps): void => {
  if (blocked || !analyticsEnabled) {
    return;
  }
  if (sink) {
    sink(event, props);
    return;
  }
  const sdk = getBridge();
  if (!sdk) {
    return;
  }
  if (event.startsWith("onboarding_") && !sdk.identified()) {
    return;
  }
  sdk.capture(event, props);
};

export const setAnalyticsFlags = (flags: { analytics_enabled?: boolean }): void => {
  analyticsEnabled = flags.analytics_enabled !== false;
};

export const setAnalyticsSinkForTests = (next: Sink | null): void => {
  sink = next;
};

export const resetAnalyticsForTests = (): void => {
  blocked = false;
  analyticsEnabled = true;
  sink = null;
  ageBuffer = [];
  bridge = null;
};

export const trackEvent = (event: string, props: EventProps = {}): void => {
  if (!(event in EVENT_SCHEMA)) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      throw new Error(`Analytics dropped unknown event ${event}`);
    }
    return;
  }
  const typed = event as AnalyticsEvent;
  const clean = sanitize(typed, props);
  if (!clean) {
    return;
  }

  const isEarlyOnboarding =
    typed === "onboarding_screen_completed" &&
    (clean.screen_index === 0 || clean.screen_index === 1);

  if (isEarlyOnboarding) {
    ageBuffer.push({ event: typed, props: clean });
    return;
  }

  emit(typed, clean);
};

export const flushAgeGateBuffer = (): void => {
  const buffered = ageBuffer;
  ageBuffer = [];
  for (const item of buffered) {
    emit(item.event, item.props);
  }
};

export const dropAgeGateBuffer = (): void => {
  ageBuffer = [];
};

export const markAnalyticsReady = (
  analyticsId: string,
  locale: "es" | "en",
  flowVersion?: string,
): void => {
  if (blocked || !analyticsEnabled) {
    return;
  }
  getBridge()?.identify(analyticsId, locale, flowVersion);
};

export const markBlocked = (): void => {
  blocked = true;
  dropAgeGateBuffer();
  if (sink) {
    return;
  }
  getBridge()?.optOutAndReset();
};

export const markSignedOut = (): void => {
  dropAgeGateBuffer();
  if (!sink) {
    getBridge()?.optOutAndReset();
  }
  blocked = false;
};
