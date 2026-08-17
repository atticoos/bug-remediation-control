const baseUrl = new URL(process.env.CONTROL_URL ?? "http://127.0.0.1:3000");
const response = await fetch(new URL("/api/checkout/quote", baseUrl), {
  body: JSON.stringify({
    coupon: { code: "SAVE20", percentOff: 20 },
    items: [{ quantity: 2, sku: "widget", unitPriceCents: 2_500 }],
  }),
  headers: { "content-type": "application/json" },
  method: "POST",
});

const body = await response.json();
console.log(JSON.stringify({ body, status: response.status }, null, 2));

if (response.status !== 500) {
  throw new Error(`Expected the control bug to return HTTP 500, got ${response.status}`);
}

console.log(
  body.eventId
    ? `Sentry event created: ${body.eventId}`
    : "Bug reproduced locally. Set SENTRY_DSN to send it to Sentry.",
);

