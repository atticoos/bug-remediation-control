import * as Sentry from "@sentry/node";
import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from "express";
import { calculateQuote, QuoteCalculationError } from "./domain/quote.js";
import { InputError, parseQuoteInput } from "./input.js";

export const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_request, response) => {
  response.json({ service: "bug-remediation-control", status: "ok" });
});

app.post("/api/checkout/quote", (request, response, next) => {
  try {
    const input = parseQuoteInput(request.body);
    const quote = calculateQuote(input);
    response.json(quote);
  } catch (error: unknown) {
    if (error instanceof QuoteCalculationError) {
      Sentry.setTag("remediation.scenario", "checkout-percentage-coupon");
      Sentry.setContext("quote", error.details);
    }
    next(error);
  }
});

Sentry.setupExpressErrorHandler(app);

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request: Request,
  response: Response,
  _next,
) => {
  if (error instanceof InputError) {
    response.status(400).json({ error: error.message });
    return;
  }

  const eventId = Sentry.lastEventId();
  response.status(500).json({
    error: error instanceof Error ? error.message : "Unexpected server error",
    eventId: eventId || null,
  });
};

app.use(errorHandler);
