import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./root";

export const reportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/report",
});

export const overviewRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/",
  component: () => <h1>Report overview</h1>,
});

export const findingsRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/findings",
  component: () => <h1>Findings</h1>,
});

export const findingRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/findings/$id",
  component: () => <h1>Finding detail</h1>,
});

export const documentRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/document",
  component: () => <h1>Document</h1>,
});

export const nextStepsRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/next-steps",
  component: () => <h1>Next steps</h1>,
});
