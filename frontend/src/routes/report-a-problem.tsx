import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const reportProblemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/report-a-problem",
  component: () => <h1>Report a problem</h1>,
});
