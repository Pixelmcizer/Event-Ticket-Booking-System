import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";

type AddSeatsVariables = {
  eventId: string;
  data: eventTypes.AddSeats;
};

export const useAddSeats = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    eventTypes.EventResponse,
    AxiosError<api_type.ApiErrorBody>,
    AddSeatsVariables
  >({
    mutationFn: ({ eventId, data }) =>
      methods.postApi<eventTypes.EventResponse, eventTypes.AddSeats>(
        api_endpoints.EVENTS.ADD_SEATS.path(eventId),
        data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.addSeatsSuccess,
      });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.events.addSeatsError,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    addSeats: mutate,
    addSeatsAsync: mutateAsync,
    addSeatsStatus: status,
    addSeatsError: error,
    resetAddSeats: reset,
  };
};
