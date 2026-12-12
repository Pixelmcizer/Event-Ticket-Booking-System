import { useQuery } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, bookingTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { methods } from "@/services/APIs";
import { BOOKING_QUERY_KEYS } from "../../config/queryKeys";

export const useMyBookings = () => {
  return useQuery<
    bookingTypes.BookingListResponse,
    AxiosError<api_type.ApiErrorBody>,
    bookingTypes.BookingItem[]
  >({
    queryKey: BOOKING_QUERY_KEYS.me(),
    queryFn: () =>
      methods.getApi<bookingTypes.BookingListResponse>(
        api_endpoints.BOOKINGS.GET_MY_BOOKINGS.path,
      ),
    select: (res) => res.payload,
  });
};
