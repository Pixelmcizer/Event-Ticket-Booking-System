export const BOOKING_QUERY_KEYS = {
  all: ["bookings"] as const,
  me: () => [...BOOKING_QUERY_KEYS.all, "me"] as const,
};
