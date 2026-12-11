export const api_endpoints = {
  BASE_URL: "/api",

  AUTH: {
    REGISTER: {
      method: "POST",
      path: "/auth/register",
    },
    LOGIN: {
      method: "POST",
      path: "/auth/login",
    },
  },

  EVENTS: {
    CREATE: {
      method: "POST",
      path: "/events",
    },
    GET_ALL: {
      method: "GET",
      path: "/events",
    },
    SEARCH: {
      method: "GET",
      path: "/events/search",
    },
    UPDATE: {
      method: "PUT",
      path: (id: string) => `/events/${id}`,
    },
    DELETE: {
      method: "DELETE",
      path: (id: string) => `/events/${id}`,
    },
    BOOK: {
      method: "POST",
      path: (id: string) => `/events/${id}/book`,
    },
    ADD_SEATS: {
      method: "POST",
      path: (id: string) => `/events/${id}/add-seats`,
    },
  },

  BOOKINGS: {
    GET_MY_BOOKINGS: {
      method: "GET",
      path: "/bookings/me",
    },
    CANCEL: {
      method: "POST",
      path: (id: string) => `/bookings/${id}/cancel`,
    },
  },
} as const;
