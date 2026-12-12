import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { shared_enums } from "@venuza/shared";
import { env } from "@/config/env";
import { AppError } from "@/middleware/error.middleware";

export interface AuthenticatedUser {
  uid: string;
  email: string;
  role: shared_enums.Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next(new AppError("Authentication required", 401));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next(new AppError("Authentication required", 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthenticatedUser;
    if (!decoded?.uid || !decoded?.role) {
      next(new AppError("Invalid authentication token", 401));
      return;
    }
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch {
    next(new AppError("Invalid or expired authentication token", 401));
  }
}

export function requireRole(...roles: shared_enums.Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("Forbidden: insufficient permissions", 403));
      return;
    }

    next();
  };
}
