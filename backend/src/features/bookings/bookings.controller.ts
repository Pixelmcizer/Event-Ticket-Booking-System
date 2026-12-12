import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { api_type, bookingTypes } from "@venuza/shared";
import {
  bookTickets,
  cancelBooking,
  getMyBookings,
} from "@/features/bookings/bookings.service";
import { AppError } from "@/middleware/error.middleware";

export async function bookTicketsController(
  req: Request<{ id: string }, unknown, bookingTypes.BookEvent>,
  res: Response<api_type.ApiResponse<bookingTypes.BookingItem>>,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }
    const payload = await bookTickets(req.user.uid, req.params.id, req.body);
    res.status(201).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 201,
      message: "Tickets booked successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookingsController(
  req: Request,
  res: Response<api_type.ApiResponse<bookingTypes.BookingItem[]>>,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }
    const payload = await getMyBookings(req.user.uid);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Bookings fetched successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelBookingController(
  req: Request<{ id: string }>,
  res: Response<api_type.ApiResponse<bookingTypes.BookingItem>>,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }
    const payload = await cancelBooking(req.user.uid, req.params.id);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Booking cancelled successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}
