import express from "express";
import cors from "cors";
import type { HealthCheck } from "@venuza/shared";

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
