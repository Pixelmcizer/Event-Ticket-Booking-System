import React, { memo } from "react";
import { NavLink, Outlet } from "react-router-dom";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { shared_enums } from "@venuza/shared";
import Button, { ButtonSize, ButtonVariant } from "@/components/Button";
import { ROUTES, strings } from "@/config";
import { useAuthStore } from "@/store";

type AppLayoutProps = {};

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-medium transition-colors",
    isActive
      ? "bg-[var(--tint-soft)] text-[var(--tint)]"
      : "text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--fill-2)]",
  ].join(" ");

const AppLayout: React.FC<AppLayoutProps> = memo((_props) => {
  const user = useAuthStore.useAuthStore((s) => s.user);
  const clearAuth = useAuthStore.clearAuth;
  const isAdmin = user?.role === shared_enums.Role.ADMIN;

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--ground)]">
      <header className="sticky top-0 z-40 h-14 px-4 sm:px-6 bg-[var(--surface)] border-b border-[var(--separator)] flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <NavLink
            to={ROUTES.HOME}
            className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.022em] text-[var(--label)] shrink-0"
          >
            <span className="h-7 w-7 rounded-lg bg-[var(--tint-soft)] text-[var(--tint)] flex items-center justify-center">
              <ConfirmationNumberOutlinedIcon fontSize="small" />
            </span>
            {strings.appName}
          </NavLink>

          <nav className="flex items-center gap-1">
            <NavLink to={ROUTES.HOME} end className={navLinkClass}>
              <ExploreOutlinedIcon fontSize="small" />
              <span>{strings.nav.explore}</span>
            </NavLink>

            <NavLink to={ROUTES.BOOKINGS} className={navLinkClass}>
              <ConfirmationNumberOutlinedIcon fontSize="small" />
              <span>{strings.nav.myBookings}</span>
            </NavLink>

            {isAdmin && (
              <NavLink to={ROUTES.ADMIN} className={navLinkClass}>
                <AdminPanelSettingsOutlinedIcon fontSize="small" />
                <span>{strings.nav.adminPanel}</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user && (
            <span className="hidden sm:inline text-[13px] text-[var(--label-2)] truncate max-w-[200px]">
              {user.email}
            </span>
          )}
          <Button
            variant={ButtonVariant.SECONDARY}
            size={ButtonSize.SM}
            onClick={clearAuth}
            leftIcon={<LogoutOutlinedIcon fontSize="small" />}
          >
            {strings.nav.signOut}
          </Button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
});

export default AppLayout;
