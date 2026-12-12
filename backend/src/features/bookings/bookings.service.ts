import { BookingStatus } from "@prisma/client";
import type { bookingTypes } from "@venuza/shared";
import { shared_enums } from "@venuza/shared";
import { prisma } from "@/config/prisma";
import { AppError } from "@/middleware/error.middleware";

type RawBooking = {
  bookingId: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: unknown;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  event: {
    eventID: string;
    eventCode: string;
    eventName: string;
    venue: string;
    ticketPrice: unknown;
    eventStartAt: Date;
    eventType: {
      eventTypeId: string;
      eventType: string;
    };
  };
};

const BOOKING_SELECT = {
  bookingId: true,
  userId: true,
  eventId: true,
  tickets: true,
  totalPrice: true,
  status: true,
  bookedAt: true,
  cancelledAt: true,
  event: {
    select: {
      eventID: true,
      eventCode: true,
      eventName: true,
      venue: true,
      ticketPrice: true,
      eventStartAt: true,
      eventType: {
        select: {
          eventTypeId: true,
          eventType: true,
        },
      },
    },
  },
} as const;

function serializeBooking(booking: RawBooking): bookingTypes.BookingItem {
  return {
    bookingId: booking.bookingId,
    userId: booking.userId,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPrice: Number(booking.totalPrice),
    status: booking.status as shared_enums.BookingStatus,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt ? booking.cancelledAt.toISOString() : null,
    event: {
      eventID: booking.event.eventID,
      eventCode: booking.event.eventCode,
      eventName: booking.event.eventName,
      venue: booking.event.venue,
      ticketPrice: Number(booking.event.ticketPrice),
      eventStartAt: booking.event.eventStartAt.toISOString(),
      eventType: booking.event.eventType,
    },
  };
}

export async function bookTickets(
  userId: string,
  eventId: string,
  input: bookingTypes.BookEvent,
): Promise<bookingTypes.BookingItem> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findFirst({
      where: { eventID: eventId, deletedAt: null },
      select: {
        eventID: true,
        ticketPrice: true,
        eventStartAt: true,
        availableTicket: true,
      },
    });

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    const now = new Date();
    if (event.eventStartAt <= now) {
      throw new AppError("Cannot book tickets for a past event", 400);
    }

    const decremented = await tx.event.updateMany({
      where: {
        eventID: eventId,
        deletedAt: null,
        eventStartAt: { gt: now },
        availableTicket: { gte: input.tickets },
      },
      data: {
        availableTicket: { decrement: input.tickets },
      },
    });

    if (decremented.count === 0) {
      throw new AppError("Not enough seats available", 400);
    }

    const totalPrice = Number(event.ticketPrice) * input.tickets;

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets: input.tickets,
        totalPrice,
        status: BookingStatus.CONFIRMED,
      },
      select: BOOKING_SELECT,
    });

    return serializeBooking(booking);
  });
}

export async function getMyBookings(
  userId: string,
): Promise<bookingTypes.BookingItem[]> {
  const bookings = await prisma.booking.findMany({
    where: { userId, deletedAt: null },
    orderBy: { bookedAt: "desc" },
    select: BOOKING_SELECT,
  });

  return bookings.map(serializeBooking);
}

export async function cancelBooking(
  userId: string,
  bookingId: string,
): Promise<bookingTypes.BookingItem> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findFirst({
      where: { bookingId, deletedAt: null },
      select: {
        bookingId: true,
        userId: true,
        eventId: true,
        tickets: true,
        status: true,
        event: {
          select: {
            eventStartAt: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppError("Booking not found", 404);
    }

    if (existing.userId !== userId) {
      throw new AppError("You can only cancel your own booking", 403);
    }

    if (existing.status === BookingStatus.CANCELLED) {
      throw new AppError("Booking is already cancelled", 400);
    }

    if (existing.event.eventStartAt <= new Date()) {
      throw new AppError(
        "Cannot cancel booking after the event has started",
        400,
      );
    }

    const cancelled = await tx.booking.updateMany({
      where: {
        bookingId,
        userId,
        status: BookingStatus.CONFIRMED,
      },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    if (cancelled.count === 0) {
      throw new AppError("Booking is already cancelled", 400);
    }

    await tx.event.update({
      where: { eventID: existing.eventId },
      data: { availableTicket: { increment: existing.tickets } },
    });

    const updated = await tx.booking.findUniqueOrThrow({
      where: { bookingId },
      select: BOOKING_SELECT,
    });

    return serializeBooking(updated);
  });
}
