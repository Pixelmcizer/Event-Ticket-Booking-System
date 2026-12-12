import React, { memo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { shared_enums } from "@venuza/shared";
import { useAuthStore } from "@/store";

type AuthGuardProps = {
  guestOnly?: boolean;
  allowedRoles?: shared_enums.Role[];
  redirectTo?: string;
  children?: React.ReactNode;
};

const AuthGuard: React.FC<AuthGuardProps> = memo((_props) => {
  const { guestOnly = false, allowedRoles, redirectTo, children } = _props;
  const location = useLocation();
  const token = useAuthStore.useAuthStore((s) => s.token);
  const user = useAuthStore.useAuthStore((s) => s.user);

  if (guestOnly) {
    if (token) {
      return <Navigate to={redirectTo ?? "/"} replace />;
    }
    return children ? <>{children}</> : <Outlet />;
  }

  if (!token) {
    return (
      <Navigate
        to={redirectTo ?? "/auth"}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
    return <Navigate to="/" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
});

export default AuthGuard;
