import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, bookingTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";
import { BOOKING_QUERY_KEYS } from "../../config/queryKeys";

type BookEventVariables = {
  eventId: string;
  data: bookingTypes.BookEvent;
};

export const useBookEvent = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    bookingTypes.BookingResponse,
    AxiosError<api_type.ApiErrorBody>,
    BookEventVariables
  >({
    mutationFn: ({ eventId, data }) =>
      methods.postApi<bookingTypes.BookingResponse, bookingTypes.BookEvent>(
        api_endpoints.EVENTS.BOOK.path(eventId),
        data,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.me() });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.events.bookSuccess,
      });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.events.bookError,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    bookEvent: mutate,
    bookEventAsync: mutateAsync,
    bookingStatus: status,
    bookingError: error,
    resetBooking: reset,
  };
};
