import express from "express";
import cors from "cors";
import type { HealthCheck } from "@venuza/shared";
import { env } from "@/config/env";
import { authRouter } from "@/features/auth/auth.routes";
import { bookingsRouter } from "@/features/bookings/bookings.routes";
import { eventsRouter } from "@/features/events/events.routes";
import { errorHandler } from "@/middleware/error.middleware";
import { requestLogger } from "@/middleware/logger.middleware";

export const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true,
  }),
);
app.use(express.json());
app.use(requestLogger);

app.get("/health", (_req, res) => {
  const payload: HealthCheck = {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
  res.json(payload);
});

app.use("/api", authRouter);
app.use("/api", eventsRouter);
app.use("/api", bookingsRouter);

app.use(errorHandler);
