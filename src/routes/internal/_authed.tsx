import { useState } from "react";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AlertCircle, Loader2 } from "lucide-react";
import { InternalNavbar } from "@/components/internal/internal-navbar";
import { useActivitySync } from "@/hooks/use-activity-store";
import { getAdminUser } from "@/lib/auth-guard";

/**
 * Pathless layout that guards every internal admin page under /internal.
 * `login.tsx` lives outside this layout so it stays reachable while logged out.
 *
 * Client-side guards only control what the UI renders. The backend still
 * enforces auth (and admin role) on every /api request.
 */
export const Route = createFileRoute("/internal/_authed")({
  beforeLoad: async () => {
    const user = await getAdminUser();
    if (!user) {
      throw redirect({ to: "/internal/login", replace: true });
    }
  },
  pendingMs: 0,
  pendingComponent: InternalPending,
  component: InternalLayout,
});

function InternalLayout() {
  const [logoutError, setLogoutError] = useState<string | null>(null);
  useActivitySync();

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <InternalNavbar onLogoutError={setLogoutError} />
      {logoutError && (
        <div className="mx-auto w-full max-w-2xl px-5 pt-6">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{logoutError}</p>
          </div>
        </div>
      )}
      <Outlet />
    </div>
  );
}

function InternalPending() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-5">
      <p
        role="status"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        Memeriksa akses...
      </p>
    </main>
  );
}
