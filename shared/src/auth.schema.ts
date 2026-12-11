import { z } from "zod";
import { Role } from "./shared.enums";

export const RegisterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const AuthUserSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  role: z.nativeEnum(Role),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export interface AuthPayload {
  accessToken: string;
  user: AuthUser;
}
