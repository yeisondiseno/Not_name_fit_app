const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

/** Step 77 — init only when DSN is set; never attach health metrics to breadcrumbs. */
export const initSentry = (): void => {
  if (!DSN) {
    return;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require("@sentry/react-native") as {
      init: (options: Record<string, unknown>) => void;
    };
    Sentry.init({
      dsn: DSN,
      enableInExpoDevelopment: false,
      tracesSampleRate: 0.2,
      beforeBreadcrumb(breadcrumb: { category?: string }) {
        if (breadcrumb.category === "console") {
          return null;
        }
        return breadcrumb;
      },
    });
  } catch {
    if (__DEV__) {
      console.info("[sentry] EXPO_PUBLIC_SENTRY_DSN set but @sentry/react-native is not installed");
    }
  }
};
