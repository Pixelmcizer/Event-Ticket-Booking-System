import { Router } from "express";
import { api_endpoints, LoginSchema, RegisterSchema } from "@venuza/shared";
import {
  loginController,
  registerController,
} from "@/features/auth/auth.controller";
import { validateBody } from "@/middleware/validate.middleware";

export const authRouter = Router();

authRouter.post(
  api_endpoints.AUTH.REGISTER.path,
  validateBody(RegisterSchema),
  registerController,
);

authRouter.post(
  api_endpoints.AUTH.LOGIN.path,
  validateBody(LoginSchema),
  loginController,
);
