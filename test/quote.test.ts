import assert from "node:assert/strict";
import test from "node:test";
import { calculateQuote } from "../src/domain/quote.js";

test("calculates an ordinary quote without a coupon", () => {
  assert.deepEqual(
    calculateQuote({
      items: [
        { quantity: 2, sku: "widget", unitPriceCents: 2_500 },
        { quantity: 1, sku: "shipping", unitPriceCents: 500 },
      ],
    }),
    {
      discountCents: 0,
      subtotalCents: 5_500,
      totalCents: 5_500,
    },
  );
});

test("handles a free line item", () => {
  assert.equal(
    calculateQuote({
      items: [{ quantity: 1, sku: "sample", unitPriceCents: 0 }],
    }).totalCents,
    0,
  );
});

