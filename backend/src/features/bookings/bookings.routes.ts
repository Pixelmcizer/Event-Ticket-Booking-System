import { Router } from "express";
import { api_endpoints, bookingSchema } from "@venuza/shared";
import {
  bookTicketsController,
  cancelBookingController,
  getMyBookingsController,
} from "@/features/bookings/bookings.controller";
import { authenticate } from "@/middleware/auth.middleware";
import { validateBody } from "@/middleware/validate.middleware";

export const bookingsRouter = Router();

bookingsRouter.use(authenticate);

bookingsRouter.post(
  api_endpoints.EVENTS.BOOK.path(":id"),
  validateBody(bookingSchema.BookEventSchema),
  bookTicketsController,
);

bookingsRouter.get(
  api_endpoints.BOOKINGS.GET_MY_BOOKINGS.path,
  getMyBookingsController,
);

bookingsRouter.post(
  api_endpoints.BOOKINGS.CANCEL.path(":id"),
  cancelBookingController,
);
