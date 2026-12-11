import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { api_type } from "@venuza/shared";

export class AppError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<api_type.ApiResponse<null>>,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      result: false,
      requestId: crypto.randomUUID(),
      statusCode: err.statusCode,
      message: err.message,
      payload: null,
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    result: false,
    requestId: crypto.randomUUID(),
    statusCode: 500,
    message: "Internal server error",
    payload: null,
  });
}
