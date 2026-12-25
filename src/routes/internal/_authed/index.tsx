import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/internal/_authed/")({
  beforeLoad: () => {
    throw redirect({ to: "/internal/activity", replace: true });
  },
});
