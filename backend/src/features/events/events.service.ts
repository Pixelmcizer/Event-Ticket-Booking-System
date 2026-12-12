import type { eventTypes } from "@venuza/shared";
import { prisma } from "@/config/prisma";
import { AppError } from "@/middleware/error.middleware";

type RawEventWithType = {
  eventID: string;
  eventCode: string;
  eventName: string;
  venue: string;
  ticketPrice: unknown;
  totalTicket: number;
  availableTicket: number;
  eventTypeId: string;
  eventStartAt: Date;
  createdAt: Date;
  updatedAt: Date;
  eventType: {
    eventTypeId: string;
    eventType: string;
  };
};

function serializeEvent(event: RawEventWithType): eventTypes.EventItem {
  return {
    eventID: event.eventID,
    eventCode: event.eventCode,
    eventName: event.eventName,
    venue: event.venue,
    ticketPrice: Number(event.ticketPrice),
    totalTicket: event.totalTicket,
    availableTicket: event.availableTicket,
    eventTypeId: event.eventTypeId,
    eventType: event.eventType,
    eventStartAt: event.eventStartAt.toISOString(),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

const EVENT_SELECT = {
  eventID: true,
  eventCode: true,
  eventName: true,
  venue: true,
  ticketPrice: true,
  totalTicket: true,
  availableTicket: true,
  eventTypeId: true,
  eventStartAt: true,
  createdAt: true,
  updatedAt: true,
  eventType: {
    select: {
      eventTypeId: true,
      eventType: true,
    },
  },
} as const;

export async function listEventTypes(): Promise<eventTypes.EventTypeItem[]> {
  const rows = await prisma.eventType.findMany({
    where: { deletedAt: null },
    orderBy: { eventType: "asc" },
  });

  return rows.map((row) => ({
    eventTypeId: row.eventTypeId,
    eventType: row.eventType,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function createEventType(
  input: eventTypes.CreateEventType,
): Promise<eventTypes.EventTypeItem> {
  const existing = await prisma.eventType.findFirst({
    where: {
      eventType: { equals: input.eventType, mode: "insensitive" },
      deletedAt: null,
    },
  });

  if (existing) {
    throw new AppError("Event category already exists", 409);
  }

  const created = await prisma.eventType.create({
    data: { eventType: input.eventType },
  });

  return {
    eventTypeId: created.eventTypeId,
    eventType: created.eventType,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function createEvent(
  input: eventTypes.CreateEvent,
): Promise<eventTypes.EventItem> {
  const existingCode = await prisma.event.findUnique({
    where: { eventCode: input.eventCode },
  });

  if (existingCode && !existingCode.deletedAt) {
    throw new AppError("Event code already exists", 409);
  }

  const category = await prisma.eventType.findFirst({
    where: { eventTypeId: input.eventTypeId, deletedAt: null },
  });

  if (!category) {
    throw new AppError("Event category not found", 404);
  }

  const created = await prisma.event.create({
    data: {
      eventCode: input.eventCode,
      eventName: input.eventName,
      venue: input.venue,
      ticketPrice: input.ticketPrice,
      totalTicket: input.totalTicket,
      availableTicket: input.totalTicket,
      eventTypeId: input.eventTypeId,
      eventStartAt: input.eventStartAt,
    },
    select: EVENT_SELECT,
  });

  return serializeEvent(created);
}

export async function listUpcomingEvents(): Promise<eventTypes.EventItem[]> {
  const events = await prisma.event.findMany({
    where: {
      deletedAt: null,
      eventStartAt: { gt: new Date() },
    },
    orderBy: { eventStartAt: "asc" },
    select: EVENT_SELECT,
  });

  return events.map(serializeEvent);
}

export async function searchEvents(
  query: eventTypes.SearchEventsQuery,
): Promise<eventTypes.EventItem[]> {
  const where: Record<string, unknown> = {
    deletedAt: null,
  };

  if (query.name) {
    where.eventName = { contains: query.name, mode: "insensitive" };
  }

  if (query.venue) {
    where.venue = { contains: query.venue, mode: "insensitive" };
  }

  if (query.eventTypeId) {
    where.eventTypeId = query.eventTypeId;
  } else if (query.category) {
    where.eventType = {
      eventType: { contains: query.category, mode: "insensitive" },
    };
  }

  if (query.startDate || query.endDate) {
    where.eventStartAt = {
      ...(query.startDate ? { gte: query.startDate } : {}),
      ...(query.endDate ? { lte: query.endDate } : {}),
    };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.ticketPrice = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: { eventStartAt: "asc" },
    select: EVENT_SELECT,
  });

  return events.map(serializeEvent);
}

export async function updateEvent(
  eventID: string,
  input: eventTypes.UpdateEvent,
): Promise<eventTypes.EventItem> {
  const existing = await prisma.event.findFirst({
    where: { eventID, deletedAt: null },
  });

  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  if (input.eventCode && input.eventCode !== existing.eventCode) {
    const duplicate = await prisma.event.findUnique({
      where: { eventCode: input.eventCode },
    });
    if (duplicate && !duplicate.deletedAt) {
      throw new AppError("Event code already exists", 409);
    }
  }

  if (input.eventTypeId && input.eventTypeId !== existing.eventTypeId) {
    const category = await prisma.eventType.findFirst({
      where: { eventTypeId: input.eventTypeId, deletedAt: null },
    });
    if (!category) {
      throw new AppError("Event category not found", 404);
    }
  }

  let nextAvailableTicket: number | undefined;
  if (input.totalTicket !== undefined) {
    const bookedSeats = existing.totalTicket - existing.availableTicket;
    if (input.totalTicket < bookedSeats) {
      throw new AppError(
        `Total tickets cannot be less than already booked seats (${bookedSeats})`,
        400,
      );
    }
    nextAvailableTicket = input.totalTicket - bookedSeats;
  }

  const updated = await prisma.event.update({
    where: { eventID },
    data: {
      ...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
      ...(input.eventName !== undefined ? { eventName: input.eventName } : {}),
      ...(input.venue !== undefined ? { venue: input.venue } : {}),
      ...(input.eventTypeId !== undefined
        ? { eventTypeId: input.eventTypeId }
        : {}),
      ...(input.eventStartAt !== undefined
        ? { eventStartAt: input.eventStartAt }
        : {}),
      ...(input.ticketPrice !== undefined
        ? { ticketPrice: input.ticketPrice }
        : {}),
      ...(input.totalTicket !== undefined
        ? {
            totalTicket: input.totalTicket,
            availableTicket: nextAvailableTicket,
          }
        : {}),
    },
    select: EVENT_SELECT,
  });

  return serializeEvent(updated);
}

export async function deleteEvent(eventID: string): Promise<void> {
  const existing = await prisma.event.findFirst({
    where: { eventID, deletedAt: null },
  });

  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  await prisma.event.update({
    where: { eventID },
    data: { deletedAt: new Date() },
  });
}

export async function addSeatsToEvent(
  eventID: string,
  input: eventTypes.AddSeats,
): Promise<eventTypes.EventItem> {
  const existing = await prisma.event.findFirst({
    where: { eventID, deletedAt: null },
  });

  if (!existing) {
    throw new AppError("Event not found", 404);
  }

  const updated = await prisma.event.update({
    where: { eventID },
    data: {
      totalTicket: { increment: input.seats },
      availableTicket: { increment: input.seats },
    },
    select: EVENT_SELECT,
  });

  return serializeEvent(updated);
}
