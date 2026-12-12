import React, { memo } from "react";
import { Navigate, Outlet } from "react-router-dom";
import type { shared_enums } from "@venuza/shared";
import { ROUTES } from "@/config";
import { useAuthStore } from "@/store";

type RoleGuardProps = {
  allowedRoles: shared_enums.Role[];
  redirectTo?: string;
  children?: React.ReactNode;
};

const RoleGuard: React.FC<RoleGuardProps> = memo((_props) => {
  const { allowedRoles, redirectTo = ROUTES.HOME, children } = _props;
  const user = useAuthStore.useAuthStore((s) => s.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
});

export default RoleGuard;
