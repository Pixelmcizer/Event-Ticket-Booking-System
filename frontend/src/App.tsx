import { Navigate, Route, Routes } from "react-router-dom";
import AuthGuard from "@/components/AuthGuard";
import Button from "@/components/Button";
import Toast from "@/components/Toast";
import AuthScreen from "@/pages/auth";
import { useAuthStore } from "@/store";

function HomePlaceholder() {
  const user = useAuthStore.useAuthStore((s) => s.user);
  const clearAuth = useAuthStore.clearAuth;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--label)]">
        Venuza
      </h1>
      {user && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-[15px] text-[var(--label-2)]">
            Signed in as{" "}
            <span className="font-medium text-[var(--label)]">
              {user.email}
            </span>{" "}
            ({user.role})
          </p>
          <Button onClick={clearAuth}>Sign Out</Button>
        </div>
      )}
    </main>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AuthGuard />}>
          <Route path="/" element={<HomePlaceholder />} />
        </Route>

        <Route element={<AuthGuard guestOnly />}>
          <Route path="/auth" element={<AuthScreen />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </>
  );
}
