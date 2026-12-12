import { z } from "zod";
import { BookingStatus } from "./shared.enums";

export const BookEventSchema = z.object({
  tickets: z
    .number()
    .int("Tickets must be a whole number")
    .min(1, "Tickets must be at least 1"),
});

export type BookEvent = z.infer<typeof BookEventSchema>;

export const BookingEventSummarySchema = z.object({
  eventID: z.string(),
  eventCode: z.string(),
  eventName: z.string(),
  venue: z.string(),
  ticketPrice: z.number(),
  eventStartAt: z.string(),
  eventType: z.object({
    eventTypeId: z.string(),
    eventType: z.string(),
  }),
});

export const BookingItemSchema = z.object({
  bookingId: z.string(),
  userId: z.string(),
  eventId: z.string(),
  tickets: z.number(),
  totalPrice: z.number(),
  status: z.nativeEnum(BookingStatus),
  bookedAt: z.string(),
  cancelledAt: z.string().nullable(),
  event: BookingEventSummarySchema,
});

export type BookingItem = z.infer<typeof BookingItemSchema>;

export interface BookingResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: BookingItem;
}

export interface BookingListResponse {
  result: boolean;
  requestId: string;
  message: string;
  statusCode?: number;
  payload: BookingItem[];
}
