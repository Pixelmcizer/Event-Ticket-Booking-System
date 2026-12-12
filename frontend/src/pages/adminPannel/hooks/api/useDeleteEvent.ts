import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    api_type.ApiResponse<null>,
    AxiosError<api_type.ApiErrorBody>,
    string
  >({
    mutationFn: (eventId) =>
      methods.deleteApi<api_type.ApiResponse<null>>(
        api_endpoints.EVENTS.DELETE.path(eventId),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.deleteSuccess,
      });
    },
    onError: (err, eventId) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.events.deleteError,
        onRetry: () => mutate(eventId),
      });
    },
  });

  return {
    deleteEvent: mutate,
    deleteEventAsync: mutateAsync,
    deleteStatus: status,
    deleteError: error,
    resetDelete: reset,
  };
};
