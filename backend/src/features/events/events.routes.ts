import { Router } from "express";
import { api_endpoints, eventSchema, shared_enums } from "@venuza/shared";
import {
  addSeatsController,
  createEventController,
  createEventTypeController,
  deleteEventController,
  listEventTypesController,
  listUpcomingEventsController,
  searchEventsController,
  updateEventController,
} from "@/features/events/events.controller";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { validateBody, validateQuery } from "@/middleware/validate.middleware";

export const eventsRouter = Router();

eventsRouter.use(authenticate);

eventsRouter.get(
  api_endpoints.EVENT_TYPES.GET_ALL.path,
  listEventTypesController,
);

eventsRouter.post(
  api_endpoints.EVENT_TYPES.CREATE.path,
  requireRole(shared_enums.Role.ADMIN),
  validateBody(eventSchema.CreateEventTypeSchema),
  createEventTypeController,
);

eventsRouter.get(api_endpoints.EVENTS.GET_ALL.path, listUpcomingEventsController);

eventsRouter.get(
  api_endpoints.EVENTS.SEARCH.path,
  validateQuery(eventSchema.SearchEventsQuerySchema),
  searchEventsController,
);

eventsRouter.post(
  api_endpoints.EVENTS.CREATE.path,
  requireRole(shared_enums.Role.ADMIN),
  validateBody(eventSchema.CreateEventSchema),
  createEventController,
);

eventsRouter.put(
  api_endpoints.EVENTS.UPDATE.path(":id"),
  requireRole(shared_enums.Role.ADMIN),
  validateBody(eventSchema.UpdateEventSchema),
  updateEventController,
);

eventsRouter.delete(
  api_endpoints.EVENTS.DELETE.path(":id"),
  requireRole(shared_enums.Role.ADMIN),
  deleteEventController,
);

eventsRouter.post(
  api_endpoints.EVENTS.ADD_SEATS.path(":id"),
  requireRole(shared_enums.Role.ADMIN),
  validateBody(eventSchema.AddSeatsSchema),
  addSeatsController,
);
