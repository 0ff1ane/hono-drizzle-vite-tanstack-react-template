import { createFileRoute } from "@tanstack/react-router";

import LoginView from "@/components/login/login-view";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <LoginView />;
}
