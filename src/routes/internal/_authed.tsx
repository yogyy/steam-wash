import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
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
  return <Outlet />;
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
