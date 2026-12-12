import { z } from "zod";

export const CreateEventTypeSchema = z.object({
  eventType: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be at most 60 characters"),
});

export type CreateEventType = z.infer<typeof CreateEventTypeSchema>;

export const EventTypeItemSchema = z.object({
  eventTypeId: z.string(),
  eventType: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type EventTypeItem = z.infer<typeof EventTypeItemSchema>;

export const CreateEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(2, "Event code is required")
    .max(40, "Event code is too long"),
  eventName: z
    .string()
    .trim()
    .min(2, "Event name is required")
    .max(120, "Event name is too long"),
  venue: z
    .string()
    .trim()
    .min(2, "Venue is required")
    .max(160, "Venue is too long"),
  eventTypeId: z.string().uuid("Invalid eventTypeId"),
  eventStartAt: z.coerce.date(),
  ticketPrice: z.coerce
    .number()
    .nonnegative("Ticket price must be 0 or greater"),
  totalTicket: z.coerce
    .number()
    .int("Total tickets must be a whole number")
    .min(1, "Total tickets must be at least 1"),
});

export type CreateEvent = z.infer<typeof CreateEventSchema>;

export const UpdateEventSchema = z
  .object({
    eventCode: z.string().trim().min(2).max(40).optional(),
    eventName: z.string().trim().min(2).max(120).optional(),
    venue: z.string().trim().min(2).max(160).optional(),
    eventTypeId: z.string().uuid("Invalid eventTypeId").optional(),
    eventStartAt: z.coerce.date().optional(),
    ticketPrice: z.coerce.number().nonnegative().optional(),
    totalTicket: z.coerce.number().int().min(1).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided for update",
  });

export type UpdateEvent = z.infer<typeof UpdateEventSchema>;

export const AddSeatsSchema = z.object({
  seats: z
    .number()
    .int("Seats must be a whole number")
    .min(1, "Seats must be at least 1"),
});

export type AddSeats = z.infer<typeof AddSeatsSchema>;

export const SearchEventsQuerySchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z.string().trim().optional(),
    eventTypeId: z.string().uuid().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
  })
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    {
      message: "minPrice cannot be greater than maxPrice",
      path: ["minPrice"],
    },
  )
  .refine(
    (q) =>
      q.startDate === undefined ||
      q.endDate === undefined ||
      q.startDate <= q.endDate,
    {
      message: "startDate cannot be after endDate",
      path: ["startDate"],
    },
  );

export type SearchEventsQuery = z.infer<typeof SearchEventsQuerySchema>;

export const EventItemSchema = z.object({
  eventID: z.string(),
  eventCode: z.string(),
  eventName: z.string(),
  venue: z.string(),
  ticketPrice: z.number(),
  totalTicket: z.number(),
  availableTicket: z.number(),
  eventTypeId: z.string(),
  eventType: z.object({
    eventTypeId: z.string(),
    eventType: z.string(),
  }),
  eventStartAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type EventItem = z.infer<typeof EventItemSchema>;

export interface EventResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: EventItem;
}

export interface EventListResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: EventItem[];
}

export interface EventTypeResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: EventTypeItem;
}

export interface EventTypeListResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: EventTypeItem[];
}
