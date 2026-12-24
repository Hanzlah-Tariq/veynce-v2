import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const askRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ask",
  component: () => <h1>Ask a question</h1>,
});
