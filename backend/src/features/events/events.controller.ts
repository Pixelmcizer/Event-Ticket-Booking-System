import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { api_type, eventTypes } from "@venuza/shared";
import {
  addSeatsToEvent,
  createEvent,
  createEventType,
  deleteEvent,
  listEventTypes,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from "@/features/events/events.service";

export async function listEventTypesController(
  _req: Request,
  res: Response<api_type.ApiResponse<eventTypes.EventTypeItem[]>>,
  next: NextFunction,
) {
  try {
    const payload = await listEventTypes();
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Event categories fetched successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function createEventTypeController(
  req: Request<unknown, unknown, eventTypes.CreateEventType>,
  res: Response<api_type.ApiResponse<eventTypes.EventTypeItem>>,
  next: NextFunction,
) {
  try {
    const payload = await createEventType(req.body);
    res.status(201).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 201,
      message: "Event category created successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function createEventController(
  req: Request<unknown, unknown, eventTypes.CreateEvent>,
  res: Response<api_type.ApiResponse<eventTypes.EventItem>>,
  next: NextFunction,
) {
  try {
    const payload = await createEvent(req.body);
    res.status(201).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 201,
      message: "Event created successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function listUpcomingEventsController(
  _req: Request,
  res: Response<api_type.ApiResponse<eventTypes.EventItem[]>>,
  next: NextFunction,
) {
  try {
    const payload = await listUpcomingEvents();
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Upcoming events fetched successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function searchEventsController(
  _req: Request,
  res: Response<api_type.ApiResponse<eventTypes.EventItem[]>>,
  next: NextFunction,
) {
  try {
    const query = res.locals.validatedQuery as eventTypes.SearchEventsQuery;
    const payload = await searchEvents(query);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Events search completed",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateEventController(
  req: Request<{ id: string }, unknown, eventTypes.UpdateEvent>,
  res: Response<api_type.ApiResponse<eventTypes.EventItem>>,
  next: NextFunction,
) {
  try {
    const payload = await updateEvent(req.params.id, req.body);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Event updated successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteEventController(
  req: Request<{ id: string }>,
  res: Response<api_type.ApiResponse<null>>,
  next: NextFunction,
) {
  try {
    await deleteEvent(req.params.id);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Event deleted successfully",
      payload: null,
    });
  } catch (err) {
    next(err);
  }
}

export async function addSeatsController(
  req: Request<{ id: string }, unknown, eventTypes.AddSeats>,
  res: Response<api_type.ApiResponse<eventTypes.EventItem>>,
  next: NextFunction,
) {
  try {
    const payload = await addSeatsToEvent(req.params.id, req.body);
    res.status(200).json({
      result: true,
      requestId: crypto.randomUUID(),
      statusCode: 200,
      message: "Seats added successfully",
      payload,
    });
  } catch (err) {
    next(err);
  }
}
