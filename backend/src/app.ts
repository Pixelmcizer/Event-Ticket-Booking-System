import express from "express";
import cors from "cors";
import type { HealthCheck } from "@venuza/shared";
import { authRouter } from "@/features/auth/auth.routes";
import { errorHandler } from "@/middleware/error.middleware";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  const payload: HealthCheck = {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
  res.json(payload);
});

app.use("/api", authRouter);

app.use(errorHandler);
