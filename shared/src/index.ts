import { z } from "zod";

export const HealthCheckSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string(),
});

export type HealthCheck = z.infer<typeof HealthCheckSchema>;

export { api_endpoints, HttpMethod } from "./api.endpoints";
export * as shared_enums from "./shared.enums";
export type * as api_type from "./api.type";

import {
  RegisterSchema,
  LoginSchema,
  AuthUserSchema,
  AuthPayloadSchema,
  AuthResponseSchema,
  RegisterResponseSchema,
  LoginResponseSchema,
} from "./auth.schema";

export const authSchema = {
  RegisterSchema,
  LoginSchema,
  AuthUserSchema,
  AuthPayloadSchema,
  AuthResponseSchema,
  RegisterResponseSchema,
  LoginResponseSchema,
};

export type * as authTypes from "./auth.schema";

import {
  CreateEventTypeSchema,
  EventTypeItemSchema,
  CreateEventSchema,
  UpdateEventSchema,
  AddSeatsSchema,
  SearchEventsQuerySchema,
  EventItemSchema,
} from "./event.schema";

export const eventSchema = {
  CreateEventTypeSchema,
  EventTypeItemSchema,
  CreateEventSchema,
  UpdateEventSchema,
  AddSeatsSchema,
  SearchEventsQuerySchema,
  EventItemSchema,
};

export type * as eventTypes from "./event.schema";

import {
  BookEventSchema,
  BookingEventSummarySchema,
  BookingItemSchema,
} from "./booking.schema";

export const bookingSchema = {
  BookEventSchema,
  BookingEventSummarySchema,
  BookingItemSchema,
};

export type * as bookingTypes from "./booking.schema";
