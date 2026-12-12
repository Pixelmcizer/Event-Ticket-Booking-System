import { useQuery } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { methods } from "@/services/APIs";
import { EVENT_QUERY_KEYS } from "../../config/queryKeys";

function buildSearchParams(query: eventTypes.SearchEventsQuery) {
  const params: Record<string, string | number> = {};
  if (query.name) params.name = query.name;
  if (query.venue) params.venue = query.venue;
  if (query.category) params.category = query.category;
  if (query.eventTypeId) params.eventTypeId = query.eventTypeId;
  if (query.startDate) params.startDate = query.startDate.toISOString();
  if (query.endDate) params.endDate = query.endDate.toISOString();
  if (query.minPrice !== undefined) params.minPrice = query.minPrice;
  if (query.maxPrice !== undefined) params.maxPrice = query.maxPrice;
  return params;
}

export const useSearchEvents = (
  query: eventTypes.SearchEventsQuery,
  enabled = true,
) => {
  return useQuery<
    eventTypes.EventListResponse,
    AxiosError<api_type.ApiErrorBody>,
    eventTypes.EventItem[]
  >({
    queryKey: EVENT_QUERY_KEYS.search(query),
    queryFn: () =>
      methods.getApi<eventTypes.EventListResponse>(
        api_endpoints.EVENTS.SEARCH.path,
        { params: buildSearchParams(query) },
      ),
    select: (res) => res.payload,
    enabled,
  });
};
