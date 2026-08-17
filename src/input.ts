import type { QuoteInput } from "./domain/quote.js";

export function parseQuoteInput(value: unknown): QuoteInput {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length === 0) {
    throw new InputError("items must be a non-empty array");
  }

  const items = value.items.map((item, index) => {
    if (
      !isRecord(item) ||
      typeof item.sku !== "string" ||
      !isPositiveInteger(item.quantity) ||
      !isNonNegativeInteger(item.unitPriceCents)
    ) {
      throw new InputError(`items[${index}] is invalid`);
    }

    return {
      quantity: item.quantity,
      sku: item.sku.slice(0, 64),
      unitPriceCents: item.unitPriceCents,
    };
  });

  if (value.coupon === undefined) return { items };
  if (
    !isRecord(value.coupon) ||
    typeof value.coupon.code !== "string" ||
    typeof value.coupon.percentOff !== "number" ||
    value.coupon.percentOff < 0 ||
    value.coupon.percentOff > 100
  ) {
    throw new InputError("coupon is invalid");
  }

  return {
    coupon: {
      code: value.coupon.code.slice(0, 32),
      percentOff: value.coupon.percentOff,
    },
    items,
  };
}

export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

