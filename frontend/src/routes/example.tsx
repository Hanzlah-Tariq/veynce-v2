import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const exampleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/example",
  component: () => <h1>Example report</h1>,
});
