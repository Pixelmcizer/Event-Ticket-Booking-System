//not much useFull. but enum keep everything free from the string mispelled
export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  DELETE = "DELETE",
}

type Endpoint = {
  method: HttpMethod;
  path: string | ((id: string) => string);
};

//just bcz i love to type safe everything
type ApiEndpoints = Record<string, Record<string, Endpoint>>;

//better way to store endpoint without keeping them in both folder
export const api_endpoints = {
  AUTH: {
    REGISTER: { method: HttpMethod.POST, path: "/auth/register" },
    LOGIN: { method: HttpMethod.POST, path: "/auth/login" },
  },
  EVENT_TYPES: {
    GET_ALL: { method: HttpMethod.GET, path: "/event-types" },
    CREATE: { method: HttpMethod.POST, path: "/event-types" },
  },
  EVENTS: {
    CREATE: { method: HttpMethod.POST, path: "/events" },
    GET_ALL: { method: HttpMethod.GET, path: "/events" },
    SEARCH: { method: HttpMethod.GET, path: "/events/search" },
    UPDATE: { method: HttpMethod.PUT, path: (id: string) => `/events/${id}` },
    DELETE: {
      method: HttpMethod.DELETE,
      path: (id: string) => `/events/${id}`,
    },
    BOOK: {
      method: HttpMethod.POST,
      path: (id: string) => `/events/${id}/book`,
    },
    ADD_SEATS: {
      method: HttpMethod.POST,
      path: (id: string) => `/events/${id}/add-seats`,
    },
  },
  BOOKINGS: {
    GET_MY_BOOKINGS: { method: HttpMethod.GET, path: "/bookings/me" },
    CANCEL: {
      method: HttpMethod.POST,
      path: (id: string) => `/bookings/${id}/cancel`,
    },
  },
} as const satisfies ApiEndpoints;
