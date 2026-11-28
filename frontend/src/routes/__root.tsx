import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import Nav from "../components/Nav";
import type { QueryClient } from "@tanstack/react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: () => (
    <>
      <Nav />
      <Outlet />
    </>
  ),
});
