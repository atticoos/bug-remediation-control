import * as Sentry from "@sentry/node";
import { app } from "./app.js";

const port = normalizePort(process.env.PORT);
const server = app.listen(port, () => {
  console.log(`Bug remediation control listening on http://127.0.0.1:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => {
      void Sentry.close(2_000).finally(() => process.exit(0));
    });
  });
}

function normalizePort(value: string | undefined): number {
  const port = Number(value ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  return port;
}

