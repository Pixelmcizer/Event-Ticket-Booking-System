import { z } from "zod";
import { Role } from "./shared.enums";

export const RegisterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export type Register = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type Login = z.infer<typeof LoginSchema>;

export const AuthUserSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  role: z.nativeEnum(Role),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export const AuthPayloadSchema = z.object({
  accessToken: z.string(),
  user: AuthUserSchema,
});

export type AuthPayload = z.infer<typeof AuthPayloadSchema>;

export const AuthResponseSchema = z.object({
  result: z.boolean(),
  requestId: z.string(),
  message: z.string(),
  messageLBL: z.string().optional(),
  statusCode: z.number().optional(),
  payload: AuthPayloadSchema,
});

export const RegisterResponseSchema = AuthResponseSchema;
export const LoginResponseSchema = AuthResponseSchema;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
