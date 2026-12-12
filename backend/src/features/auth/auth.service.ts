import crypto from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import type { authTypes } from "@venuza/shared";
import { shared_enums } from "@venuza/shared";
import { env } from "@/config/env";
import { prisma } from "@/config/prisma";
import { AppError } from "@/middleware/error.middleware";

const BCRYPT_SALT_ROUNDS = 12;
const ACCESS_TOKEN_TTL = "15m";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function issueAuthSession(user: {
  uid: string;
  email: string;
  role: Role;
}): Promise<authTypes.AuthPayload> {
  const refreshToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await prisma.session.create({
    data: {
      userId: user.uid,
      tokenHash,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });

  const accessToken = jwt.sign(
    { uid: user.uid, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL },
  );

  return {
    accessToken,
    user: {
      uid: user.uid,
      email: user.email,
      role: user.role as shared_enums.Role,
    },
  };
}

export async function registerUser(
  input: authTypes.Register,
): Promise<authTypes.AuthPayload> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing && !existing.deletedAt) {
    throw new AppError("Email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: passwordHash,
      role: Role.USER,
    },
    select: {
      uid: true,
      email: true,
      role: true,
    },
  });

  return issueAuthSession(user);
}

export async function loginUser(
  input: authTypes.Login,
): Promise<authTypes.AuthPayload> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      uid: true,
      email: true,
      password: true,
      role: true,
      deletedAt: true,
    },
  });

  if (!user || user.deletedAt) {
    throw new AppError("Invalid email or password", 401);
  }

  const isValid = await bcrypt.compare(input.password, user.password);
  if (!isValid) {
    throw new AppError("Invalid email or password", 401);
  }

  return issueAuthSession({
    uid: user.uid,
    email: user.email,
    role: user.role,
  });
}
