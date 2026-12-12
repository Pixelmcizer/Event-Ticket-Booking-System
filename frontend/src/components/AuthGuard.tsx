import React, { memo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "@/config";
import { useAuthStore } from "@/store";

type AuthGuardProps = {
  guestOnly?: boolean;
  redirectTo?: string;
  children?: React.ReactNode;
};

const AuthGuard: React.FC<AuthGuardProps> = memo((_props) => {
  const { guestOnly = false, redirectTo, children } = _props;
  const location = useLocation();
  const token = useAuthStore.useAuthStore((s) => s.token);

  if (guestOnly) {
    if (token) {
      return <Navigate to={redirectTo ?? ROUTES.HOME} replace />;
    }
    return children ? <>{children}</> : <Outlet />;
  }

  if (!token) {
    return (
      <Navigate
        to={redirectTo ?? ROUTES.AUTH}
        state={{ from: location }}
        replace
      />
    );
  }

  return children ? <>{children}</> : <Outlet />;
});

export default AuthGuard;
