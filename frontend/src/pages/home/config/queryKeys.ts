import type { eventTypes } from "@venuza/shared";

export const EVENT_QUERY_KEYS = {
  all: ["events"] as const,
  upcoming: () => [...EVENT_QUERY_KEYS.all, "upcoming"] as const,
  search: (query: eventTypes.SearchEventsQuery) =>
    [...EVENT_QUERY_KEYS.all, "search", query] as const,
  categories: ["event-types"] as const,
};
