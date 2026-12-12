import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";

type UpdateEventVariables = {
  eventId: string;
  data: eventTypes.UpdateEvent;
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    eventTypes.EventResponse,
    AxiosError<api_type.ApiErrorBody>,
    UpdateEventVariables
  >({
    mutationFn: ({ eventId, data }) =>
      methods.putApi<eventTypes.EventResponse, eventTypes.UpdateEvent>(
        api_endpoints.EVENTS.UPDATE.path(eventId),
        data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.updateSuccess,
      });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.events.updateError,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    updateEvent: mutate,
    updateEventAsync: mutateAsync,
    updateStatus: status,
    updateError: error,
    resetUpdate: reset,
  };
};
