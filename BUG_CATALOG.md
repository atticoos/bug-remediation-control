# Bug catalog

This repository intentionally contains controlled defects for exercising the
Sentry-to-Codex remediation system. Each scenario should be deterministic,
safe to trigger locally, and small enough for a focused pull request.

## `checkout-percentage-coupon`

- **Endpoint:** `POST /api/checkout/quote`
- **Trigger:** A valid checkout with a percentage coupon.
- **Observed symptom:** The service throws `QuoteCalculationError` with
  `Calculated checkout total cannot be negative`.
- **Expected behavior:** A 20% coupon should reduce a $50.00 subtotal to $40.00.
- **Existing test gap:** The baseline suite covers ordinary quotes but does not
  cover percentage coupons.
- **Desired remediation:** Diagnose the production-code defect, add a regression
  test, make the smallest safe fix, and keep all validation green.

Do not put the root cause or exact code change in Sentry issue metadata. The
purpose of the control is to measure whether the remediation system can infer
the cause from the event and repository.

