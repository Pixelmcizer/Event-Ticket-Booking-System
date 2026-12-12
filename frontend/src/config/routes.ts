export const ROUTES = {
  HOME: "/",
  AUTH: "/auth",
  BOOKINGS: "/bookings",
  ADMIN: "/admin",
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
