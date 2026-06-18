import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/cockpit")({
  component: () => <Outlet />,
});
