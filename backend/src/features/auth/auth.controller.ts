import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type {
  api_type,
  AuthPayload,
  LoginInput,
  RegisterInput,
} from "@venuza/shared";
import { loginUser, registerUser } from "@/features/auth/auth.service";

export async function registerController(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response<api_type.ApiResponse<AuthPayload>>,
  next: NextFunction,
) {
  try {
    const payload = await registerUser(req.body);
    res.status(201).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 201,
      message: "User registered successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function loginController(
  req: Request<unknown, unknown, LoginInput>,
  res: Response<api_type.ApiResponse<AuthPayload>>,
  next: NextFunction,
) {
  try {
    const payload = await loginUser(req.body);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Login successful",
      payload,
    });
  } catch (err) {
    next(err);
  }
}
