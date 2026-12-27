import { ThemeProvider } from "@/components/theme-provider";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { NuqsAdapter } from "nuqs/adapters/tanstack-router";
import { NotFound } from "@/components/NotFound";
import type { QueryClient } from "@tanstack/react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  notFoundComponent: () => <NotFound />,
  component: RootDocument,
});

function RootDocument() {
  return (
    <NuqsAdapter>
      <ThemeProvider defaultTheme="light" storageKey="steam_site-theme">
        <Outlet />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-right" />
    </NuqsAdapter>
  );
}
