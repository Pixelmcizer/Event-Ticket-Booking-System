import { Router } from "express";
import { api_endpoints, authSchema } from "@venuza/shared";
import {
  loginController,
  registerController,
} from "@/features/auth/auth.controller";
import { validateBody } from "@/middleware/validate.middleware";

export const authRouter = Router();

authRouter.post(
  api_endpoints.AUTH.REGISTER.path,
  validateBody(authSchema.RegisterSchema),
  registerController,
);

authRouter.post(
  api_endpoints.AUTH.LOGIN.path,
  validateBody(authSchema.LoginSchema),
  loginController,
);
