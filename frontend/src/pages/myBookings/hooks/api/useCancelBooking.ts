import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, bookingTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { strings } from "@/config";
import { EVENT_QUERY_KEYS } from "@/pages/home/config/queryKeys";
import { methods } from "@/services/APIs";
import { showToast, ToastType } from "@/store";
import { BOOKING_QUERY_KEYS } from "../../config/queryKeys";

export const useCancelBooking = () => {
  const queryClient = useQueryClient();

  const { mutate, mutateAsync, status, error, reset } = useMutation<
    bookingTypes.BookingResponse,
    AxiosError<api_type.ApiErrorBody>,
    string
  >({
    mutationFn: (bookingId) =>
      methods.postApi<bookingTypes.BookingResponse, undefined>(
        api_endpoints.BOOKINGS.CANCEL.path(bookingId),
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.me() });
      showToast({
        type: ToastType.SUCCESS,
        message: strings.bookings.cancelSuccess,
      });
    },
    onError: (err, bookingId) => {
      showToast({
        type: ToastType.ERROR,
        message: err.response?.data?.message ?? strings.bookings.cancelError,
        onRetry: () => mutate(bookingId),
      });
    },
  });

  return {
    cancelBooking: mutate,
    cancelBookingAsync: mutateAsync,
    cancelStatus: status,
    cancelError: error,
    resetCancel: reset,
  };
};
