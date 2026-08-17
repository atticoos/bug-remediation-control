import * as Sentry from "@sentry/node";

const dsn = process.env.SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.SENTRY_ENVIRONMENT ?? "local",
  release: process.env.SENTRY_RELEASE ?? "bug-remediation-control@local",
  sendDefaultPii: false,
  tracesSampleRate: 0,
});

if (!dsn) {
  console.warn(
    "SENTRY_DSN is not set; errors will still be returned locally but will not be sent to Sentry.",
  );
}

