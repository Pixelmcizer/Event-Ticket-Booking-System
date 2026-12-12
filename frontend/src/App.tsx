import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { shared_enums } from "@venuza/shared";
import AppLayout from "@/components/AppLayout";
import AuthGuard from "@/components/AuthGuard";
import RoleGuard from "@/components/RoleGuard";
import Toast from "@/components/Toast";
import { type AppRoutePath, ROUTES } from "@/config";
import AdminPanelScreen from "@/pages/adminPannel";
import AuthScreen from "@/pages/auth";
import HomeScreen from "@/pages/home";
import MyBookingsScreen from "@/pages/myBookings";

type RouteEntry = {
  path: AppRoutePath;
  element: React.ReactElement;
  allowedRoles?: shared_enums.Role[];
};

const APP_ROUTES: {
  guest: RouteEntry[];
  protected: RouteEntry[];
} = {
  guest: [{ path: ROUTES.AUTH, element: <AuthScreen /> }],
  protected: [
    { path: ROUTES.HOME, element: <HomeScreen /> },
    { path: ROUTES.BOOKINGS, element: <MyBookingsScreen /> },
    {
      path: ROUTES.ADMIN,
      element: <AdminPanelScreen />,
      allowedRoles: [shared_enums.Role.ADMIN],
    },
  ],
};

export default function App() {
  return (
    <React.Fragment>
      <Routes>
        <Route element={<AuthGuard />}>
          <Route element={<AppLayout />}>
            {APP_ROUTES.protected.map((route) =>
              route.allowedRoles ? (
                <Route
                  key={route.path}
                  element={<RoleGuard allowedRoles={route.allowedRoles} />}
                >
                  <Route path={route.path} element={route.element} />
                </Route>
              ) : (
                <Route
                  key={route.path}
                  path={route.path}
                  element={route.element}
                />
              ),
            )}
          </Route>
        </Route>

        <Route element={<AuthGuard guestOnly />}>
          {APP_ROUTES.guest.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
      <Toast />
    </React.Fragment>
  );
}
