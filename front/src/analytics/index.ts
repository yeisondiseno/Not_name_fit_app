type AnalyticsEvent =
  | "checkin_completed"
  | "index_viewed"
  | "onboarding_completed"
  | "coach_message_sent"
  | "beta_feedback_submitted"
  | "profile_prompt_shown";

type EventProps = Record<string, string | number | boolean | undefined>;

const POSTHOG_KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;

/** Step 79 — no PII or health values in analytics payloads. */
export const trackEvent = (event: AnalyticsEvent, props: EventProps = {}): void => {
  if (__DEV__) {
    console.info("[analytics]", event, props);
    return;
  }
  if (!POSTHOG_KEY) {
    return;
  }
  // Wire PostHog SDK here when key is configured for beta.
  void event;
  void props;
};

export const trackScreen = (screen: string): void => {
  trackEvent("index_viewed", { screen });
};
