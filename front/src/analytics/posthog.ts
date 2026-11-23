// Libraries
import PostHog from "posthog-react-native";

const POSTHOG_KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const POSTHOG_HOST = process.env.EXPO_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

let client: PostHog | null = null;
let identified = false;

const createClient = (): PostHog | null => {
  if (!POSTHOG_KEY) {
    return null;
  }
  try {
    return new PostHog(POSTHOG_KEY, {
      host: POSTHOG_HOST,
      captureAppLifecycleEvents: false,
      enableSessionReplay: false,
      preloadFeatureFlags: false,
      sendFeatureFlagEvent: false,
      disableGeoip: true,
      persistence: "file",
      flushAt: 20,
      flushInterval: 30_000,
      defaultOptIn: false,
      personProfiles: "identified_only",
      disableSurveys: true,
      disableRemoteFeatureFlags: true,
      capturePushNotificationSubscriptions: false,
      capturePushNotificationOpened: false,
      setDefaultPersonProperties: false,
      customAppProperties: (properties) => ({
        ...properties,
        $device_name: "",
      }),
      before_send: (event) => {
        if (event?.properties) {
          event.properties.$device_name = "";
        }
        return event;
      },
    });
  } catch {
    return null;
  }
};

export const getPosthog = (): PostHog | null => {
  if (!client) {
    client = createClient();
  }
  return client;
};

export const isAnalyticsIdentified = (): boolean => identified;

export const identifyWithAnalyticsId = (
  analyticsId: string,
  locale: "es" | "en",
  flowVersion = "v2",
): void => {
  const posthog = getPosthog();
  if (!posthog) {
    return;
  }
  posthog.identify(analyticsId);
  posthog.register({ app_locale: locale, flow_version: flowVersion });
  posthog.optIn();
  identified = true;
};

export const optOutAndReset = (): void => {
  const posthog = getPosthog();
  identified = false;
  if (!posthog) {
    return;
  }
  posthog.optOut();
  posthog.reset();
};

export const captureRaw = (
  event: string,
  properties?: Record<string, string | number | boolean>,
): void => {
  if (!identified) {
    return;
  }
  getPosthog()?.capture(event, properties);
};

export const resetAnalyticsClientForTests = (): void => {
  client = null;
  identified = false;
};
