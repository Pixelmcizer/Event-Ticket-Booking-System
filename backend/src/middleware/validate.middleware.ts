import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import type { api_type } from "@venuza/shared";

export function validateBody(schema: ZodTypeAny) {
  return (
    req: Request,
    res: Response<api_type.ApiResponse<Record<string, string[] | undefined>>>,
    next: NextFunction,
  ) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        result: false,
        requestId: crypto.randomUUID(),
        statusCode: 400,
        message: "Validation failed",
        payload: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    req.body = parsed.data;
    next();
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (
    req: Request,
    res: Response<api_type.ApiResponse<Record<string, string[] | undefined>>>,
    next: NextFunction,
  ) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        result: false,
        requestId: crypto.randomUUID(),
        statusCode: 400,
        message: "Invalid query parameters",
        payload: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    res.locals.validatedQuery = parsed.data;
    next();
  };
}
