import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";

const LOG_FILE_PATH = path.resolve(__dirname, "../../log.txt");

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime.bigint();
  const requestId =
    (req.headers["x-request-id"] as string | undefined) || crypto.randomUUID();

  res.locals.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  res.on("finish", () => {
    if (process.env.JEST_WORKER_ID !== undefined) {
      return;
    }

    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const timestamp = new Date().toISOString();
    const line = `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${durationMs.toFixed(2)}ms [${requestId}]\n`;

    void fs.appendFile(LOG_FILE_PATH, line, "utf8").catch(() => {});
  });

  next();
}
