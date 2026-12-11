import { z } from "zod";

export const HealthCheckSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string(),
});

export type HealthCheck = z.infer<typeof HealthCheckSchema>;

export { api_endpoints, HttpMethod } from "./api.endpoints";
export * as shared_enums from "./shared.enums";
export type * as api_type from "./api.type";
export {
  RegisterSchema,
  LoginSchema,
  AuthUserSchema,
  type RegisterInput,
  type LoginInput,
  type AuthUser,
  type AuthPayload,
} from "./auth.schema";
