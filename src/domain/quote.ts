export type LineItem = {
  quantity: number;
  sku: string;
  unitPriceCents: number;
};

export type Coupon = {
  code: string;
  percentOff: number;
};

export type QuoteInput = {
  coupon?: Coupon;
  items: LineItem[];
};

export type Quote = {
  discountCents: number;
  subtotalCents: number;
  totalCents: number;
};

export class QuoteCalculationError extends Error {
  constructor(
    message: string,
    readonly details: Quote,
  ) {
    super(message);
    this.name = "QuoteCalculationError";
  }
}

export function calculateQuote(input: QuoteInput): Quote {
  const subtotalCents = input.items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const discountCents = input.coupon
    ? Math.round((subtotalCents * input.coupon.percentOff) / 100)
    : 0;
  const totalCents = subtotalCents - discountCents;

  const quote = { discountCents, subtotalCents, totalCents };
  if (totalCents < 0) {
    throw new QuoteCalculationError(
      "Calculated checkout total cannot be negative",
      quote,
    );
  }

  return quote;
}
