import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRoute,
  Outlet,
  createRoute,
  createMemoryHistory,
  createRouter,
} from "@tanstack/react-router";

export function createRouterWithComponent(component: React.ReactNode) {
  const queryClient = new QueryClient();
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const componentRoute = createRoute({
    path: "/",
    getParentRoute: () => rootRoute,
    component: () => (
      <MantineProvider>
        <Notifications />
        <QueryClientProvider client={queryClient}>
          {component}
        </QueryClientProvider>
      </MantineProvider>
    ),
  });
  const router = createRouter({
    history: createMemoryHistory({
      initialEntries: ["/"],
    }),
    routeTree: rootRoute.addChildren([componentRoute]),
  });
  return router;
}
