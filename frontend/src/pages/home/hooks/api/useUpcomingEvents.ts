import { useQuery } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { methods } from "@/services/APIs";
import { EVENT_QUERY_KEYS } from "../../config/queryKeys";

export const useUpcomingEvents = () => {
  return useQuery<
    eventTypes.EventListResponse,
    AxiosError<api_type.ApiErrorBody>,
    eventTypes.EventItem[]
  >({
    queryKey: EVENT_QUERY_KEYS.upcoming(),
    queryFn: () =>
      methods.getApi<eventTypes.EventListResponse>(
        api_endpoints.EVENTS.GET_ALL.path,
      ),
    select: (res) => res.payload,
  });
};
