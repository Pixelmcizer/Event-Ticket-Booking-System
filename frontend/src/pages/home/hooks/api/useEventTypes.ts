import { useQuery } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { methods } from "@/services/APIs";
import { EVENT_QUERY_KEYS } from "../../config/queryKeys";

export const useEventTypes = () => {
  return useQuery<
    eventTypes.EventTypeListResponse,
    AxiosError<api_type.ApiErrorBody>,
    eventTypes.EventTypeItem[]
  >({
    queryKey: EVENT_QUERY_KEYS.categories,
    queryFn: () =>
      methods.getApi<eventTypes.EventTypeListResponse>(
        api_endpoints.EVENT_TYPES.GET_ALL.path,
      ),
    select: (res) => res.payload,
  });
};
