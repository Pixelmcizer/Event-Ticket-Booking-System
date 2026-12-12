import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    eventTypes.EventResponse,
    AxiosError<api_type.ApiErrorBody>,
    eventTypes.CreateEvent
  >({
    mutationFn: (data) =>
      methods.postApi<eventTypes.EventResponse, eventTypes.CreateEvent>(
        api_endpoints.EVENTS.CREATE.path,
        data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.createSuccess,
      });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.events.createError,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    createEvent: mutate,
    createEventAsync: mutateAsync,
    createStatus: status,
    createError: error,
    resetCreate: reset,
  };
};
