import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, eventTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";

export const useCreateEventType = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    eventTypes.EventTypeResponse,
    AxiosError<api_type.ApiErrorBody>,
    eventTypes.CreateEventType
  >({
    mutationFn: (data) =>
      methods.postApi<eventTypes.EventTypeResponse, eventTypes.CreateEventType>(
        api_endpoints.EVENT_TYPES.CREATE.path,
        data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: EVENT_QUERY_KEYS.categories,
      });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.categoryCreateSuccess,
      });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message:
          err.response?.data?.message ?? strings.events.categoryCreateError,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    createEventType: mutate,
    createEventTypeAsync: mutateAsync,
    createEventTypeStatus: status,
    createEventTypeError: error,
    resetCreateEventType: reset,
  };
};
