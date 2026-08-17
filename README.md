# Bug remediation control

A deliberately small checkout service used as the control repository for the
Sentry-to-Codex remediation prototype. It contains realistic, deterministic
bugs that can be triggered on demand, observed in Sentry, and fixed through the
remediation workflow.

The repository is intentionally broken in narrow ways. Do not use it as an
application template or deploy it with production data.

## Current scenario

`checkout-percentage-coupon` sends a valid discounted checkout through the
quote endpoint. Ordinary checkout tests pass, but the percentage-coupon path
produces a negative total and throws a `QuoteCalculationError`.

See [BUG_CATALOG.md](./BUG_CATALOG.md) for the scenario contract without an
embedded solution.

## Run locally

Requirements: Node.js 22 or newer.

```sh
npm install
cp .env.example .env
npm run dev
```

The `dev` and `start` scripts load `.env` when it exists.

In a second terminal:

```sh
npm run trigger:bug
```

Without a Sentry DSN, the endpoint still reproduces the HTTP 500 locally. With
a DSN configured, the response includes the Sentry event ID.

## Connect Sentry

1. Create a Sentry project using the Node.js/Express platform.
2. Copy `.env.example` to `.env`.
3. Set `SENTRY_DSN` to the project's client DSN.
4. Give `SENTRY_RELEASE` a value that identifies the checked-out revision.
5. Restart the service and run `npm run trigger:bug`.

The application initializes Sentry before Express using Node's `--import`
preload mechanism, installs the Sentry Express error handler after its routes,
and does not send default personally identifiable information.

Never commit `.env`, a Sentry auth token, or other credentials. A DSN may be
client-facing by design, but keeping environment-specific configuration out of
the repository makes this control easier to reuse.

## Docker

```sh
docker compose up --build
```

Then run the trigger from the host:

```sh
npm run trigger:bug
```

## Validation

```sh
npm run check
```

The baseline tests intentionally omit the controlled failure path. A successful
remediation should add a regression test while keeping the existing tests.

## Using this with the remediation prototype

The next controller increment should add this repository as a server-side
allowlisted Git source, pin a base commit SHA, and pass sanitized Sentry context
to Codex. The controller should not accept arbitrary clone URLs or commands
from an issue payload.

Recommended evaluation loop:

1. Reset this repository to the known buggy base commit.
2. Start the service with the Sentry DSN and release configured.
3. Run `npm run trigger:bug` once.
4. Send the resulting issue/event context to the remediation Workflow.
5. Review the generated diff and independent validation result.
6. Reset to the buggy base before the next trial.
