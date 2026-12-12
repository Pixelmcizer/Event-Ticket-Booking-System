import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authSchema } from "@venuza/shared";
import { strings } from "@/config";

export const RegisterFormSchema = authSchema.RegisterSchema.extend({
  confirmPassword: z.string().min(1, strings.auth.confirmPasswordPlaceholder),
}).refine((data) => data.password === data.confirmPassword, {
  message: strings.auth.errors.passwordMismatch,
  path: ["confirmPassword"],
});

export type AuthFormValues = {
  email: string;
  password: string;
  confirmPassword?: string;
};

export function getAuthResolver(isLogin: boolean) {
  return zodResolver(isLogin ? authSchema.LoginSchema : RegisterFormSchema);
}
