import { createRoute, redirect } from "@tanstack/react-router";
import { resetReportView } from "../stores/ui";
import { rootRoute } from "./root";

export const exampleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/example",
  beforeLoad: () => {
    resetReportView();
    throw redirect({ to: "/report", search: { example: true }, replace: true });
  },
});
